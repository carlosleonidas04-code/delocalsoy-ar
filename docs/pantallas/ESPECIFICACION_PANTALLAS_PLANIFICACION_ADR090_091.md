# Especificación de pantallas: ADR-090 y ADR-091 (capa 2, paquete integral y problemáticas nuevas)

Fecha: 18-dic-2026. Estado: PROPUESTO, solo diseño. Cero rutas, contratos, migraciones ni cambios en App.tsx u openapi. Nada se presenta como función existente.
Canvas: «DELocalSoy.AR — Planificación territorial: pantallas por vertical», sección 6 (tableros Q1 a Q11). https://claude.ai/artifact/LGUZXKa1S8hfKgp52vNJQX

**Actualización, 23-dic-2026:** la DH aprobó las pantallas, que ahora son 22 (Q1 a Q22). Los textos exactos y el comportamiento están en `FICHAS_PANTALLAS_LUGAR_Y_OTROS_TEMAS.md`; donde difieren, vale la ficha. Este documento conserva las decisiones de origen y las rutas a pedir.

## Tableros
| Tablero | Qué muestra | Decisiones de origen | Endpoint |
|---|---|---|---|
| Q1 Localidad: cobertura y brechas | Escalón agregado sin estado propio; cobertura por tema; barrios en orden alfabético; «sin dato» distinto de cero; paraje con «pocos vecinos» | D-PI-3, 8, 14 | A confirmar |
| Q2 Cuadra con convergencia | Composición de la cuadra; sugerencia de paquete cuando 3 o más temas tienen problema reportado; sin índice | D-PI-1, 26 | A confirmar |
| Q3 Corredor interurbano | Tramos entre referencias; cuatro estados de continuidad por elemento; aviso de «no indica que sea seguro»; responsables «a confirmar» | D-PI-5, 9, 11, 13, 14 | A confirmar |
| Q4 Plaza con sectores | Sectores (juegos, estar y sombra, deporte, accesos y bordes); «no hay, según lo relevado»; «uso este espacio» sin ubicación; sin puntaje | D-PI-6, 7, 12; D-PN-8 a 11 | A confirmar |
| Q5 Paquete integral | Orden de obra en 5 etapas «a revisar»; conflictos señalados y no resueltos; bloqueos heredados; elevación por partes | D-PI-23 a 25, 9; D-PL-40, 48; D-PN-12 | A confirmar |
| Q6 Seguimiento del paquete | Sublínea por pedido; hechos con fecha; silencio de 30 días; estado «mejorada» solo con verificación en el lugar | D-PI-25; D-PL-21 a 25 | A confirmar |
| Q7 Agua acumulada | Origen visible o «no sé»; desvío de emergencias y de pérdidas de red; sin culpar a frentistas | D-PI-15, 16 | A confirmar |
| Q8 Refugio del calor | Sombra, agua y asiento por tramo; sin temperaturas ni alertas; contexto solo citado | D-PI-17, 18 | A confirmar |
| Q9 Punto de encuentro oficial | Solo con fuente oficial; observación del espacio público alrededor; sin «zona segura»; aviso durante un sismo | D-PI-19 a 22 | A confirmar |
| Q10 Residuos | Cuatro dimensiones; sin señalar a nadie; derivaciones; ideas a evaluar | D-PN-1 a 4 | A confirmar |
| Q11 Red ciclable | Tramos continuos, cortados y ausentes; conexión a lugares públicos de referencia; sin rutas recomendadas | D-PN-5 a 7 | A confirmar |

## Cómo se implementaría (recomendación)
Un componente «ficha de lugar con dimensiones» parametrizado por unidad y tema, y un componente «reporte» parametrizado por categoría, en vez de una pantalla por vertical. Los tableros son variantes del mismo esqueleto.

## Supuestos
1. La escalera territorial de D-PI-3 existe en el schema con esa relación; agent-vibe la contrasta.
2. Existen o se pueden crear entidades línea y polígono vinculadas a varias unidades.
3. La agregación con mínimo de 5 se calcula en servidor, no en el cliente.
4. Los números de los ejemplos (reportes, fechas, tramos) son inventados para ilustrar y no son datos reales.
5. Colores de estado provisorios: naranja #F0A060 y verde #7FCB8F; deben reemplazarse por los `--state-*` reales.

## Riesgos de uso
- Q2: la sugerencia de paquete puede leerse como prioridad. Por eso el texto dice que no es prioridad ni puntaje y no compara lugares.
- Q3 y Q11: «continuo» puede leerse como «seguro». Cada tablero lo desmiente de forma explícita.
- Q9: nunca debe leerse como canal de emergencia ni como «zona segura».
- Q4: «a quién sirve» depende de la marca «uso este espacio»; con pocos usuarios se muestra «pocos vecinos» y no una cifra.
- Q1: con casi todo agregado oculto en parajes, la pantalla puede parecer vacía; se muestra el inventario, que no es dato de personas.

## Fuera de alcance
Implementación, rutas, copia final de textos legales, cargas de fuentes oficiales y cualquier lectura del estado del repo.

## Qué NO se verificó
No rendericé ni capturé el canvas; los chequeos fueron de lectura del fuente. Nada se contrastó contra el repo. Los canales de emergencia, organismos y normativa están «a confirmar».
