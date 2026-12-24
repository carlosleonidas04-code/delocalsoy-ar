# Especificación de pantallas: planificación territorial, vertical 2 (veredas) — solo diseño

Estado: diseño, 18-dic-2026. PROPUESTO: nada de esto está en main. Canvas Design «DELocalSoy.AR — Planificación territorial: paradas y veredas», segunda sección (8 tableros V1 a V8, 390 px, datos de ejemplo). Base: ADR-089, D-PL-33 a 41 (ratificadas el 18-dic; D-PL-33 provisional hasta validar en terreno). No toca App.tsx, servidor, contratos, openapi ni migraciones. Implementación posterior a la ronda alfa y al go/no-go (31-ene-2027). Conformidad técnica R12 pendiente de agent-vibe.

**Actualización, 23-dic-2026:** la DH aprobó las pantallas, que ahora son 12. Los textos exactos y el comportamiento están en `FICHAS_PANTALLAS_VEREDAS.md`; donde difieren, vale la ficha. Este documento conserva las decisiones de origen y las rutas a pedir.

Complementa a `ESPECIFICACION_PANTALLAS_PLANIFICACION_PARADAS.md`. Reglas transversales idénticas (sin puntaje ni ranking, mínimo de 5, umbral de 3, «sin dato», «propuesta, no compromiso», IA como borrador, sin vigilancia, sin datos personales, lente de accesibilidad de ocho grupos).

## 1. Qué se reutiliza de paradas, sin rediseñar
Estados de la ficha (tablero 2), armar propuesta (6), comparar propuestas (8), seguimiento (9), verificar en el lugar (10), borrador asistido por IA (11) y revisión y elevación (12). Solo cambian la unidad (tramo en lugar de parada), las cinco dimensiones y los textos. Para la implementación conviene un componente de «ficha de lugar con dimensiones» parametrizado por vertical, no una pantalla por vertical.

## 2. Tableros nuevos
| # | Tablero | Qué muestra | Decisión de origen | Endpoint (a confirmar) |
|---|---|---|---|---|
| V1 | Ficha del tramo de vereda | Identificación por calle, límites y lado (sin números de casa), cinco dimensiones: solado, continuidad y ancho libre, esquinas y rampas, iluminación peatonal, acequia y desagüe; cobertura «N de M tramos del recorrido» | D-PL-33, 34, 36 | Entidad tramo de vereda y lectura derivada: a pedir |
| V2 | Recorrido y cobertura | Tramos en el orden del recorrido, no por necesidad; «sin relevar» ≠ «sin problemas» | D-PL-36 | Recorridos: a pedir |
| V3 | Reportar en un tramo | Categoría «Vereda», observaciones por dimensión, ancho libre opcional con «cómo lo mediste», aviso de contar el tramo y no a las personas, error sin eco | D-PL-33, 34, 35 | Categoría «Vereda» con campos por dimensión: no existe hoy (supuesto) |
| V4 | Elegir tramo en una esquina | Una esquina toca hasta cuatro tramos; marcás los que corresponden o «ninguno» | D-PL-33 (provisional) | Vínculo reporte–tramo con persona y fecha: a pedir |
| V5 | Ficha: rampa o vado en esquina | Ficha modelo en borrador con norma pendiente, efecto sobre el acceso por grupo, «una rampa mal conectada puede ser peor que ninguna» | D-PL-38, 59, 60 | Catálogo con estado de verificación de norma |
| V6 | Armar propuesta sobre tramos | Una cuadra y sus dos esquinas; evidencia por tramo sin contar dos veces a un vecino; «se publica, no se eleva» | D-PL-39, 40 | Vínculo propuesta–varios tramos: a pedir |
| V7 | Propuesta con norma pendiente | Aviso de borrador y norma pendiente, respaldo, marca «paso por este tramo» sin ubicación ni horarios, efecto por grupo | D-PL-40, 41 | Marca de uso sin ubicación: a pedir |
| V8 | Reporte que apunta a personas | Rechazo sin eco del texto, quién se encarga «a confirmar», aviso de que esto no es un canal de emergencias | D-PL-35 | Filtro de datos personales extendido: a pedir |

## 3. Supuestos y huecos
1. La quinta dimensión, «acequia y desagüe», es una hipótesis local aún sin validar con el nodo: el tablero V1 lo dice en la pantalla y puede retirarse por nodo.
2. Norma de accesibilidad, medidas mínimas y responsabilidad del mantenimiento de la vereda: **no verificadas**. Ningún tablero cita una medida ni asigna responsable; todos dicen «a confirmar». La averiguación de la normativa municipal es de la DH.
3. El máximo de tramos por propuesta se fija tras el primer relevamiento; V6 dice «una cuadra y sus dos esquinas» y no promete otro tope.
4. El bloqueo de elevación mientras la norma esté pendiente (D-PL-40) requiere estado de verificación por ficha y una regla de servidor. Quien puede asumir por escrito elevar sin confirmación depende del mandato, que sigue abierto (S1/S2).
5. Una esquina cae entre varios tramos: la geometría de línea y la asignación a un tramo son del servidor. El esquema de V4 es ilustrativo.
6. «A revisar» para baja visión en V5 y V7 es una hipótesis marcada como tal; no es una conclusión técnica.

## 4. Riesgos de uso a probar con personas
- Que «Esquinas y rampas» sin dato se lea como «no hay rampa».
- Que el aviso de rechazo (V8) se sienta como un reproche: probar tono y la salida «Volver a escribirlo».
- Que «Respaldo en construcción» en un tramo con pocos vecinos desanime: mismo riesgo que paradas.
- Medir en celular real los chips largos («Pendiente de revisión técnica», «Apunta a una vivienda o persona»).

## 5. Fuera de este lote
Sombra y arbolado (ficha del árbol D-PL-51 a 53, aún sin ratificar), iluminación, energía, ruido, carteles/cables/señales, y las verticales de ADR-090 y 091. Seguimiento y verificación de veredas reutilizan los tableros de paradas.

## 6. Protocolo
Claude diseña y audita. Implementa agent-vibe en rama agent-vibe/*; label r9-ratificado, merge y registro EV por mandato de la DH. Una pantalla por PR. Claude no empuja al repo hasta probar la escritura nativa.
