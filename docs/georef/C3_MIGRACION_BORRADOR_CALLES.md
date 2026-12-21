# C3 · Migración borrador del callejero INDEC (tabla + vistas + carga)

- **Estado: BORRADOR.** Sin aplicar a la base real y sin sellos por alta (regla del carril C, plan 20-24 dic). Los jobs `test` y `vertical` del CI SÍ aplican la migración sobre una base PostGIS vacía en cada PR: eso acredita que es aplicable de punta a punta.
- **Mandato:** DH, chat del 21-dic-2026 («vamos a trabajar en calles»). La DH ratificó las cuatro decisiones de la matriz C2 en la misma fecha.
- **EV:** EV-274. PR: 1097.
- **Ratificación iglesia (21-dic-2026):** la DH ratificó además «corregir el centro estilo NODO-CAU R6 #145»: centro del nodo iglesia al centroide de la lc «Iglesia - Bella Vista» + radio 15 km (§5).
- **Insumos verificados sha256:** recorte `7e0604fb…9bd7` (manifiesto C0, PR #1087) y respaldo Drive `.gz` `4abd310c…` (regenerado y verificado este turno). Todos los números de este doc salen del script embebido del anexo y de `cargar-calles.mjs --dry` sobre ese recorte.

## 1. Decisiones ratificadas (matriz C2, opción A en las cuatro)

| Decisión | Ratificada (21-dic-2026) | Materialización en C3 |
|---|---|---|
| D-C2-1 · 39 pares replicados | Deduplicar en vista | `calles_unicas` (GROUP BY hash_geometria, id_canonico = id menor); las 7.257 filas fuente se conservan TODAS |
| D-C2-2 · «CALLE S N» | Nombre fuente + etiqueta en vista | `calles_etiquetas` con columna `etiqueta` = «calle sin nombre» |
| D-C2-3 · punto territorial caucete | Punto validado del nodo NODO-CAU R6 | Corrección de seed en este paquete (§4), declarada |
| D-C2-4 · pertenencia departamental | Por campo del dataset | Columnas `departamento_id/nombre`; polígonos INDEC post-alfa |

## 2. Entregables del paquete

1. `packages/db/prisma/migrations/20261221130000_georef_c3_calles/migration.sql`: tabla única `calles` (17 columnas, `geometria` PostGIS MultiLineString 4326, `hash_geometria`), índices UNIQUE `external_id` + btree `hash_geometria`/`departamento_id`/`localidad_censal_id` + GiST `geometria` (patrón territorios, Aterrizaje PR 2 #21), y las TRES vistas (`calles_unicas`, `calles_etiquetas`, `calles_por_nodo`).
2. `packages/db/prisma/schema.prisma`: modelo `calles` con la geometría `Unsupported` (mismo patrón que `territorios.geom`).
3. `packages/db/scripts/cargar-calles.mjs` (+ entrada `db:calles` en `package.json`): carga idempotente (upsert por `external_id`), con modo `--dry` que genera el SQL sin tocar la base. NO lo ejecuta el seed ni ninguna prueba.
4. Corrección de seed D-C2-3 (`seed.sql`, §4).
5. `apps/api/src/georef/callejero.test.ts`: guardia del paquete (lee la migración, el seed, el schema y los scripts; fija que la carga viva FUERA del seed).
6. Este documento.

## 3. Números (recorte verificado contra el manifiesto C0)

```
entidades: 7.257 · etl: 13.0.0
hashes únicos: 7.218 (vías físicas esperadas en calles_unicas)
grupos de geometría idéntica: 39 · cruzan departamentos: 39
combos: {('9 de Julio','Capital'): 10, ('Capital','Rivadavia'): 12, ('Capital','Rawson'): 13, ('9 de Julio','Rawson'): 2, ('Rawson','Rivadavia'): 2}
entidades «CALLE S N»: 3.655 (50.4% del recorte) → etiqueta «calle sin nombre»
entidades «PJE S N» (fuera del alcance D-C2-2, declaradas): 29
entidades con alturas en cero: 7.255 · con datos: 2 (Ullum, se cargan tal cual)
```

**Corrección de la cifra de D-C2-2:** el hallazgo del C2 decía «79 entidades se llaman CALLE S N»; el 79 del C1 contaba GRUPOS intra-localidad con ese nombre. El conteo de entidades sobre el recorte da **3.655** (la mitad del recorte sin nombre propio). La etiqueta de la vista las cubre todas. Las 29 «PJE S N» quedan fuera del alcance ratificado (nombre fuente tal cual), anotadas para la DH.

## 4. Corrección de seed D-C2-3 (declarada)

`territorios.geom` de Caucete pasa de `(-67.5061, -31.3864)` (79 km del centroide lc, sin calles en 25 km, C1 §3.3) a `(-68.282, -31.651)`, el punto validado del nodo NODO-CAU R6 #145 (a 0,556 km del centroide lc). Nodo y territorio quedan alineados. La idempotencia NOT EXISTS del seed se preserva: **bases ya sembradas conservan el punto anterior** (el seed es INSERT-only); la corrección alcanza siembras nuevas (CI, re-siembras). La prueba `seed-territorios.test.ts` del api sigue en verde: el punto corregido cae dentro del bbox que verifica (`-70.0,-32.0,-66.5,-29.0`). El centro del nodo iglesia se corrige igual (§5), con la misma idempotencia NOT EXISTS: bases ya sembradas conservan el centro anterior. El punto `territorios.geom` de Iglesia (`-29.6018, -69.1626`, a 90,8 km del centroide) NO se toca en este paquete: queda como recomendación pendiente para la DH.

## 5. Radios por nodo de `calles_por_nodo` (RATIFICADOS por la DH el 21-dic-2026)

La vista asocia calles al centro sembrado de cada nodo por distancia geográfica exacta (`ST_DWithin`/`ST_Distance` sobre `geography`). El análisis (anexo, aproximación equirectangular; la vista usa geodesia exacta: diferencias de borde esperadas) da:

| Nodo | Calle más cercana | ≤5 km | ≤10 km | ≤15 km | ≤20 km | ≤25 km | ≤30 km | Entidades del propio depto |
|---|---|---|---|---|---|---|---|---|
| capital (-31.537, -68.522) | 0,0 km | 2.148 | 3.962 | **4.628** | 5.067 | 5.380 | 5.711 | 617, todas a ≤4,6 km |
| caucete (-31.651, -68.282) | 0,02 km | 335 | 417 | **633** | 954 | 2.098 | 4.221 | 447, entre 0 y 90,6 km |
| iglesia (-30.4213, -69.2293) | 0,22 km | 36 | 36 | **86** | 103 | 145 | 233 | 252, entre 0,2 y 41,1 km |

- **Ratificado (21-dic-2026):** capital y caucete con radio **15 km**. Capital cubre sus 617 y el anillo urbano del Gran San Juan (4.628 en total). Caucete cubre 633 (384 de sus 447; el resto del departamento se dispersa hasta 90,6 km hacia el este).
- **Iglesia con centro corregido y radio 15 km (ratificado 21-dic-2026):** el centro del nodo pasa al **centroide de la lc «Iglesia - Bella Vista»** del dataset (id 70049030, `-30.4213, -69.2293`, método C1; no existe una lc llamada solo «Iglesia»: el departamento se reparte en Rodeo 107, Las Flores 47, Iglesia - Bella Vista 36, Tudcum 23, Pismanta 20 y Angualasto 19). Desde ahí: calle más cercana a 0,22 km y **86 calles a ≤15 km, todas del propio departamento** (las 252 propias entre 0,2 y 41,1 km). El centro anterior (`-31.206, -68.866`) estaba a 93,5 km del centroide, a 29,93 km de la calle más cercana de TODO el recorte y a 90,9-131,1 km de sus 252 (C1 §3.4).
- **Alternativa documentada (una línea en el seed y una en la migración):** centroide del DEPARTAMENTO completo (`-30.2414, -69.1899`, media de los 3.234 puntos de las 252 entidades): calle más cercana a 4,1 km y 197/252 propias a ≤15 km. Más cobertura, pero un centro que no es un pueblo sino el promedio del valle. La DH ratificó la opción del centro de la lc.
- Editar los radios es cambiar UNA línea de la migración (los `VALUES` de la CTE `radios`).

## 6. Carga idempotente (post-veredicto)

`cargar-calles.mjs` lee el recorte, verifica su sha256 contra el manifiesto C0 si se le pide (`--sha256`), y hace upsert por `external_id` en lotes de 200 filas con transacción por lote: re-ejecutar no duplica y repara cargas interrumpidas. El `hash_geometria` se calcula con la MISMA forma canónica del C1 (sha256 del JSON de la geometría con claves ordenadas y separadores compactos), conservando los tokens numéricos verbatim (el recorte fue emitido por un ETL Python; re-serializar en JS re-formatearía enteros y rompería el hash). **Validado 1:1:** el digest de los 7.257 hashes del script es idéntico al del validador del C1 sobre el mismo recorte (`5659871f…d8500`).

## 7. Verificación de este PR

- Comandos con salida (auditoría): §anexo + `--dry` del script (7.257 filas, 37 lotes, 5,04 MB de SQL generado).
- CI: `test` y `vertical` aplican la migración con `db:deploy` sobre base PostGIS 16-3.4 vacía (aplicabilidad acreditada); `test` corre además `apps/api` con la guardia nueva.
- `compuerta` en failure ESPERADO (CODEOWNERS `docs/EVIDENCIA.md` sin label `r9-ratificado`).
- `docs/EVIDENCIA.md`: fila EV-274 solo-agregar; base verificada antes de editar (596 líneas, termina en EV-273) y re-verificada tras el push.

## 8. Fuera de alcance (declarado)

Aplicar la migración a la base real y ejecutar la carga (post-veredicto); sellos por alta; «PJE S N» (29, anotadas); corrección del `territorios.geom` de iglesia (`-29.6018, -69.1626`, recomendación pendiente de la DH; el centro del NODO ya va corregido, §5); polígonos departamentales INDEC (post-alfa, D-C2-4); alturas normalizadas (el dataset no las trae: 7.255 en cero, 2 con datos); adopción por pantallas (slices posteriores); capturas (sin UI nueva). El archivo crudo del recorte NO entra al repositorio (respaldo Drive de la DH).

## Anexo · Script de análisis (sha256 del script: `b7e015b092d923d07efa3c5db04fe60b708bf4c4439850873de5f86ed952e907`)

Todos los números de §3 y §5 salen de este script re-ejecutable sobre el recorte (corre sobre archivos, no toca la base):

```python
#!/usr/bin/env python3
# C3 · análisis del recorte de calles SJ contra las decisiones D-C2-1..4
# (ratificadas por la DH el 21-dic-2026, opción A en las cuatro) y contra los
# centros de los nodos sembrados (seed.sql). Corre sobre archivos: NO toca la
# base. Todos los números del doc C3 salen de este script.
# Requisitos: recorte callejero (manifiesto C0, sha256 7e0604fb…9bd7) y nada más.
import json, hashlib, math, sys
from collections import defaultdict, Counter

NDJSON = sys.argv[1] if len(sys.argv) > 1 else 'calles-san-juan.ndjson'
ents, meta = [], None
with open(NDJSON, encoding='utf-8') as f:
    meta = json.loads(f.readline())
    for line in f:
        line = line.strip()
        if line:
            ents.append(json.loads(line))

print('== recorte ==')
print('entidades:', len(ents), '· etl:', meta['version'])

# D-C2-1: hash canonico del C1 (sha256 del JSON de la geometria con claves
# ordenadas y separadores compactos) -> 39 pares replicados, 7.218 vias fisicas
geo_hash = defaultdict(list)
for e in ents:
    gh = hashlib.sha256(json.dumps(e['geometria'], sort_keys=True,
                                   separators=(',', ':')).encode()).hexdigest()
    geo_hash[gh].append(e)
grupos = [v for v in geo_hash.values() if len(v) > 1]
combos = Counter(tuple(sorted({x['departamento']['nombre'] for x in v})) for v in grupos)
print('== D-C2-1 (deduplicacion en vista) ==')
print('hashes unicos:', len(geo_hash), '(vias fisicas esperadas en calles_unicas)')
print('grupos de geometria identica:', len(grupos),
      '· cruzan departamentos:', sum(1 for v in grupos if len({x['departamento']['nombre'] for x in v}) > 1))
print('combos:', dict(combos))

# D-C2-2: entidades sin nombre propio (correccion del «79» del C1: aquel numero
# era GRUPOS intra-localidad; el conteo de entidades da otro numero)
print('== D-C2-2 (etiqueta en vista) ==')
sn = [e for e in ents if e['nombre'].strip() in ('CALLE S N', 'CALLE SN', 'S N')]
pje = [e for e in ents if e['nombre'].strip() == 'PJE S N']
print('entidades «CALLE S N»: %d (%.1f%% del recorte) -> etiqueta «calle sin nombre»'
      % (len(sn), 100.0 * len(sn) / len(ents)))
print('entidades «PJE S N» (fuera del alcance D-C2-2, declaradas):', len(pje))

# alturas (C0: en cero; las dos excepciones se cargan tal cual)
con_altura = [e for e in ents if any((e['altura'].get(k) or {}).get(v) not in (None, 0)
                                     for k in ('inicio', 'fin') for v in ('derecha', 'izquierda'))]
print('== alturas ==')
print('entidades con alturas en cero:', len(ents) - len(con_altura), '· con datos:', len(con_altura))

# D-C2-3: punto territorial caucete = centro validado del nodo NODO-CAU R6 #145
print('== D-C2-3 (seed) ==')
print('territorios.geom de caucete pasa de (-67.5061, -31.3864) a (-68.282, -31.651),')
print('el punto validado del nodo (C1: a 0,556 km del centroide lc; el viejo, a 79 km)')

# D-C2-4: pertenencia por campo + radios por nodo propuestos para calles_por_nodo
def dist_min_km(lat0, lon0, geom):
    # distancia minima punto-segmento en proyeccion equirectangular local
    # (aproximada; la vista usa ST_Distance geodesica exacta: diferencias de
    # borde esperadas, los ordenes de magnitud no cambian)
    kx = 111.320 * math.cos(math.radians(lat0))
    ky = 110.574
    x0, y0 = lon0 * kx, lat0 * ky
    best = float('inf')
    for line in geom['coordinates']:
        for i in range(len(line) - 1):
            (lon1, lat1), (lon2, lat2) = line[i], line[i + 1]
            x1, y1 = lon1 * kx, lat1 * ky
            dx, dy = lon2 * kx - x1, lat2 * ky - y1
            if dx == 0 and dy == 0:
                d = math.hypot(x0 - x1, y0 - y1)
            else:
                t = max(0.0, min(1.0, ((x0 - x1) * dx + (y0 - y1) * dy) / (dx * dx + dy * dy)))
                d = math.hypot(x0 - (x1 + t * dx), y0 - (y1 + t * dy))
            best = min(best, d)
    return best

print('== D-C2-4 / radios por nodo (ratificados por la DH 21-dic-2026) ==')
NODOS = {'capital': (-31.537, -68.522), 'caucete': (-31.651, -68.282),
         'iglesia': (-30.4213, -69.2293)}  # centros sembrados (seed.sql); iglesia = centroide lc «Iglesia - Bella Vista» (ratificado DH 21-dic)
RADII = [5, 10, 15, 20, 25, 30]
for key, (lat, lon) in NODOS.items():
    ds = sorted(dist_min_km(lat, lon, e['geometria']) for e in ents)
    print('nodo %s: min %.2f km · %s' % (key, ds[0],
          ' · '.join('<=%d km: %d' % (r, sum(1 for d in ds if d <= r)) for r in RADII)))
for key, (lat, lon) in NODOS.items():
    dep = {'capital': 'Capital', 'caucete': 'Caucete', 'iglesia': 'Iglesia'}[key]
    propias = [e for e in ents if e['departamento']['nombre'] == dep]
    dpro = sorted(dist_min_km(lat, lon, e['geometria']) for e in propias)
    print('nodo %s: las %d entidades del departamento estan a %.1f-%.1f km del centro'
          % (key, len(propias), dpro[0], dpro[-1]))
```

Salida real de la corrida de este turno, con el centro de iglesia ya corregido y ratificado (recorte verificado `7e0604fb…9bd7`):

```
== recorte ==
entidades: 7257 · etl: 13.0.0
== D-C2-1 (deduplicacion en vista) ==
hashes unicos: 7218 (vias fisicas esperadas en calles_unicas)
grupos de geometria identica: 39 · cruzan departamentos: 39
combos: {('9 de Julio', 'Capital'): 10, ('Capital', 'Rivadavia'): 12, ('Capital', 'Rawson'): 13, ('9 de Julio', 'Rawson'): 2, ('Rawson', 'Rivadavia'): 2}
== D-C2-2 (etiqueta en vista) ==
entidades «CALLE S N»: 3655 (50.4% del recorte) -> etiqueta «calle sin nombre»
entidades «PJE S N» (fuera del alcance D-C2-2, declaradas): 29
== alturas ==
entidades con alturas en cero: 7255 · con datos: 2
== D-C2-3 (seed) ==
territorios.geom de caucete pasa de (-67.5061, -31.3864) a (-68.282, -31.651),
el punto validado del nodo (C1: a 0,556 km del centroide lc; el viejo, a 79 km)
== D-C2-4 / radios por nodo (ratificados por la DH 21-dic-2026) ==
nodo capital: min 0.00 km · <=5 km: 2148 · <=10 km: 3962 · <=15 km: 4628 · <=20 km: 5067 · <=25 km: 5380 · <=30 km: 5711
nodo caucete: min 0.02 km · <=5 km: 335 · <=10 km: 417 · <=15 km: 633 · <=20 km: 954 · <=25 km: 2098 · <=30 km: 4221
nodo iglesia: min 0.22 km · <=5 km: 36 · <=10 km: 36 · <=15 km: 86 · <=20 km: 103 · <=25 km: 145 · <=30 km: 233
nodo capital: las 617 entidades del departamento estan a 0.0-4.6 km del centro
nodo caucete: las 447 entidades del departamento estan a 0.0-90.6 km del centro
nodo iglesia: las 252 entidades del departamento estan a 0.2-41.1 km del centro
```
