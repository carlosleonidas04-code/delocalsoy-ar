# Ficha de ratificación — Destrabe de las pantallas pospuestas

| | |
|---|---|
| Estado | PARA RATIFICAR por la DH |
| Fecha | 19-dic-2026 |
| Pedido | Mandato de la DH del 19-dic-2026, 21:06: destrabar las pantallas pospuestas e incluirlas, con su diseño, en el desarrollo de la sesión |
| Qué se decide | Si las pantallas que el plan dejó «después del go/no-go del 31-ene-2027» se montan desde ahora, y en qué orden |
| Diseño | `FICHAS_PANTALLAS_OLA2_DESTRABADAS.md` (una ficha por pantalla, con textos exactos, estados, aceptación y maqueta) |
| Base | `main @ 7b7b032`; #1072 a #1075 en borrador, sin cambios desde la novena ronda de `REVISION_OLA0_PR1041_1042_1043.md` |
| Cuántos PR | 18 antes de la Ola 3: 7 + 5 + 6 (§3); 17 si no se crea el WP-2.16 |
| Si se ratifica | Se agrega una nota a la fila del ADR-094 (§8) y se le pasa a Vibe el texto de §9 |

## 1. Qué pidió la DH y cómo lo leo

El pedido, normalizado de un dictado: «Como mandato de la DH, se destraban las pantallas pospuestas y se incluyen, con su diseño, en el desarrollo de la sesión.»

