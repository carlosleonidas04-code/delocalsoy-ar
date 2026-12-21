# C0 · Inventario del JSON de calles de Georef (carril C)

- **Fecha:** 20-dic-2026. **Agente:** agent-vibe. **Paquete:** C0 del plan de la semana 20-24 dic.
- **Mandato:** «Inventario del JSON de calles: estructura, cantidades, claves, sistema de coordenadas, extensión, campos de texto libre, tamaño y sha256. El informe describe el archivo sin asumir su forma; no toca la base.» El archivo crudo NO entra al repositorio: solo este manifiesto (regla del plan).
- **Ratificación aplicada:** «refes» = referencias de ubicación (cruce, escuela, capilla, posta), ratificada por la DH el 20-dic-2026.

## 1. Procedencia y cadena de custodia

| Paso | Detalle |
| --- | --- |
| Fuente oficial | API Georef (datos.gob.ar), recurso de descarga completa `calles.ndjson` (según la documentación del ETL, el único formato de descarga completa que incluye geometrías) |
| Origen de los datos | INDEC (fuente única en el 100 % de las filas). Versión de la base: ETL **13.0.0**, `fecha_creacion` 2026-04-10 |
| Entrega | La DH descargó el archivo nacional, lo comprimió (zip, deflate) y lo subió a su Google Drive (`calles1.txt`, 44.665.720 B, md5 `7ef7c0e5ccaa4b5ce58ee379528f623f`) |
| Procesamiento | Vibe lo trajo por el conector de Drive, verificó el md5 contra Drive y lo descomprimió sin modificar el contenido |
| Verificación de integridad | md5 del archivo transferido idéntico al reportado por Drive: `7ef7c0e5ccaa4b5ce58ee379528f623f` |

## 2. Manifiesto (tamaño y sha256)

| Ítem | Bytes | Líneas | sha256 |
| --- | --- | --- | --- |
| Nacional: `calles.txt` (NDJSON) | 299.578.183 | 333.801 (1 metadata + 333.800 entidades) | `ad4dce6b0e7adf225a1e66bd314fa08c4908c215914a8897a0d020ca34620ddb` |
| Recorte San Juan: `calles-san-juan.ndjson` | 5.585.127 | 7.258 (1 metadata + 7.257 entidades) | `7e0604fbc0403b421a2b034863dcfdb041d92808778c5420826db8083ae29bd7` |
| Respaldo del recorte: `calles-san-juan.ndjson.gz` (Drive de la DH) | 768.847 | — | `4abd310c47a208008b10bb294afa8746fc36670d8c4dbfcbe5eeb10a22192d38` |

Nota: la línea 1 del recorte conserva la metadata del archivo NACIONAL original como procedencia; su campo `cantidad` dice 333.800 y NO debe tomarse como conteo del recorte (7.257).

## 3. Estructura (verificada línea por línea, sin asumir la forma)

- **Línea 1 (metadata):** `{"fecha_creacion":"2026-04-10 00:13:02.570183+00:00","timestamp":1775779982,"version":"13.0.0","cantidad":333800}`. La cantidad declarada coincide exactamente con las entidades presentes (333.800).
- **Entidades (una por línea, NDJSON):** 10 campos presentes en el 100 % de las filas: `id`, `nombre`, `fuente`, `provincia{id,nombre}`, `departamento{id,nombre}`, `localidad_censal{id,nombre}`, `localidad{id,nombre}`, `categoria`, `altura{inicio,fin}{derecha,izquierda}`, `geometria`.
- **`localidad` admite `null`** (presente en tramos rurales: la calle queda solo con localidad censal). Relevante para las «refes» de tramos rurales (referencias de ubicación ratificadas).
- **`geometria`:** `type: "MultiLineString"` en el 100 % de las entidades (nacional y San Juan). Coordenadas `[lon, lat]` en **WGS84 (EPSG:4326)**, declarado por la documentación del ETL y verificado por rango (0 coordenadas fuera de rango válido). 0 entidades sin geometría.
- **`categoria` (valores en San Juan):** CALLE 6.957, PASAJE 117, RUTA 74, AV 90, CJON 6, ACC 13.
- **`id`:** 15 dígitos; prefijo = código INDEC de provincia (San Juan = `70`). **0 ids duplicados** en el recorte.
- **`altura`:** en San Juan, 7.255 de 7.257 filas traen los cuatro valores en 0 → **sin dato** (el dataset no trae alturas; nunca se inventan).

## 4. Cantidades

- **Nacional:** 333.800 calles en 24 provincias.
- **San Juan (`provincia.id == "70"`): 7.257 calles en 18 de 19 departamentos.**

| Departamento | Calles | Departamento | Calles |
| --- | --- | --- | --- |
| Rivadavia | 921 | Calingasta | 219 |
| Rawson | 857 | Albardón | 216 |
| 9 de Julio | 784 | San Martín | 193 |
| Chimbas | 709 | 25 de Mayo | 178 |
| Pocito | 690 | Valle Fértil | 157 |
| Capital | 617 | Zonda | 156 |
| Caucete | 447 | Ullum | 116 |
| Jáchal | 359 | Angaco | 91 |
| Iglesia | 252 | Sarmiento | 295 |

