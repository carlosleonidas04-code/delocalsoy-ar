# Especificación de pantallas: planificación territorial, vertical 1 (paradas de colectivo) — solo diseño

Estado: diseño, 18-dic-2026. PROPUESTO: nada de esto está en main. Canvas Design «DELocalSoy.AR — Planificación: paradas de colectivo» (12 tableros de 390 px, datos de ejemplo). Base: ADR-089 (D-PL-1 a 78), ADR-090 y ADR-091 en estado propuesto. No toca App.tsx, servidor, contratos, openapi ni migraciones. La implementación es posterior a la ronda alfa OP-R3 y al go/no-go (31-ene-2027). Conformidad técnica R12 pendiente de agent-vibe.

**Actualización, 23-dic-2026:** la DH ratificó las pantallas, que ahora son 16. Los textos exactos y el comportamiento están en `FICHAS_PANTALLAS_PARADAS.md`; donde difieren, vale esa ficha. Este documento conserva las decisiones de origen y las rutas a pedir.

## 0. Reglas que sostienen todas las pantallas
- Sin puntaje ni ranking entre lugares, ni entre propuestas ni organismos (ADR-036, D-PL-19, D-PL-26).
- «Sin dato» no es cero, y «sin problema reportado» no es «sin problema» (R15); la pantalla lo dice.
- Agregados solo con 5 vecinos distintos o más; con menos, «pocos vecinos» o «datos insuficientes» (ADR-069). El reporte individual se sigue viendo.
- Respaldo vecinal con 3 vecinos distintos (D-PL-14): la etiqueta cambia, la cifra no se muestra hasta 5.
- «Propuesta, no compromiso». Verificada no significa que se hará. Elevar es un acto aparte.
- IA solo como borrador rotulado, con revisión humana y uso opcional (D-PL-27 a 31).
- Sin datos personales, sin vigilancia, nadie es señalado. Autoría pública: «una vecina o un vecino».
- Lenguaje llano, sin siglas de ingeniería. Texto ≥14 px, objetivos ≥44 px, estado siempre con palabra además de color y glifo.
- Nada se presenta como función existente: cada tablero lleva su aviso de diseño propuesto.
- Tokens: identidad Base Consolidada (fondo #0D0B08, dorado #FFC72C, celeste #75AADB). En el canvas se usan valores equivalentes; en el código real, solo `var(--…)` de styles/tokens.css. Los colores de estado de este canvas (naranja, verde) son provisorios: reemplazar por los `--state-*` del repo.

## 1. Tableros
| # | Tablero | Qué muestra | Decisión de origen | Endpoint (a confirmar contra openapi) |
|---|---|---|---|---|
| 1 | Ficha de la parada | Estado del relevamiento, cinco dimensiones con su estado y evidencia («N reportes de M vecinos», fecha, fuente), aviso de lectura, CTA a reportar y a propuestas | D-PL-1, 3 | Lectura derivada del diagnóstico de una parada: no existe, a pedir |
| 2 | Estados de la ficha | Sin relevar, en parte, relevada, mejorada, pocos vecinos, error de carga, cobertura con escala | D-PL-1, ADR-069 | Igual que el 1 |
| 3 | Reportar en una parada | Categoría «Parada de colectivo» con campos (señal, luz, refugio, acceso), aviso anti-datos personales, ejemplo de error sin eco, nota sobre seguridad | D-PL-3, 5 | POST de reporte con categoría nueva: la categoría no existe hoy (supuesto) |
| 4 | Confirmar la parada | Paradas cercanas al punto marcado, confirmación humana, «ninguna de estas» propone alta | D-PL-4 (provisional) | Vínculo reporte–parada con persona y fecha: a pedir |
| 5 | Ficha de intervención | Campos de la ficha, «borrador, sin revisión técnica», efecto sobre el acceso en ocho grupos | D-PL-6 a 10, 59 a 62 | Catálogo con versiones: a pedir |
| 6 | Armar la propuesta | Resumen de lugar, problema, evidencia y opción; aviso de propuesta parecida; texto «por qué» de hasta 500 letras; botón de IA opcional | D-PL-11 a 15 | Entidad propuesta: a pedir |
| 7 | Propuesta publicada | Estado, evidencia, ficha usada, respaldo en construcción / con respaldo vecinal, sumarme y «uso esta parada» | D-PL-14, 16, 20 | Adhesiones con una por persona: a pedir |
| 8 | Comparar propuestas | Lectura comparativa por criterios, sin puntaje; orden por fecha y por respaldo solo a pedido, con aviso | D-PL-17, 18, 19 | Lectura de propuestas por lugar |
| 9 | Seguimiento | Línea de tiempo de hitos con fecha y comprobante, «sin registro» no es rechazo, tiempo neutro desde el último hito, sugerir reiterar tras 30 días | D-PL-21 a 26 | Hitos inmutables: a pedir; vínculo con «pedido a organismo» no existe (creencia de la DH, sin verificar) |
| 10 | Verificar en el lugar | Confirmación con foto fechada, «pocas confirmaciones», 3 personas y revisión; si hay contra, «observada» | D-PL-24 | Confirmaciones: a pedir |
| 11 | Borrador asistido por IA | Marca, nivel, fuentes, poca evidencia, aceptar/editar/descartar, qué no hace | D-PL-27 a 32 | Registro de lo producido por IA y quién lo aceptó: a pedir |
| 12 | Revisión y elevación | Filtros neutros, orden A–Z o cercanía, cobertura, «Elevar» lo hace quien armó la propuesta (DH, 24-dic-2026) | D-PL-15, 19, 21 | Roles S1/S2 sin definir |

## 2. Supuestos que deben contrastarse con el repo (los verifica agent-vibe, R12)
1. Existencia de una unidad parada (o activo de tipo parada) con punto público y procedencia. Hoy no consta.
2. Categoría de reporte «Parada de colectivo» en el catálogo del nodo. Hoy no consta.
3. Que la escalera departamento → distrito → localidad → barrio/paraje del schema coincide con lo que la DH cargó el 16-dic.
4. Que no hay figura «pedido a organismo». La DH lo cree; falta verificarlo.
5. Compatibilidad con SPEC-RAG-001 (tres niveles Dato, Interpretación y Sugerencia; tres roles).
6. Qué mapa usa TerritoriosMap para el tablero 4: el del canvas es esquemático. El mapa es capa visual y nunca registro (ADR-037).
7. Si el límite de 10 pedidos por minuto del rol ciudadano alcanza para reportar, confirmar la parada y corroborar en un mismo flujo.

## 3. Riesgos de uso a probar con personas
- «Datos insuficientes» puede leerse como «hay un problema grave pero oculto»: probar la redacción.
- «Sin registro» en el seguimiento puede leerse como rechazo: la frase aclaratoria debe ser visible sin abrir nada.
- «Respaldo en construcción» puede desanimar a quien se suma: probar si se entiende que sumarse sirve.
- Seis tableros llevan chips largos en 390 px: medir en celular real, como se hizo con la barra inferior en OP-R3.

## 4. Decisiones abiertas que condicionan las pantallas
- D-PL-2: fuente del listado de paradas. Hasta resolverse, el tablero 1 solo se alimenta con el relevamiento propio.
- D-PL-4 y D-PL-33: radio de 30 m y confirmación humana, provisionales hasta validar en terreno (afecta el tablero 4).
- Decidido por la DH el 24-dic-2026: eleva quien armó la propuesta (tablero 12) y revisa el catálogo el área técnica del municipio (tablero 5). Hasta que cada municipio designe a alguien, las fichas siguen en borrador.
- Convocatoria de personas usuarias para la revisión de accesibilidad (tablero 5).
- Plazo y alcance de la verificación nocturna, solo para la vertical de iluminación (no está en estos tableros).

## 5. Fuera de este lote
Veredas, sombra y arbolado, iluminación, energía, ruido y carteles/cables/señales (reutilizan estos tableros; cada una agrega su unidad y sus dimensiones). Corredor interurbano, plazas y parques (ADR-090 y 091). Pantalla de elevación completa, mientras no se defina el mandato.

## 6. Protocolo
Claude diseña y audita. Implementa agent-vibe en rama agent-vibe/*; el label r9-ratificado, el merge y el registro EV los aplica Vibe por mandato de la DH. Una pantalla por PR, con su issue y su EV. Claude no empuja al repo hasta probar la escritura nativa.
