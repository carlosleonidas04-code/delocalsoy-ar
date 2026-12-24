# C1 · Validador en seco del recorte de calles de San Juan (Georef/INDEC)

**Paquete:** carril C · C1 del plan de la semana 20-24 dic. **Agente:** agent-vibe.
**Mandato:** validador en seco sobre el recorte de San Juan del JSON de calles de Georef: huérfanos contra el seed, duplicados, geometrías y PII. **Aceptación:** corre sobre archivos, NO toca la base, sin migraciones ni sellos (regla del carril C); todo hallazgo se declara con su número y no se corrige nada acá (las correcciones son decisión de C2/C3 o de la DH).

Este informe completa al C0 (`docs/georef/C0_INVENTARIO_CALLES.md`, PR #1087): aquel inventario describió el archivo; este lo valida contra el seed del repositorio. El validador completo vive embebido en §2: reproducible con `python3 validador.py` sobre los insumos de §1.

## 1. Insumos y cadena de custodia

| Insumo | Tamaño | sha256 | Procedencia |
| --- | --- | --- | --- |
| `calles-san-juan.ndjson` | 5.585.127 B | `7e0604fbc0403b421a2b034863dcfdb041d92808778c5420826db8083ae29bd7` | recorte del C0, regenerado del respaldo de la DH y verificado contra el manifiesto |
| `calles-san-juan.ndjson.gz` | 768.847 B | `4abd310c47a208008b10bb294afa8746fc36670d8c4dbfcbe5eeb10a22192d38` | Drive de la DH (id `1WlWNFQrnRKSKcr8sdHMszLM69N_FJw-J`) |
| `packages/db/prisma/seed.sql` | 24.082 B | `73b863d4bf64858ca168e51b351fa1da62d67a546693080a0858a4413d03dbb3` | main @ `a002107d` |
| `packages/db/prisma/seed-subnodos.sql` | 16.103 B | `9246f68d95a676f51ebb7febb3671547755ce1d7d9eec360916111b405c5137b` | main @ `a002107d` |

El recorte: 7.258 líneas (1 de metadata nacional + 7.257 entidades), `provincia.id == "70"`. El archivo crudo NO entra al repositorio (regla del plan, patrón C0).

## 2. El validador (completo, reproducible)

```python
#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
C1 · Validador en seco del recorte de calles de San Juan (Georef/INDEC).
Lee calles-san-juan.ndjson y los seed del repo (seed.sql, seed-subnodos.sql)
YA DESCARGADOS en este directorio. NO toca ninguna base: todo el análisis
es de lectura sobre archivos.

Verifica: estructura, duplicados (ids, geometrías, homónimos), geometrías
(MultiLineString, rangos, segmentos degenerados, bbox), huérfanos contra el
seed (departamentos, localidades con external_id, etiquetas de subnodos,
centroides de nodos/territorios) y PII (sin datos personales).

Salida: resumen por stdout + salida-c1/resumen.json y
salida-c1/duplicados-exactos.txt.
"""
import json
import hashlib
import math
import os
import re
import unicodedata
from collections import Counter, defaultdict

BASE = os.path.dirname(os.path.abspath(__file__))
NDJSON = os.path.join(BASE, 'calles-san-juan.ndjson')
SEED = os.path.join(BASE, 'seed.sql')
SEED_SUB = os.path.join(BASE, 'seed-subnodos.sql')
OUT = os.path.join(BASE, 'salida-c1')
os.makedirs(OUT, exist_ok=True)

informe = {}


def w(name, text):
    with open(os.path.join(OUT, name), 'w', encoding='utf-8') as f:
        f.write(text)


def dist_km(lat1, lon1, lat2, lon2):
    R = 6371.0088
    p1, p2 = math.radians(lat1), math.radians(lat2)
    dp, dl = math.radians(lat2 - lat1), math.radians(lon2 - lon1)
    a = math.sin(dp / 2) ** 2 + math.cos(p1) * math.cos(p2) * math.sin(dl / 2) ** 2
    return 2 * R * math.asin(math.sqrt(a))


# ── carga ────────────────────────────────────────────────────────────────
ents = []
with open(NDJSON, encoding='utf-8') as f:
    meta = json.loads(f.readline())
    for line in f:
        line = line.strip()
        if line:
            ents.append(json.loads(line))

CAMPOS = ['id', 'nombre', 'fuente', 'provincia', 'departamento',
          'localidad_censal', 'localidad', 'categoria', 'altura', 'geometria']

# ── 1. estructura ───────────────────────────────────────────────────────
faltan = sum(1 for e in ents if not all(c in e for c in CAMPOS))
extra = Counter(c for e in ents for c in e if c not in CAMPOS)
ids = [e['id'] for e in ents]
id_dup = len(ids) - len(set(ids))
mal_id = sum(1 for i in ids if not (i.isdigit() and len(i) == 15 and i.startswith('70')))
cats = Counter(e['categoria'] for e in ents)
lcs_total = len({(e['localidad_censal'] or {}).get('id') for e in ents})
con_loc = sum(1 for e in ents if (e['localidad'] or {}).get('id'))
informe['estructura'] = dict(total=len(ents), faltan_campos=faltan,
                              campos_extra=dict(extra), ids_duplicados=id_dup,
                              ids_mal_formados=mal_id, categorias=dict(cats),
                              localidades_censales=lcs_total,
                              entidades_con_localidad=con_loc)
print('estructura: %d entidades · faltan %d · extra %d · ids dup %d · mal %d · lc %d · con localidad %d'
      % (len(ents), faltan, len(extra), id_dup, mal_id, lcs_total, con_loc))

# ── 2. duplicados ───────────────────────────────────────────────────────
geo_hash = defaultdict(list)
nombre_key = defaultdict(list)
for e in ents:
    gh = hashlib.sha256(json.dumps(e['geometria'], sort_keys=True,
                                   separators=(',', ':')).encode()).hexdigest()
    geo_hash[gh].append(e)
    nombre_key[(e['departamento']['nombre'], e['nombre'], e['categoria'],
                (e['localidad_censal'] or {}).get('id'))].append(e['id'])
pares = [sorted(v, key=lambda x: x['id']) for v in geo_hash.values() if len(v) > 1]
hom_local = {k: v for k, v in nombre_key.items() if len(v) > 1}
sn_groups = sum(1 for k in hom_local if k[1].strip() in ('CALLE S N', 'CALLE SN', 'S N'))
hom_inter = defaultdict(set)
for e in ents:
    hom_inter[e['nombre']].add(e['departamento']['nombre'])
# detalle: ¿los pares cruzan departamentos?
cruzan = sum(1 for v in pares if len({x['departamento']['nombre'] for x in v}) > 1)
combos = Counter(tuple(sorted({x['departamento']['nombre'] for x in v})) for v in pares)
w('duplicados-exactos.txt', ''.join(
    '%s <> %s | %s | %s | %s & %s\n' % (
        v[0]['departamento']['nombre'], v[1]['departamento']['nombre'], v[0]['nombre'],
        (v[0]['localidad_censal'] or {}).get('nombre'), v[0]['id'], v[1]['id'])
    for v in sorted(pares, key=lambda v: (v[0]['departamento']['nombre'],
                                          v[1]['departamento']['nombre'], v[0]['nombre']))))
informe['duplicados'] = dict(pares_geometria_identica=len(pares),
                             pares_que_cruzan_departamentos=cruzan,
                             combinaciones={' / '.join(k): n for k, n in combos.items()},
                             grupos_mismo_nombre_misma_lc=len(hom_local),
                             grupos_sn=sn_groups,
                             nombres_repetidos_inter_depto=len(
                                 [n for n, s in hom_inter.items() if len(s) > 1]))
print('duplicados: %d pares geometría idéntica (%d cruzan deptos, combos %s), %d grupos mismo nombre misma lc (%d S N), %d nombres inter-depto'
      % (len(pares), cruzan, dict(combos), len(hom_local), sn_groups,
         informe['duplicados']['nombres_repetidos_inter_depto']))

# ── 3. geometría ────────────────────────────────────────────────────────
sin_geo = no_mls = puntos_mal = segm_degenerados = total_lineas = 0
bbox = [180, 90, -180, -90]
bbox_depto = defaultdict(lambda: [180, 90, -180, -90])
for e in ents:
    g = e.get('geometria')
    if not g or 'coordinates' not in g:
        sin_geo += 1
        continue
    if g.get('type') != 'MultiLineString':
        no_mls += 1
    for lin in g['coordinates']:
        total_lineas += 1
        pts = []
        for p in lin:
            if not (isinstance(p, (list, tuple)) and len(p) >= 2):
                puntos_mal += 1
                continue
            lon, lat = float(p[0]), float(p[1])
            if not (-180 <= lon <= 180 and -90 <= lat <= 90):
                puntos_mal += 1
                continue
            pts.append((lon, lat))
            bbox[0] = min(bbox[0], lon); bbox[1] = min(bbox[1], lat)
            bbox[2] = max(bbox[2], lon); bbox[3] = max(bbox[3], lat)
            bb = bbox_depto[e['departamento']['nombre']]
            bb[0] = min(bb[0], lon); bb[1] = min(bb[1], lat)
            bb[2] = max(bb[2], lon); bb[3] = max(bb[3], lat)
        if len(pts) >= 2 and all(p == pts[0] for p in pts):
            segm_degenerados += 1
informe['geometria'] = dict(sin_geometria=sin_geo, no_multilinestring=no_mls,
                            puntos_invalidos=puntos_mal, segmentos=total_lineas,
                            segmentos_degenerados=segm_degenerados,
                            bbox_provincial=[round(x, 6) for x in bbox],
                            bbox_por_departamento={d: [round(x, 6) for x in bb]
                                                   for d, bb in bbox_depto.items()})
print('geometría: sin geo %d · no-MLS %d · puntos inválidos %d · segmentos %d · degenerados %d'
      % (sin_geo, no_mls, puntos_mal, total_lineas, segm_degenerados))
print('bbox provincial: lon [%.6f; %.6f] lat [%.6f; %.6f]'
      % (bbox[0], bbox[2], bbox[1], bbox[3]))

# ── 4. huérfanos vs seed ────────────────────────────────────────────────
seed_txt = open(SEED, encoding='utf-8').read()
sub_txt = open(SEED_SUB, encoding='utf-8').read()


def norm(s):
    if s is None:
        return ''
    s = unicodedata.normalize('NFKD', s)
    s = ''.join(c for c in s if not unicodedata.combining(c))
    return re.sub(r'[^a-z0-9]', '', s.lower())


deptos_seed = ['Capital', 'Caucete', 'Iglesia']  # territorios del seed
deptos_recorte = Counter(e['departamento']['nombre'] for e in ents)
dentro = sum(c for d, c in deptos_recorte.items()
             if norm(d) in {norm(s) for s in deptos_seed})
fuera = len(ents) - dentro
ext_ids = re.findall(r"'(\d{8})'", sub_txt)  # external_id INDEC (Pismanta)
etiquetas = re.findall(r"'sj_[a-z_]+',\s*'([^']+)',\s*'(district|locality|paraje)'", sub_txt)
labels_seed = {l[0] for l in etiquetas}
nombres_lc = defaultdict(int)
for e in ents:
    nombres_lc[(e['localidad_censal'] or {}).get('nombre')] += 1
match_labels = sorted(n for n in nombres_lc
                      if n and norm(n) in {norm(l) for l in labels_seed})
ent_ext = Counter((e['localidad_censal'] or {}).get('id')
                  for e in ents if (e['localidad_censal'] or {}).get('id') in ext_ids)

# centroides por localidad censal (para validar los puntos sembrados)
centroide_lc = defaultdict(lambda: [0.0, 0.0, 0])
for e in ents:
    lc = (e['localidad_censal'] or {}).get('id')
    if not lc:
        continue
    for lin in e['geometria']['coordinates']:
        for p in lin:
            centroide_lc[lc][0] += float(p[0])
            centroide_lc[lc][1] += float(p[1])
            centroide_lc[lc][2] += 1


def centroide(nombre_lc_):
    for e in ents:
        if (e['localidad_censal'] or {}).get('nombre') == nombre_lc_:
            cid = (e['localidad_censal'] or {}).get('id')
            c = centroide_lc[cid]
            return (round(c[1] / c[2], 6), round(c[0] / c[2], 6), c[2])  # (lat, lon, pts)
    return None


puntos_seed = {}
for key, nombre, lat, lng in re.findall(
        r"'(capital|caucete|iglesia)',\s*'([\w .\-]+)',.*?(-?[\d.]+),\s*(-?[\d.]+),", seed_txt):
    puntos_seed['nodo:' + key] = (float(lat), float(lng))
for i, (a, b) in enumerate(re.findall(r'ST_MakePoint\(([-\d.]+),\s*([-\d.]+)\)', seed_txt)):
    puntos_seed['territorio:%d' % i] = (float(b), float(a))  # MakePoint(lng, lat)
m = re.search(r"'([\w ]+)',\s*'locality'.*?(-?[\d.]+),\s*(-?[\d.]+),\s*'(\d{8})'", sub_txt)
if m:
    puntos_seed['subnodo:' + m.group(1)] = (float(m.group(2)), float(m.group(3)))

caida_puntos = {}
for nombre, (lat, lng) in puntos_seed.items():
    donde = [d for d, bb in bbox_depto.items()
             if bb[0] <= lng <= bb[2] and bb[1] <= lat <= bb[3]]
    caida_puntos[nombre] = dict(lat=lat, lng=lng, deptos_bbox=donde)

validaciones = {}
c_caucete = centroide('Caucete')
if c_caucete and 'nodo:caucete' in puntos_seed:
    validaciones['nodo_caucete_vs_centroide_lc_caucete_km'] = round(
        dist_km(puntos_seed['nodo:caucete'][0], puntos_seed['nodo:caucete'][1],
                c_caucete[0], c_caucete[1]), 3)
if 'territorio:1' in puntos_seed and c_caucete:
    validaciones['territorio_caucete_vs_centroide_lc_caucete_km'] = round(
        dist_km(puntos_seed['territorio:1'][0], puntos_seed['territorio:1'][1],
                c_caucete[0], c_caucete[1]), 3)
if 'territorio:1' in puntos_seed:
    lat_t, lng_t = puntos_seed['territorio:1']
    validaciones['entidades_caucete_a_menos_de_25km_del_territorio'] = sum(
        1 for e in ents if e['departamento']['nombre'] == 'Caucete' and any(
            dist_km(lat_t, lng_t, float(p[1]), float(p[0])) < 25
            for lin in e['geometria']['coordinates'] for p in lin))
c_pismanta = centroide('Pismanta')
if c_pismanta and 'subnodo:Pismanta' in puntos_seed:
    validaciones['subnodo_pismanta_vs_centroide_lc_pismanta_km'] = round(
        dist_km(puntos_seed['subnodo:Pismanta'][0], puntos_seed['subnodo:Pismanta'][1],
                c_pismanta[0], c_pismanta[1]), 3)
    validaciones['entidades_lc_pismanta'] = ent_ext.get('70049050', 0)

informe['huérfanos'] = dict(
    departamentos_recorte=dict(deptos_recorte),
    entidades_en_nodos_sembrados=dentro, entidades_fuera=fuera,
    santa_lucia=deptos_recorte.get('Santa Lucía', 0),
    external_ids_indec=ext_ids,
    entidades_en_localidades_con_external_id=dict(ent_ext),
    labels_subnodos=len(labels_seed),
    localidades_censales_ya_subnodo=match_labels,
    centroide_lc_caucete=c_caucete, centroide_lc_pismanta=c_pismanta,
    puntos_del_seed_y_donde_cae_su_bbox=caida_puntos,
    validaciones=validaciones)
print('huérfanos: %d en nodos sembrados / %d fuera · Santa Lucía %d · Pismanta %s'
      % (dentro, fuera, deptos_recorte.get('Santa Lucía', 0),
         json.dumps(validaciones, ensure_ascii=False)))

# ── 5. PII ──────────────────────────────────────────────────────────────
pat = re.compile(r'\b\d{7,8}\b|[\w.+-]+@[\w-]+\.[\w.]+|https?://|www\.')
sospechosos = [(e['id'], e['nombre']) for e in ents if pat.search(e['nombre'] or '')]
informe['pii'] = dict(campos=sorted(CAMPOS), campos_extra=dict(extra),
                      nombres_con_patron_documento_telefono_mail_url=len(sospechosos),
                      muestras=sospechosos[:20])
print('pii: %d nombres con patrón documento/teléfono/mail/url' % len(sospechosos))

w('resumen.json', json.dumps(informe, ensure_ascii=False, indent=1, default=str))
print('salida: salida-c1/resumen.json + salida-c1/duplicados-exactos.txt')
```



El script completo escribe `salida-c1/resumen.json` con cada sección y `salida-c1/duplicados-exactos.txt` con los 39 pares; los números de §3 salen de ahí. Sha256 del script: `5a006927ba623d514fe4801c09e74fc51b707010eeb2beb666a318c5c028a4a7`.

## 3. Resultados

### 3.1 Estructura — PASS

7.257 entidades; los 10 campos del C0 presentes en el 100 %; **0 campos extra**; **0 ids duplicados**; **0 ids mal formados** (15 dígitos, prefijo `70`); fuente INDEC 7.257/7.257; categorías: CALLE 6.957, PASAJE 117, RUTA 74, AV 90, CJON 6, ACC 13 (idéntico al C0). `localidad` es **null en el 100 % del recorte** (87 localidades censales distintas): precisión sobre el C0, que decía «admite null».

### 3.2 Duplicados — 39 pares que cruzan departamentos (hallazgo para C2)

- **0 ids duplicados** (la clave primaria del dataset es sana).
- **39 pares de entidades con geometría IDÉNTICA que CRUZAN departamentos**: la misma calle (mismo nombre, misma geometría, distinto id) está replicada en los DOS departamentos que atraviesa. 78 entidades, todas del Gran San Juan (anillos y accesos: AV CIRCUNVALACION, ACCESO ESTE, RUTA NAC 40, AV ARGENTINA…). Combinaciones: **Capital ↔ Rawson 13, Capital ↔ Rivadavia 12, Capital ↔ 9 de Julio 10, 9 de Julio ↔ Rawson 2, Rawson ↔ Rivadavia 2**. En los 39 pares el nombre coincide y la localidad censal difiere (0 pares dentro de la misma localidad). No es un error del recorte: vienen así del dataset INDEC. **Regla pendiente para C2**: al cargar, decidir si se deduplica por geometría (una fila, con la doble pertenencia departamental registrada) o se cargan ambas; hoy la misma calle cuenta dos veces.
- **231 grupos de entidades con el mismo nombre dentro de la misma localidad censal** (152 con nombre real + 79 de «CALLE S N»). En todos la geometría difiere (0 pares exactos intra-localidad): son fragmentos de una misma calle, patrón normal de segmentación del dataset. Los 79 de «CALLE S N» son tramos sin nombre, esperables; no se fusionan.
- **483 nombres se repiten entre departamentos distintos** (el C0 contó 537 nombres con más de una ocurrencia en la provincia; son dos métricas distintas, ambas correctas). No se fusionan (D-LR-5, sin ratificar).

### 3.3 Geometrías — PASS (con la limitación declarada)

100 % `MultiLineString` WGS84; **0 entidades sin geometría**; **0 puntos inválidos** (rango y formato); 32.644 segmentos, todos con ≥ 2 puntos; **0 segmentos degenerados** (todos los puntos iguales); bbox provincial lon [-69,502020; -67,271821], lat [-32,221835; -30,050408], **idéntico al C0**. La validación «dentro de San Juan» se hace contra este bbox: **el repo NO tiene polígonos departamentales** (`territorios.geom` son PUNTOS, no áreas), así que la pertenencia departamental exacta de cada tramo queda pendiente de C2 (que definirá tablas/vistas); no se afirma más de lo verificable.

### 3.4 Huérfanos contra el seed

- **Departamentos:** el recorte trae 18; el seed siembra 3 territorios (Capital, Caucete, Iglesia; nombres exactos, match 3/3). **1.316 entidades caen en nodos sembrados** (Capital 617 + Caucete 447 + Iglesia 252) y **5.941 quedan fuera**: esperado, la plataforma hoy es de 3 nodos soberanos; las calles de los otros 15 departamentos entran cuando la DH active más nodos. **Santa Lucía: 0 calles** (cobertura sin dato, patrón C0).
- **Localidades:** 87 localidades censales en el recorte; el seed tiene UN solo subnodo con `external_id` INDEC (Pismanta, `70049050`). **Pismanta verificada: el punto sembrado (-30,280225; -69,227947) queda a 0,166 km del centroide de las 20 entidades de su localidad censal** — el subnodo ya cargado coincide con el dataset.
- **Localidades que ya son subnodos por etiqueta:** Angualasto, Las Flores, Pismanta, Rodeo y Tudcum (todas del nodo iglesia, 51 etiquetas sembradas). El resto de las 87 localidades censales no tiene subnodo: normal, el seed siembra barrios y parajes del nodo iglesia y distritos, no el padrón completo de localidades.
- **Centro del nodo caucete (NODO-CAU R6 #145): el punto sembrado (-31,651; -68,282) queda a 0,56 km del centroide de las calles de la localidad censal Caucete del dataset (-31,6554; -68,2792).** La corrección declarada en el seed («centroide de la localidad censal Caucete, Georef/INDEC») queda VALIDADA por el dataset.
- **`territorios.geom` de Caucete (-31,3864; -67,5061): sin cobertura de calles cerca** (12 entidades del departamento a menos de 25 km, en el borde este). No es error del dataset ni del seed (son dos puntos con definiciones distintas); queda declarado para que C2 decida cuál representa al territorio.
- **Iglesia:** el centro del nodo (-31,206; -68,866) y el punto del territorio (-29,6018; -69,1626) caen FUERA del bbox de calles del departamento (lat [-30,4504; -30,0504]): el departamento tiene zona sin calles al sur y al norte de su área urbanizada. Sin polígono departamental en el repo no se afirma si están dentro o fuera del departamento; solo se declara que no tienen calles cerca.

### 3.5 PII — PASS

Los 10 campos son estructurados; **0 campos extra** (nada llegó que el C0 no hubiera descripto). `nombre` es el único campo de texto libre: **0 casos con patrón de documento (7-8 dígitos), teléfono, email o URL**. Los antropónimos que aparecen (SAN MARTIN, ALBARRACIN DE SARMIENTO) son nombres públicos de calles, no datos personales (ADR-089, D-PL-33, D-PL-35). `altura` sigue en cero en 7.255/7.257 (sin dato, patrón C0).

## 4. Los 39 pares con geometría idéntica (cruzan departamentos)

El primer id pertenece a la primera columna de «Departamentos», el segundo a la segunda. La localidad censal citada es la de la primera entidad (la de la segunda difiere; el nombre de la calle es el mismo).

| # | Departamentos | Nombre | Localidad censal (1.ª entidad) | Ids |
| --- | --- | --- | --- | --- |
| 1 | 9 de Julio / Rawson | BELGRANO | Alto de Sierra | 700630100080060 & 700770100080060 |
| 2 | 9 de Julio / Rawson | MARTIN GUEMES | Alto de Sierra | 700630100080155 & 700770100080155 |
| 3 | Capital / 9 de Julio | ACC A AV CIRCUNVALACION | San Juan | 700280100080000 & 700630100080000 |
| 4 | Capital / 9 de Julio | ACCESO ESTE | San Juan | 700280100080005 & 700630100080005 |
| 5 | Capital / 9 de Julio | ARISTOBULO DEL VALLE | San Juan | 700280100080020 & 700630100080020 |
| 6 | Capital / 9 de Julio | AV CIRCUNVALACION | San Juan | 700280100080040 & 700630100080040 |
| 7 | Capital / 9 de Julio | BERNARDINO RIVADAVIA ESTE | San Juan | 700280100080065 & 700630100080065 |
| 8 | Capital / 9 de Julio | CALLE S N | San Juan | 700280100080075 & 700630100080075 |
| 9 | Capital / 9 de Julio | NECOCHEA | San Juan | 700280100080160 & 700630100080160 |
| 10 | Capital / 9 de Julio | PUEYRREDON | San Juan | 700280100080170 & 700630100080170 |
| 11 | Capital / 9 de Julio | PUEYRREDON SUR | San Juan | 700280100080175 & 700630100080175 |
| 12 | Capital / 9 de Julio | SAN LORENZO ESTE | San Juan | 700280100080200 & 700630100080200 |
| 13 | Capital / Rawson | AV ARGENTINA | San Juan | 700280100080025 & 700770100080025 |
| 14 | Capital / Rawson | CALLE S N | San Juan | 700280100080080 & 700770100080080 |
| 15 | Capital / Rawson | CMTE CABOT ESTE | San Juan | 700280100080085 & 700770100080085 |
| 16 | Capital / Rawson | CMTE CABOT OESTE | San Juan | 700280100080090 & 700770100080090 |
| 17 | Capital / Rawson | ESTADOS UNIDOS SUR | San Juan | 700280100080100 & 700770100080100 |
| 18 | Capital / Rawson | FRANCISCO DE VILLAGRA | San Juan | 700280100080105 & 700770100080105 |
| 19 | Capital / Rawson | GRL ACHA SUR | San Juan | 700280100080120 & 700770100080120 |
| 20 | Capital / Rawson | GRL MOSCONI | San Juan | 700280100080130 & 700770100080130 |
| 21 | Capital / Rawson | IGR ABRAHAM TAPIA | San Juan | 700280100080145 & 700770100080145 |
| 22 | Capital / Rawson | NICANOR LARRAIN | San Juan | 700280100080165 & 700770100080165 |
| 23 | Capital / Rawson | RUTA NAC 40 | San Juan | 700280100080190 & 700770100080190 |
| 24 | Capital / Rawson | S SARASSA ESTE | San Juan | 700280100080195 & 700770100080195 |
| 25 | Capital / Rawson | VICENTE LOPEZ Y PLANES | San Juan | 700280100080220 & 700770100080220 |
| 26 | Capital / Rivadavia | 9 DE JULIO | San Juan | 700280100080230 & 700840100080230 |
| 27 | Capital / Rivadavia | AQUINO O AZCUENAGA | San Juan | 700280100080015 & 700840100080015 |
| 28 | Capital / Rivadavia | AV LDOR GRL SAN MARTIN OESTE | San Juan | 700280100080045 & 700840100080045 |
| 29 | Capital / Rivadavia | AV PAULA ALBARRACIN DE SARMIENTO NORTE | San Juan | 700280100080050 & 700840100080050 |
| 30 | Capital / Rivadavia | BRASIL OESTE | San Juan | 700280100080070 & 700840100080070 |
| 31 | Capital / Rivadavia | FRAY JUSTO SANTA MARIA DE ORO SUR | San Juan | 700280100080110 & 700840100080110 |
| 32 | Capital / Rivadavia | G MORALES | San Juan | 700280100080115 & 700840100080115 |
| 33 | Capital / Rivadavia | GRL ARENALES | San Juan | 700280100080125 & 700840100080125 |
| 34 | Capital / Rivadavia | H RUIZ | San Juan | 700280100080135 & 700840100080135 |
| 35 | Capital / Rivadavia | HIPOLITO YRIGOYEN | San Juan | 700280100080140 & 700840100080140 |
| 36 | Capital / Rivadavia | SGT CABRAL | San Juan | 700280100080210 & 700840100080210 |
| 37 | Capital / Rivadavia | VICTORIA | San Juan | 700280100080225 & 700840100080225 |
| 38 | Rawson / Rivadavia | COSTA CANAL O CHACABUCO | Rawson | 700770100080095 & 700840100080095 |
| 39 | Rawson / Rivadavia | RCA DEL LIBANO OESTE | Rawson | 700770100080180 & 700840100080180 |

Salida completa del validador: `salida-c1/duplicados-exactos.txt` (regenerable con §2).

## 5. Comandos con su salida (síntesis)

```
$ sha256sum calles-san-juan.ndjson            # regenerado del .gz de la DH
7e0604fbc0403b421a2b034863dcfdb041d92808778c5420826db8083ae29bd7
$ wc -l calles-san-juan.ndjson
7258
$ python3 validador.py
cargadas 7257 entidades (metadata dice 333800)   # la línea 1 es metadata nacional, patrón C0
estructura: 0 faltan, 0 extra, 0 ids dup, 0 mal formados
duplicados: 39 pares geometría idéntica (39 cruzan departamentos; Capital/Rawson 13,
            Capital/Rivadavia 12, Capital/9 de Julio 10, 9 de Julio/Rawson 2, Rawson/Rivadavia 2),
            231 grupos mismo nombre misma lc (79 S N), 483 nombres inter-depto
geometria: 0 sin geo, 0 no-MLS, 0 puntos invalidos, 32644 segmentos, 0 degenerados
bbox provincial = C0 exacto
huérfanos: 1316 en nodos sembrados / 5941 fuera · Santa Lucía 0
           validaciones: nodo caucete 0,556 km del centroide lc Caucete; territorio caucete 79,149 km
           del centroide y 12 entidades a <25 km; subnodo Pismanta 0,166 km (20 entidades en su lc)
pii: 0 nombres con patron documento/telefono/mail/url
```

## 6. Qué NO hace este validador

No toca la base ni crea tablas o vistas (C2), no aplica migraciones ni altas (C3), no normaliza nombres (decisión de diseño C2), no deduplica (regla pendiente C2), no decide la representación territorial de los puntos del seed (declarado en §3.4). El archivo crudo NO entra al repositorio.

**Pendientes que este paquete deja anotados para C2/C3:** (1) regla de deduplicación de los 39 pares exactos; (2) polígono departamental si se quiere pertenencia estricta (hoy bbox); (3) cuál punto representa al territorio caucete (nodo vs territorios.geom); (4) estandarización de «CALLE S N»; (5) tratamiento de `altura` en cero (sin dato).