- **Levanta la regla de ventana** (plan #964, D-AR-6, precisada en la D-AR-7): «hasta el go/no-go del 31-ene-2027 no se montan pantallas nuevas». La levanta para las pantallas pospuestas. A Vibe, por ahora, se le pasa solo la lista cerrada de §3; las de la Ola 3 se suman cuando se cierren sus dependencias (§4), una por una y con tu veredicto.
- **«Con su diseño»:** cada paquete se monta contra una ficha de pantalla escrita antes (regla del 19-dic: ninguna pantalla con cambio visible sin ficha y sin capturas a 390 px). Las fichas están escritas y son el documento de arriba.
- **No levanta:**
  - las dependencias técnicas ni las decisiones abiertas de cada paquete (§4);
  - el lote alfa del núcleo ni el WP-1.10: son servidor, no pantallas, y el plan los deja después del 31-ene;
  - el tope de peso del WP-2.6 ni la regla de un paquete por PR;
  - el veredicto de la DH en cada PR: `r9-ratificado` y el merge siguen siendo suyos.
- **Aviso sobre el dictado.** «Las pantallas pospuestas» dicho sin lista puede leerlo un agente como «todas, ya, en paralelo». El plan lo advierte en su §0.3. Por eso el texto para Vibe (§9) trae la lista cerrada, el orden y la regla de un PR a la vez. Si en tu cabeza falta alguna pantalla o sobra otra, este es el momento de decirlo.

## 2. Qué significa ratificar

| Cambia | No cambia |
|---|---|
| De «ninguna pantalla nueva hasta el 31-ene» a «las de §3, de a una y en orden, desde ya; las de la Ola 3, cuando cierren sus dependencias» | El recorrido OP-R3 y las tareas 1 y 2 de la alfa: mismos pasos, mismo orden, mismos nombres de acceso |
| Las fichas pasan a ser el diseño contra el que audito cada PR | Servidor, contratos, openapi y migraciones: ningún paquete de §3 los toca |
| Vibe puede abrir PR de pantallas antes del go | Nada se fusiona sin tu `r9-ratificado` |
| | Se puede frenar en cualquier punto: alcanza con no fusionar el PR siguiente |

## 3. Alcance: lo que se destraba

### Tanda 1 — Correcciones de pantallas que ya existen (WP-0.6, 7 PR)

Los siete cambian textos, esperas y fallas de pantallas que la alfa recorre (Inicio, Más, Reportar y Portal). No cambian sus pasos, su orden ni los nombres de sus accesos.

| Orden | Paquete | Qué es | Ficha | Va después de |
|---|---|---|---|---|
| 1·1 | WP-0.6·1 | Límite de espera por destino, dentro del área de contenido | §2.1 | — |
| 1·2 | WP-0.6·2 | Un solo parseo de `#nodo/:clave/:sub` | §3.1 | — |
| 1·3 | WP-0.6·3 | Prueba de siglas y corrección de los textos que encuentre | §3.2 | — |
| 1·4 | WP-0.6·4 | Fallas en palabras | §2.2 | — |
| 1·5 | WP-0.6·5 | `button { font: inherit; }` | §3.3 | — |
| 1·6 | WP-0.6·6 | Aviso del modo de prueba, en palabras | §3.4 | — |
| 1·7 | WP-0.6·7 | «Comparar» lleva a la comparación federada | §3.5 y §8.4 | WP-0.6·2 |

### Tanda 2 — Carcasa y mapa (5 PR)

| Orden | Paquete | Qué es | Ficha | Va después de | Toca la alfa |
|---|---|---|---|---|---|
| 2·1 | WP-2.1 | Router por tabla sobre el hash (refactor puro) | §4 | WP-0.6·2 | Armazón por el que pasa todo; sin cambio visible |
| 2·2 | WP-2.2 | Carga diferida por pantalla | §5 | WP-2.1 y WP-0.6·1 | Armazón; una espera con texto en lugar del blanco |
| 2·3 | WP-2.3a | Catálogo en un chunk diferido | §6 | WP-2.2 | **Tarea 1** |
| 2·4 | WP-2.16 (propuesto) | Selector de lugar y migas | §7 | WP-2.3a | No |
| 2·5 | WP-2.5 | Mapa con Argenmap, lista en texto, paso «Dónde» de Reportar y comparación | §8 | WP-2.2 y WP-2.16 | **Tarea 2** |

### Tanda 3 — Pantallas nuevas (6 PR)

| Orden | Paquete | Qué es | Ficha | Va después de | Toca la alfa |
|---|---|---|---|---|---|
| 3·1 | WP-2.10 | Datos abiertos y fuentes (`#/datos`) | §10 | WP-2.1 | No |
| 3·2 | WP-2.11 | Libro de sellos (`#/datos/auditoria`) | §11 | WP-2.10 | No |
| 3·3 | WP-2.12 | Bandeja de gestión (`#/gestion`) | §12 | WP-2.1 | No |
| 3·4 | WP-2.13 | Cargas de datos (`#/gestion/fuentes`) | §13 | WP-2.12 | No |
| 3·5 | WP-2.9 | Mi cuenta (`#/mi`) | §9 | WP-2.1 y WP-2.16 | **Tarea 1** |
| 3·6 | WP-2.15 | Más ordenado por planos | §15 | WP-2.9 | **Tarea 1** |

Las fichas con ese número están en `FICHAS_PANTALLAS_OLA2_DESTRABADAS.md`. «Va después de» es el orden de montaje de este destrabe; las dependencias técnicas de cada paquete son las de su tabla en `PLAN_OLAS_REDISENO_VIBE.md`.

**Orden y ritmo**
- Sobre `App.tsx` (2.058 líneas, regla M0) va un PR por vez hasta que el WP-2.1 se fusione. Después, las pantallas nuevas entran como filas de la tabla de rutas y chocan menos.
- No más de dos PR de pantalla abiertos a la vez: son 18 revisiones tuyas y mías, y cada una trae capturas.
- El plan numera WP-2.9 a WP-2.15 en ese orden. Acá los dos que tocan lo que usa la alfa (WP-2.9 y WP-2.15) van al final de la tanda 3.
- El WP-2.2 va antes que cualquier pantalla nueva: la entrada tenía 7.744 B de margen bajo el tope en la última medición (#1061), y la carga diferida es lo que lo devuelve.

## 4. Lo que sigue trabado, y por qué

| Paquete | Qué lo traba | Quién lo destraba |
|---|---|---|
| WP-2.14 Capacidades por lugar | El WP-1.8 (que va después del piloto, el WP-1.4 y los lotes) y la D-AR-5, herencia por escalón. La ficha provisoria está escrita (§14) | DH (D-AR-5) y Vibe (WP-1.8) |
| WP-2.3b Catálogo leído de la API | El WP-1.6 | Vibe, después de cerrar el piloto |
| WP-2.7 Entorno de desarrollo | La D-AR-14 (iteración A-3). No es una pantalla | DH |
| Ola 3 (WP-3.1 a WP-3.6) | La fecha ya no la traba. La traban WP-1.5 a WP-1.7 (van después del piloto WP-1.2), la Ola 2 completa y D-O3-1 a D-O3-7 | DH (D-O3, opcional abajo) y Vibe |
| Lote alfa del núcleo y WP-1.10 | Son servidor; el plan los deja después del 31-ene | Fuera de este destrabe |
| Ola 5 | La iteración A-3 (D-AR-12 a D-AR-15), sin ratificar | DH |
| M-A, verificar la titularidad de un comercio | No está en ningún paquete (la ruta existe, falta la pantalla) | DH: si la quiere, un WP-2.12b |

**Ruta crítica de la Ola 3:** cerrar el piloto #1073 (falta la sonda de transacción en producción y una prueba de ruta por cada 409) → WP-1.5 → WP-1.6 → WP-1.7, y el WP-2.3b después del WP-1.6.

## 5. Riesgos y cómo se controlan

| Riesgo | Control |
|---|---|
| **La alfa pierde su línea de base.** El WP-0.6, el WP-2.1 y el WP-2.2 cambian lo que la alfa recorre sin tocar sus pasos; el WP-2.3a, el WP-2.5, el WP-2.9 y el WP-2.15 tocan lo que usan las tareas 1 y 2. La especificación de la Ola 2 ya agrupaba WP-2.1, WP-2.2, WP-2.3a y WP-2.5 como «tocan pantallas de la alfa» | Cada ficha lo declara y exige capturas antes y después y el recorrido a la vista; los nombres de acceso no cambian («Más › Mi cuenta»); WP-2.9 y WP-2.15 van al final. Si preferís cuidar la alfa más, D-DST-3 ofrece retener el merge de los cuatro que tocan las tareas hasta el go |
| **El tope de peso** (entrada con 7.744 B de margen bajo el primer tope; los siguientes bajan a 300 y 220 KB) | Ninguna pantalla nueva antes del WP-2.2; todas en chunk diferido; cada PR mide |
| **Choques sobre `App.tsx`** | Un PR por vez hasta el WP-2.1 |
| **Carga de revisión** | Dos PR de pantalla abiertos como máximo; cada PR con capturas y mi informe antes de tu veredicto |
| **Alcance que se agranda** (dictado leído de forma literal) | Lista cerrada en §9; lo que no está, issue |
| **Fichas con propuestas mías** (nueve, A a I) | Están marcadas en `FICHAS_PANTALLAS_OLA2_DESTRABADAS.md` §16.1; las que saques, Vibe no las implementa |
| **Los textos son propuestas, no probadas con personas** | La alfa los mide; las fichas se corrigen con lo que se vea |

## 6. Decisiones para la DH

| ID | Decisión | Recomendación |
|---|---|---|
| D-DST-1 | Levantar la regla de ventana (D-AR-6 y D-AR-7) para las pantallas pospuestas: los paquetes de §3 desde ya y los de la Ola 3 cuando se cierren sus dependencias | Ratificar. Si preferís que la Ola 3 pida su propia ratificación, la decisión queda solo con §3 y se quita esa parte del texto de §8 |
| D-DST-2 | El orden y el ritmo de §3: un PR por vez sobre `App.tsx`, dos PR de pantalla abiertos como máximo, WP-2.9 y WP-2.15 al final | Ratificar |
| D-DST-3 | Los cuatro paquetes que tocan las tareas de la alfa (WP-2.3a, WP-2.5, WP-2.9, WP-2.15): ¿se fusionan al pasar su revisión, o se arman y auditan pero se retiene el merge hasta el 31-ene? | Fusionar al pasar, con las capturas antes y después y el recorrido a la vista. Si preferís no tocar la alfa, retené esos cuatro y fusioná el resto; con el criterio más estricto, retené también WP-0.6, WP-2.1 y WP-2.2, que cambian lo que la alfa recorre sin tocar sus pasos |
| D-DST-4 | Crear el WP-2.16 (selector de lugar y migas), que el plan no tiene | Sí. Sin él, la franja de hoy sigue cortándose a 390 px hasta el WP-3.2 |
| D-DST-5 | Las otras ocho propuestas de las fichas (B a I en el §16.1) | Ratificar las que no te hagan ruido; las que saques salen del paquete |
| D-DST-6 (hecha el 25-dic-2026) | Ratificar D-O3-1 a D-O3-7 con las recomendaciones de `ESPECIFICACION_OLA3_EXPEDIENTE.md` §9, para que la Ola 3 quede lista cuando se cierren sus dependencias | Ratificar |

**Las siete decisiones de la Ola 3, con la recomendación de la especificación**

| ID | Decisión | Recomendación |
|---|---|---|
| D-O3-1 | Qué cuenta como «con fuente» | Un dato publicado con fuente sobre el lugar o uno de adentro; la ficha del alta no cuenta |
| D-O3-2 | Qué cuenta como actividad orgánica para «activo» | Reportes de vecinos, corroboraciones, confirmaciones y observaciones de patrimonio; no cargas, semillas, datos sintéticos ni actos de moderación |
| D-O3-3 | Quién activa un lugar | Un referente ratificado o un mediador con aval vigente, del lugar o de uno de adentro; nunca del de arriba |
| D-O3-4 | Cerrar como resuelto sin 3 confirmaciones | Se puede, con la justificación de otra evidencia; nunca mientras el reporte esté observado |
| D-O3-5 | Cambiar la respuesta propia | No en esta versión |
| D-O3-6 | Cuándo aparece «¿Pasaste por ahí?» | Con el reporte resuelto, o en evaluación o en gestión sin cambios hace 30 días |
| D-O3-7 | Fotos para «se arregló» | Partir el WP-3.4: el 3.4a sin fotos y el 3.4b con almacenamiento nuevo, decidido aparte |

## 7. Si se ratifica por partes

- **Solo la tanda 1:** son correcciones de lo que ya existe; no suman pantallas. Es lo que `INVENTARIO_PANTALLAS_PRE_OLA3.md` P-0 ya recomendaba.
- **Tandas 1 y 2:** deja lista la carcasa (router, carga diferida, selector, mapa). Las pantallas nuevas quedan para después.
- **Tanda 3:** cada paquete es independiente salvo lo que dice la columna «Va después de»; se puede ratificar uno por uno.
- **Sin D-DST-4:** el WP-2.9 usa el selector actual para elegir la zona y la ficha del selector pasa al WP-3.2.
- **Con D-DST-3 en «retener»:** WP-2.3a, WP-2.5, WP-2.9 y WP-2.15 se arman y se auditan, y esperan. Como el WP-2.16 y el WP-2.9 se apoyan en el WP-2.3a, y el WP-2.5 en el WP-2.16, quedan encadenados y esperan con él; los que no dependen de ellos (WP-2.10 a WP-2.13) siguen.

## 8. Texto para `docs/DECISIONES.md`

Al final de la celda «Estado» de la fila del ADR-094, con el mismo patrón que el «Adelanto DH 19-dic-2026» y la «Regla DH 19-dic-2026» que ya están ahí. `docs/DECISIONES.md` es ruta de CODEOWNERS: el PR lleva `r9-ratificado`.

> Destrabe DH 19-dic-2026 (precisión a la D-AR-6 y a la D-AR-7): las pantallas pospuestas hasta el go/no-go del 31-ene-2027 (WP-0.6, WP-2.1, WP-2.2, WP-2.3a, WP-2.5, WP-2.9 a WP-2.13, WP-2.15, el selector de lugar y las migas, y las de la Ola 3 cuando se cierren sus dependencias) pasan a poder montarse desde ahora, un paquete por PR, cada una con su ficha de pantalla y sus capturas a 390 px. No se levantan las dependencias técnicas ni las decisiones abiertas de cada paquete, el lote alfa del núcleo, el WP-1.10, el tope de peso ni el veredicto de la DH por PR. La regla «Diseñar no abre la ventana» sigue valiendo: lo que abre la ventana es este mandato.

**Documentos del repo que quedan viejos si se ratifica** (un PR de documentos, después del #1072, que deja en `main` el plan y la especificación de la Ola 3): `PLAN_OLAS_REDISENO_VIBE.md` (§0 y el WP-0.6, que dice «después del go/no-go»); los renglones «Regla de ventana» y «Ventana» de `ESPECIFICACION_OLA2_CARCASA_MAPA.md`, `ESPECIFICACION_OLA3_EXPEDIENTE.md`, `INVENTARIO_PANTALLAS_PRE_OLA3.md` (§1.4) y `MAPA_RUTAS_PANTALLAS_OBJETIVO.md`. Además entran a `docs/rediseno/` las dos fichas de este destrabe. No toqué `PLAN_OLAS_REDISENO_VIBE.md` en el Project: lo refleja el #1072 con su sha256 declarado, y las copias del Project se actualizan después del merge.

## 9. Texto para pegarle a Vibe

```
Trabajás SOLO sobre los paquetes de la tabla de docs/rediseno/FICHA_RATIFICACION_DESTRABE_PANTALLAS.md §3, en el orden de esa tabla, un paquete por PR. El diseño de cada pantalla es su ficha en docs/rediseno/FICHAS_PANTALLAS_OLA2_DESTRABADAS.md. Siguen valiendo las reglas del texto de arranque del plan (§0).

Alcance, lista cerrada: WP-0.6 (·1 a ·7), WP-2.1, WP-2.2, WP-2.3a, WP-2.16 (solo si la DH lo ratificó), WP-2.5, WP-2.10, WP-2.11, WP-2.12, WP-2.13, WP-2.9 y WP-2.15. Nada más. Si algo que necesitás queda afuera de la lista, abrí un issue y seguí con lo tuyo.

Reglas:
1. Implementás la ficha. Los textos entre « » van literales. Lo que la ficha no dice, no lo inventes ni lo agregues.
2. Sobre App.tsx va un PR por vez hasta que se fusione el WP-2.1. No abras el PR siguiente de pantalla antes de que el anterior esté ratificado o descartado, y no tengas más de dos PR de pantalla abiertos.
3. Cada PR adjunta capturas a 390 px de cada estado de la ficha y declara agente, paquete, mandato, EV y las pruebas existentes que afirmaban un texto cambiado.
4. Peso: informá el chunk de entrada y el CSS (gzip -9) contra los topes del WP-2.6. Toda pantalla nueva va en chunk diferido, y ninguna antes del WP-2.2.
5. El recorrido OP-R3 y las tareas 1 y 2 de la alfa salen iguales: mismos pasos, mismo orden y mismos nombres de acceso. Si un cambio los toca, el PR lo dice en su primera línea.
6. Ningún acceso actual se quita sin dejar el equivalente en su lugar. Cuando una pantalla nueva reemplaza una sección del panel técnico, la reemplaza en el mismo PR, el nombre del acceso en Más se conserva y lleva a la pantalla nueva, y lo que la pantalla no cubre queda donde está.
7. No cambia servidor, contratos, openapi ni migraciones.
8. No entran: lote alfa del núcleo, WP-1.10, WP-2.3b, WP-2.7, WP-2.14 ni la Ola 3. Esperan sus dependencias.
9. El PR espera mi veredicto con el resultado a la vista. Vos no fusionás ni ponés r9-ratificado.
```

## 10. Qué leí y qué no

**Leí** (en `main @ 7b7b032`): `lib/navegacionIA.ts`, `lib/masIndice.ts`, `ArtefactosRoot`, `MiCuenta`, `MisReportesVecino`, `CrearCuentaVecino`, `ReportarDestino`, `TerritoriosMap`, `FederatedCompareView` y los dominios de `data/federatedModel.ts`, `TerritorialNavStrip`, `SyntheticModeWarningBanner`, `lib/dataSource.ts`, `A3GestorAdmin`, `A4AuditorDatosAbiertos`, `lib/artefactoA3.ts`, `lib/artefactoA4.ts` (incluida la matriz de sellos) y `routes/evidencias.ts`; la openapi 7.104.0 (rutas, parámetros y formas de respuesta); y los documentos del Project que cita cada ficha.

**Contrasté por búsqueda de texto, sin leer el archivo entero:** `routes/fuentes.ts` (rutas y comentarios de las ingestas), `routes/me.ts`, `routes/auth.ts`, `routes/reportes.ts` y `routes/comercios.ts` (que cada ruta citada exista y con qué rol), y `lib/estadosHonestos.ts` y `lib/estadosReporteVecino.ts` (sus exportaciones; el estado de los componentes lo tomé de `INVENTARIO_PANTALLAS_PRE_OLA3.md` §4.2). También que la lista pública de comercios solo trae los publicados: lo dicen los comentarios de `lib/artefactoA2.ts` y `lib/artefactoA3.ts`.

**No verifiqué:**
- no corrí la aplicación ni tomé capturas: las maquetas son bocetos y los textos son propuestas, sin probar con personas;
- no llamé a la API real: las formas de los datos salen de la openapi y del código del cliente;
- no sé qué valores toman `tipo` y `estado` en las fuentes, ni cuántas fuentes y controles hay; por eso las fichas los ponen en el detalle o paginan;
- no verifiqué las condiciones de atribución del mapa de fondo;
- no leí a fondo `AparienciaPanel` ni `IngresarCuenta`;
- no leí las pruebas que afirman los textos que las fichas cambian: Vibe las nombra en cada PR;
- el filtro `nodo` de `GET /api/sellos` y la cantidad de filas de la matriz (132) son lo que dice el código en `main @ 7b7b032`.

---

## Nota de aterrizaje (agent-vibe, 20-dic-2026)

Esta ficha entra al repo byte a byte como fue entregada; esta nota es el único agregado y va al final. Para recomputar el sha256 de la ficha entregada, cortar desde la línea `---` que precede a este título.

- sha256 de la ficha entregada (sin esta nota): `901828677566ecb733c6dde4f8e0585288802b33bdf94721425469660207f08c` (17.774 bytes).
- La ficha declara base `main @ 7b7b032` con #1072 a #1075 en borrador y el piloto #1073 en la ruta crítica de la Ola 3 (§4). A la fecha de aterrizar ya entró todo: main @ `140c5596`, con #1072 a #1075 fusionados (el piloto WP-1.2 en main, sonda de transacción de la DH OK) y los PRs de AI Studio #1077 y #1079 a #1083 fusionados. La ruta crítica de la Ola 3 quedó en WP-1.5 → WP-1.6 → WP-1.7 (y el WP-2.3b tras el WP-1.6).
- La DH ratificó D-DST-1 a D-DST-5 el 20-dic-2026 (D-DST-6 sigue pendiente); el WP-2.16 queda creado (D-DST-4) y los cuatro que tocan las tareas de la alfa se fusionan al pasar revisión (D-DST-3).
- Si entra el #1078 (renombrar el ítem «Valle de Iglesia» del catálogo a «Iglesia»), las menciones de «Valle de Iglesia» de las fichas de pantalla (§8.3 y §11 de `FICHAS_PANTALLAS_OLA2_DESTRABADAS.md`) pasan a leerse «Iglesia»: la regla de textos literales no revierte ese renombrado.
