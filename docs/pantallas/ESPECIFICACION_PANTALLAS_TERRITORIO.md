# Especificación de pantallas del territorio: inicio, mapa, vitrina y pedidos (diseño)

Estado: SOLO DISEÑO. Fecha original 2026-12-08 · Revisión 2026-12-10 (sesión 1 del acople Claude, docs-only). Se implementa después del go/no-go del 30/12 (OPERATIVA #724). Sin tocar App.tsx sin orden M0, sin dependencias nuevas, openapi intacta.
Prueba alfa OP-R3 (#729): P1 (Iglesia), P2 (Caucete), P3 (Capital). En el repo y en los informes las personas figuran solo así, por zona.

## Pantallas (9) y de dónde sale cada dato

| Pantalla | Endpoints | Reglas clave |
|---|---|---|
| Inicio del nodo | GET /api/nodos/:key, /api/atlas/:nodo | estados publicado / sin_fuente_ingestada / en_custodia en lenguaje llano; sin puntaje ni ranking entre nodos |
| Mapa | GET /api/activos y /api/comercios con bbox | excluir restricted; el punto es referencia pública, nunca domicilio |
| Ficha de lugar | GET /api/patrimonio/:activoId (+ /observaciones) | conservación null honesta (sin informe técnico no hay estado: se dice «sin dato»); lo sensible solo como sensible_status; POST observación con sesión |
| Vitrina: comercios | GET /api/comercios (rubro, subnodo, habilitacion, nodo) | solo aprobado+public; orden alfabético; habilitación verificada/sin dato visible; estado epistémico (verified, community_validated, pending, synthetic_demo) |
| Ficha de comercio | GET /api/comercios/:id, POST /:id/relay, POST /:id/titular | relay 10–500 caracteres; 409 si el comercio no tiene titular reclamado; sin teléfonos ni mails (v1 sin contacto) |
| Ofertas | GET /api/productos (nodo, subnodo, rubro, precio_max, vigente, q) | precio_centavos null = "sin precio cargado"; estado_vigencia sin_vigencia/programada/vigente/vencida; v1 sin pagos |
| Pedidos a Vialidad | GET /api/pedidos?nodo=iglesia | "X de 15 presentados"; sin_respuesta se deriva, no se guarda; sin puntaje |
| Seguimiento de pedido | GET /api/pedidos/:key | línea de tiempo desde sellos; evidencia "N reportes de M vecinos" |
| Más | (navegación) | agrupa lo que no cabe en los 5 pares de la barra; incluye las entradas **Sociales (Cuidados, Horas, Fortalezas)** |

## Navegación vigente (tras #950, veredicto DH 11/12)
> PROPUESTO el 1-ene-2027, vale con la firma de la DH: la barra pasa a ser Mi lugar · Mapa · Reportar · Mercado · Más; Portal y Preguntar van en «Más» (`FICHA_BARRA_INFERIOR_Y_MAS.md`).

Barra de 5 pares: **Inicio · Mapa · Preguntar · Más · Portal**, con **Reportar como ACCION_PRIMARIA de TopBarHeader** (aria-current). Portal es el 5.º par, no va dentro de Más.

## Decisiones y huecos para Vibe y la DH
1. **Pantalla «Más»**: contiene lo que no cabe en los 5 pares e incluye las entradas Sociales (Cuidados, Horas, Fortalezas). Las pantallas sociales no llevan barra propia de pestañas: se llega por Más.
2. **Medición en celular real (para OP-R3)**: con 5 pares a 390 px verificar texto ≥14 px y objetivos táctiles ≥44 px en el Android de gama media de la prueba, en especial «Preguntar», y que la acción primaria Reportar no desplace ningún par.
3. **"Marketplace" en el repo es un módulo conceptual bajo #lab (M-MV, docs/mv), no una pantalla ni una ruta**. La pantalla "Ofertas" es la lectura pública de /productos; no hay compra ni pago (MK-5 es fase 2). Su regla "canal documentado, nunca operado por la plataforma" se cita del módulo, no la confirmé en las rutas.
4. **"Pedidos" son reclamos formales a Vialidad del nodo Iglesia, no pedidos de compra.** Presentar y responder son actos de admin; el vecino solo ve el tablero. La tabla nace vacía: el diseño muestra 3 ejemplos y debe mostrar "0 de 15" el día uno.
5. **/api/activos sin filtro `estado` puede devolver propuesto, rechazado y archivado**: la pantalla de mapa debe pedir estado=aprobado. Además la fila completa del activo incluye procedencia, consentimiento y created_by_hash: la UI no debe mostrarlos.
6. **Home**: lo que hoy trae el nodo son conteos y estados; decidir con la DH qué dos o tres datos se muestran en la primera pantalla.
7. **Sin ficha propia de comercio para el comercio dueño** (reclamar titularidad, editar atributos, bandeja de relay): ver la spec «Preguntar y Mi comercio».
8. **No leídos por mí**: ProductoAltaSchema, ActivoAltaSchema, ActivoTipoSchema, esquemas de Patrimonio, montaje real de rutas y política de requireJwt.

## Criterios de aceptación
- Un extraño no ve siglas de ingeniería (ADR, R15, k≥5, M-MV): en pantalla todo va en llano («sin dato», «solo se muestran totales con al menos 5 personas»).
- Texto ≥14 px, objetivos ≥44 px, estado nunca solo por color (los chips llevan palabra; "Sin respuesta" lleva ✕).
- Ninguna pantalla muestra domicilios ni datos de personas; solo puntos públicos y agregados.
- Tokens `--state-*-fg` del lote P0.

## Secuencia propuesta (post 30/12)
1) Inicio del nodo + pantalla Más (con Sociales) 2) Vitrina de comercios y ficha 3) Mapa y ficha de lugar 4) Ofertas 5) Pedidos y seguimiento. Una slice por pantalla.

## Pendiente fuera de diseño
Oportunidades/convenios y área educativa quedaron fuera de este lote por decisión del DH. El Portal institucional tiene su propia spec; el flujo del titular de comercio, la suya («Preguntar y Mi comercio»).
