# Especificación de pantallas: Portal institucional (solo diseño)

Estado: diseño. Fecha original 2026-12-09 · Revisión 2026-12-10 (sesión 1 del acople Claude, docs-only). Base: `PortalPanel.tsx` (RFC-059 #597, OBJE-CAMPUS #531), leído en main @ 910c2e3. Frontend puro, 0 rutas nuevas. Implementación posterior al 30/12.
Vigencia: aterrizado 2026-12-11 sobre main @ `7fa2abc` (#950; veredicto DH 11/12: Portal 5.º par de la barra).

**Actualización, 23-dic-2026:** la DH aprobó las pantallas, que ahora son 12. Los textos exactos y el comportamiento están en `FICHAS_PANTALLAS_PORTAL.md`; donde difieren, vale esa ficha. Este documento conserva las decisiones de origen.

## Navegación vigente (tras #950, veredicto DH 11/12)
> PROPUESTO el 1-ene-2027, vale con la firma de la DH: Portal pasa a «Más» (D-BN-3, `FICHA_BARRA_INFERIOR_Y_MAS.md`).

**Portal es el 5.º par de la barra** (Inicio · Mapa · Preguntar · Más · Portal), con Reportar como ACCION_PRIMARIA de TopBarHeader. Portal NO va dentro de «Más». La portada del Portal es la pantalla a la que lleva ese par.

## Problema
PortalPanel hoy es una página de escritorio con 14 secciones apiladas. En celular es un scroll muy largo. El diseño la parte en una portada y 3 pantallas de detalle.

## Pantallas (canvas "territorio", fila y=2892)
| Pantalla | Reusa de PortalPanel |
|---|---|
| Portal (portada) | InicioQueEs; índice de accesos |
| Qué cubre y qué no | PORTAL_VACIOS (cubre / no cubre por módulo) |
| Avisos vigentes | ServicioInformativoPanel (fuente + caducidad; "traduce, jamás alerta") |
| Transparencia y reputación | PORTAL_TRANSPARENCIA, PORTAL_REPUTACION; sin formulario de contacto (PII) |

Las secciones de datos (Pedidos DPV, Patrimonio, Corredores, Amenaza sísmica, Producto, Infraestructura, Mediadores, PPS, Salud urbana) se enlazan desde la portada ("Pedidos, patrimonio y más") y no se rediseñaron acá. Quedan como lote futuro.

## Reglas que se respetan
R15 (el vacío se ve: lo que no hay se dice «sin dato», nunca se muestra como cero), R5/ADR-036 (sin estrellas, likes ni rankings), sin blog en v1, sin formularios de contacto, avisos con fuente y fecha de vencimiento. En pantalla todo en llano, sin siglas de ingeniería.

## Brechas
1. Los textos de los tableros son ejemplos; los reales salen de `productoTexto`.
2. "Ofrecé un producto de un activo" (ProductoAltaPanel) pertenece al flujo de "Mi comercio" más que al portal: decidir si se mueve.
3. Falta decidir el destino de las secciones de datos (¿pantallas propias o una lista "Tableros públicos"?).
4. ~~Barra de 6 destinos vs 5 + Reportar~~ **Resuelta**: Portal es el 5.º par de la barra de 5 y Reportar es la acción primaria (#950, veredicto DH 11/12). Queda solo la medición de touch targets en celular real para OP-R3 (ver spec «Preguntar y Mi comercio», brecha 1).