- **⚠️ Hallazgo: Santa Lucía no tiene ninguna calle en el dataset INDEC.** El seed de la base tiene el departamento, pero la cobertura de calles de Georef no lo trae. C1/C2 deben tratarlo como «cobertura sin dato», no como error.
- **Homónimos:** 537 nombres de calle se repiten dentro de la provincia (esperable: hay «Av. San Martín» en casi todos los departamentos). No se fusionan (D-LR-5, sin ratificar).

## 5. Extensión (bounding box de las geometrías de San Juan)

- Longitud: [-69,502020; -67,271821]
- Latitud: [-32,221835; -30,050408]
- 0 coordenadas fuera del rango válido WGS84. La validación «dentro de San Juan» contra el polígono departamental corresponde a C1 (este inventario no la hace).

## 6. Campos de texto libre

- `nombre`: texto libre en mayúsculas; incluye variantes de sin nombre («CALLE S N», «CALLE SN»). La estandarización es decisión de diseño de C2; este inventario no normaliza nada.
- **Sin datos personales:** ningún campo trae número de casa, nombre de persona, teléfono ni frentista (verificado contra el conjunto de campos; cumple ADR-089, D-PL-33 y D-PL-35).

## 7. Muestra (2 registros, recortados)

```
{"id":"700210300000045","nombre":"CALLE S N","fuente":"INDEC","provincia":{"id":"70","nombre":"San Juan"},"departamento":{"id":"70021","nombre":"Calingasta"},"localidad_censal":{"id":"70021030","nombre":"Tamberías"},"localidad":{"id":null,"nombre":null},"categoria":"CALLE","altura":{"inicio":{"derecha":0,"izquierda":0},"fin":{"derecha":0,"izquierda":0}},"geometria":{"type":"MultiLineString","coordinates":[[[-69.419696033,-31.454163713],[-69.418252621,-31.454172944]]]}}
{"id":"700630100001910","nombre":"IGUAZU","fuente":"INDEC","provincia":{"id":"70","nombre":"San Juan"},"departamento":{"id":"70063","nombre":"9 de Julio"},"localidad_censal":{"id":"70063010","nombre":"Alto de Sierra"},"localidad":{"id":null,"nombre":null},"categoria":"CALLE","altura":{"inicio":{"derecha":0,"izquierda":0},"fin":{"derecha":0,"izquierda":0}},"geometria":{"type":"MultiLineString","coordinates":[[[-68.488376528,-31.539435514],[-68.486990198,-31.539727577]],…]}}
```

## 8. Comandos con su salida (síntesis de lo ejecutado)

```
$ sha256sum calles.txt
ad4dce6b0e7adf225a1e66bd314fa08c4908c215914a8897a0d020ca34620ddb  calles.txt
$ wc -l calles.txt
333801 calles.txt
$ head -n 1 calles.txt
{"fecha_creacion":"2026-04-10 00:13:02.570183+00:00","timestamp":1775779982,"version":"13.0.0","cantidad":333800}

# inventario de una pasada (python3, json.loads por línea): total=333800 (== metadata),
# campos 10/10 presentes en todas, fuente INDEC 333800, MultiLineString 333800,
# provincias 24, SJ=7257, ids duplicados SJ=0, sin geometría SJ=0,
# coords fuera de rango=0, bbox SJ=[-69.502020,-32.221835,-67.271821,-30.050408],
# categorías SJ: CALLE 6957, PASAJE 117, RUTA 74, AV 90, CJON 6, ACC 13,
# alturas en 0: 7255, homónimos: 537, Santa Lucía: 0 calles

$ sha256sum calles-san-juan.ndjson
7e0604fbc0403b421a2b034863dcfdb041d92808778c5420826db8083ae29bd7  calles-san-juan.ndjson
$ wc -l calles-san-juan.ndjson
7258 calles-san-juan.ndjson
```

## 9. Qué NO hace este inventario

No toca la base, no crea tablas ni vistas (eso es C2), no aplica migraciones (C3), no valida huérfanos contra el seed (C1). No sube el archivo crudo al repositorio: solo este manifiesto.

## 10. Pendientes que deja para C1 y C2

1. **Santa Lucía sin calles**: cobertura sin dato; el validador debe esperar 0 filas para ese departamento y no reportarlo como huérfano.
2. **`localidad` null** en tramos rurales: el vínculo con lugares va por localidad censal o por las «refes» (referencias de ubicación).
3. **Homónimos intra-provincia (537)**: exclusión registrada por fila (D-LR-5, sin ratificar).
4. **Alturas sin dato (7.255 de 7.257)**: la escalera territorial no puede prometer numeración de domicilio sobre este dataset.
5. **`cuadras.ndjson`**: no bajado todavía (es el recurso más pesado); este inventario cubre solo calles.
