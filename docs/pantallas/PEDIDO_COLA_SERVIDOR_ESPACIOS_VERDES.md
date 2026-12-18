# Pedido a agent-vibe: cola de servidor para espacios verdes, plazas y parques

| | |
|---|---|
| Fecha | 18-dic-2026 |
| Estado | PROPUESTO, a pedir si la DH ratifica ADR-092. No diseña rutas, contratos ni migraciones |
| Base | `main @ bb885ef`, leído en solo lectura |
| Reúne | ADR-092 §5 (8 pedidos), §4 bis (5 pedidos de la I-2) y lo nuevo de §4 ter, más lo que necesita ADR-093 |
| Se cruza con | `PEDIDO_COLA_SERVIDOR_PLANIFICACION.md`: lo que ya figura allá no se renumera ni se duplica |

## 1. Pedidos

| # | Pedido | En el repo (`bb885ef`) | Desbloquea | Origen |
|---|---|---|---|---|
| V1 | **Entidad espacio verde** (punto o polígono): nombre, identificador estable, tipo (`cat-espacio-civico`), vínculo a varias unidades territoriales, fuente y fecha | No hay: `features` y `activos` son puntuales; `corredor_hitos` admite «plaza» y «parque» como hitos puntuales | E1, E10 | ADR-092 §5-1; D-EV-2 |
| V2 | **Sectores y componentes** con estado observado y fecha. Baño, espacio deportivo y señalización con los estados de D-PI-12; para el baño, «abierto ahora» con fecha y momento | No hay | E1, E7, E8 | §5-2; §4 bis, 3 |
| V3 | Dónde guarda el reporte vecinal **espacio, sector, componente y estado**. Precedente: una clave opcional en el alta, sin tocar el reporte legacy | No hay campo (S-EV-1). `relevamiento` es del practicante acreditado | E2, E4 | §5-3 |
| V4 | **Agrupamiento** por espacio, sector y componente para derivar el problema | `cluster_key`: dominio y categoría, 500 m, 90 días | E4 | §5-4 |
| V5 | **Categorías de reporte nuevas:** riego, bebedero, baño, seguridad percibida con motivos cerrados, y ruido para espacios verdes (sin «voces», cuatro momentos, una experiencia declarada nueva, filtro del texto «otra») | `espacio_publico` tiene 7 categorías; la API rechaza con 400 una categoría ajena al dominio; `categorias` es una fila por nodo y código | E2, E7, E8 | §5-5; §4 bis, 2 |
| V6 | **Fotos:** una carga (hoy no encontré ninguna en la API) y el filtro de personas, patentes, fachadas e interior de baños | Sin resultados al buscar carga de archivos o fotos (S-EV-20) | E2 | §5-6 |
| V7 | **Rechazo** de reportes sobre personas o grupos en espacios públicos | `detectaPII` rechaza email, CUIT/CUIL, DNI y teléfono. No busqué un rechazo de reportes sobre personas o grupos | E2, E10 | §5-7; ADR-091 §6 |
| V8 | **Catálogo:** doce fichas en borrador con los campos de D-EV-6 (incluye «efectos cruzados» y «dimensiones»); «fuente de agua» también para puesto de agua y baño, con el bloqueo de D-PL-48; etapa de obra (1 a 5) y conflictos conocidos por ficha | No verifiqué qué hay del catálogo; ADR-089 ya pidió su entidad (D-PL-6 a 9) | E5, E6 | §5-8; §4 bis, 4 y 5 |
| V9 | **Luminaria** como activo con ubicación en un sector, además de tramo y parada | No verifiqué | E7 | §4 bis, 1; ADR-089 |
| V10 | **Vínculo reporte–espacio** confirmado por una persona (quién y cuándo) y cola de reportes «sin vincular» | No hay | E2, E10 | D-EV-2 y 14 |
| V11 | **Agregados de espacios verdes con el gate de mínimo 5** y el umbral de respaldo de 3 vecinos distintos | `kanon.ts` existe y `reportes.ts` no lo usa; no encontré el umbral de 3 | E1, E4, E7, E8 | ADR-069; D-PL-14; D-EV-4 |
| V12 | **Una observación por fila de la visita**, con código de visita para emparejar sin nombres, fecha, momento, canal, rol (nunca el nombre) y versión del instrumento | No hay | E3 y el piloto | ADR-093, D-SU-4 y 5 |
| V13 | **Marca «derivado»** en un reporte con riesgo inmediato, y el canal de derivación | `riesgo_inmediato` existe (booleano, VIG-011); la marca y el canal, no | E9 | D-EV-1, regla 2 |
| V14 | **Registro de fuentes** `F-SU-n`: un archivo nuevo junto a `docs/sost/`, que no reemplaza `docs/EVIDENCIA.md`. Lo elige agent-vibe | `docs/sost/` tiene cinco archivos; `docs/EVIDENCIA.md` está aparte | Toda pantalla que cite una fuente | ADR-093, D-SU-3 |

## 2. Ya pedido antes y no se duplica

- Entidades de línea y polígono vinculadas a varias unidades (supuesto 2 de `ESPECIFICACION_PANTALLAS_PLANIFICACION_ADR090_091.md`).
- Sectores dentro de un espacio verde con componentes propios, filtro de fotos de residuos y rechazo de reportes sobre personas o grupos (ADR-091, §6).
- Activo luminaria con estado y marca de observación nocturna (ADR-089).
- Listas cerradas, filtro de nombres y rechazo de audio y video con personas para el ruido (D-PL-69 y 70).
- Entidad del catálogo de intervenciones (D-PL-6 a 9).

## 3. Lo que ya existe y conviene reutilizar

- Corroboración: `POST /api/reportes/:id/corroboracion` (un vecino distinto es un peso; el autor recibe 400).
- Gate de publicación agregada: `apps/api/src/lib/kanon.ts`.
- En `reportes`: `riesgo_inmediato`, `canal_ingreso` (web, papel, whatsapp, presencial), `observado_en` y `precision`.
- La palabra clave PLAZA de WhatsApp para `espacio_publico`.
- La tabla `pedidos`, si la DH decide que sirve para «elevar» (D-PL-23).

## 4. Orden sugerido

1. **V3, V1 y V10:** sin ellos no hay perfil ni vínculo. Con V3 y V10, E2 y E10 ya funcionan sin lista de espacios.
2. **V5, V6 y V13:** completan el reporte y la derivación.
3. **V4, V11 y V2:** permiten derivar el problema y mostrar «pocos vecinos» con su gate.
4. **V8 y V9:** catálogo y luminaria.
5. **V12 y V14:** el instrumento y el registro de fuentes, que son lo más ajeno al flujo de reportes.

## 5. Qué no sé

No estimé costos ni plazos. No verifiqué si los PR #1030 y #1031 ya cubren algo de esta lista. No leí el catálogo de intervenciones ni el activo luminaria. Nada se ejecutó ni se probó.
