# Pedido a la cola de servidor: planificación territorial (ADR-089, 090 y 091)

Fecha: 18-dic-2026. Destinatario: agent-vibe (se reactiva el domingo 20-dic a las 20:00). Estado: PEDIDO, no contrato. Claude no implementa. Todo lo que sigue es «propuesto». Formato: el de `PEDIDO_COLA_SERVIDOR_PANTALLAS.md`.

**Contrastado en lectura con el repo** (rama principal, commit `bb885ef`, 16-dic-2026): `schema.prisma`, `contracts/src/index.ts`, `kanon.ts`, los seeds y `DECISIONES.md`. Detalle en `INVENTARIO_SUPUESTOS_PLANIFICACION.md`. Cada ítem trae una línea «En el repo». No ejecuté nada ni leí las rutas de la API, así que Vibe sigue contrastando antes de implementar.

Regla de lectura: cada ítem dice qué se vio en el diseño, la consecuencia si falta, qué se pide y qué desbloquea. Nada se implementa antes del go/no-go (31-ene-2027), la ronda alfa OP-R3 y la conformidad R12.

## Ítems
### P1. Unidades de análisis y escalera territorial
- Qué se vio: las pantallas leen departamento, distrito, localidad, barrio o paraje, cuadra o tramo (D-PI-3), y tres formas de unidad: área, línea, punto o polígono (D-PI-4).
- Consecuencia: sin la relación en el schema, el escalón agregado no se puede mostrar.
- Pedido: confirmar la relación existente y, si falta, entidades línea y polígono vinculables a varias unidades.
- En el repo: `subnodos` ya tiene tipos district, paraje, subparaje, locality y barrio, con jerarquía por `parent_key`. Falta el escalón «departamento» como tipo (los 19 existen como nodos) y no hay «cuadra» ni «tramo». `features`, `reportes` y `territorios` son solo puntuales (`geometry(Point,4326)`): línea y polígono no existen.
- Desbloquea: Q1, Q2, Q3, Q4, Q11.

### P2. Entidades de la vertical de paradas y veredas
- Se vio: entidad parada; vínculo reporte–parada con persona y fecha; entidad tramo de vereda con geometría de línea; vínculo reporte–tramo.
- Consecuencia: sin entidad no hay diagnóstico por unidad.
- Pedido: entidades y vínculos, con confirmación humana (D-PL-4 y D-PL-33 son provisionales).
- En el repo: existe la capa `parada_transporte` (Iglesia), que nace vacía porque no hay padrón verificado (coincide con D-PL-2 abierta). No hay entidad de parada con vínculo a reportes ni de tramo de vereda. El servidor ya sugiere duplicados a 100 m sin fusionar (ADR-039): sirve de modelo para sugerir el vínculo a 30 m.
- Desbloquea: paradas, veredas y todo lo que se apoya en tramos.

### P3. Categorías de reporte nuevas
- Se vio: Parada de colectivo, Vereda, Árbol, Ruido, Carteles/cables/señales, Residuos, Agua acumulada, observaciones de sombra, agua y asiento.
- Pedido: confirmar cuáles existen hoy y cuáles hay que crear; no se inventa ninguna.
- En el repo: las categorías viven por nodo y por `code`. Ya hay `insufficient_lighting`, `accessibility` (veredas, rampas y cruces), `waste_dumping`, `sewer_drainage`, `missing_shade_trees` y `active_mobility_risk`. No encontré categorías de parada de colectivo, ruido ni carteles, cables y señales. Los reportes tienen `dominio` (9 valores), `riesgo_inmediato` y `precision`, que sirven para derivar emergencias. Conviene colgar los temas de esos dominios y no crear una taxonomía paralela.
- Desbloquea: todos los reportes.

### P4. Catálogo de intervenciones con versiones
- Se vio: estado de verificación de norma, campo «efecto sobre el acceso» por grupo, campos de energía.
- Pedido: entidad catálogo con versiones, campo de norma pendiente (bloquea elevar) y de fuente de agua sin confirmar (bloquea elevar).
- Desbloquea: Q5 y las fichas de intervención.

### P5. Propuestas, paquetes y seguimiento
- Se vio: propuesta con estados e historial; paquete integral con 5 etapas «a revisar», conflictos señalados, elevación por partes y sublínea por pedido; hitos inmutables con rol, fecha, fuente y comprobante.
- Pedido: entidades propuesta y paquete, hitos de solo agregado (una corrección es un hito nuevo), bloqueo de elevación heredado por componente.
- En el repo: existe `pedidos` (bloque A–E, destinatario, fecha real, plazo, estado presentado / respondido en plazo / respondido tardío, `evidencia_cluster_keys`). Hoy modela la nota a DPV. Hay que decidir si se generaliza o si el seguimiento por pedido es otra entidad. **Esto corrige mi supuesto S-3** («no existe pedido a organismo»).
- Desbloquea: Q5, Q6.

### P6. Adhesiones y marcas de uso
- Se vio: adhesión una por persona, marca «uso esta parada / paso por este tramo / uso este espacio» sin ubicación.
- Pedido: entidad de adhesión y de marca, sin guardar recorridos ni ubicación.
- Desbloquea: Q4, respaldo vecinal.

### P7. Agregación en servidor con mínimo de 5
- Se vio: toda agregación dice «pocos vecinos» por debajo de 5 vecinos distintos (ADR-069); el respaldo vecinal usa 3 (D-PL-14).
- Pedido: la agregación y el umbral se calculan en servidor y el cliente solo muestra la etiqueta.
- En el repo: ya está resuelto para otros módulos. `apps/api/src/lib/kanon.ts` tiene `K_ANON_MINIMO = 5`, devuelve `null` e `insuficiente_datos` por debajo de 5 y nunca 0, y audita anti-reidentificación. Pedido reducido: **reutilizar ese gate**, y fijar aparte el umbral de 3 de D-PL-14 para el respaldo vecinal.
- Desbloquea: Q1 a Q11.

### P8. Verificación en el lugar
- Se vio: 3 confirmaciones más revisión, verificaciones repetidas de árbol.
- Pedido: entidad de confirmación, con un voto por persona.
- Desbloquea: Q6 y seguimiento.

### P9. Activos árbol y luminaria
- Se vio: observaciones fechadas y fotos filtradas, con alta por observación o por hito «plantado».
- Pedido: activos públicos puntuales con historial de observaciones.
- Desbloquea: sombra, iluminación.

### P10. Registro de lo producido por IA
- Se vio: borrador rotulado «asistido por IA, sin revisar».
- Pedido: registrar qué produjo la IA y quién lo aceptó; sin marca, no se publica.

### P11. Filtros de privacidad extendidos
- Se vio: rechazo de nombres de comercios y viviendas, audio y video con personas, reportes sobre murales o grafitis, reportes sobre personas o grupos en espacios públicos, fotos con personas, patentes o fachadas identificables.
- Pedido: ampliar el filtro de datos personales a esas categorías y definir el mensaje de rechazo.
- Desbloquea: Q4, Q10, Q11 y las verticales de ruido y carteles.

### P12. Roles y mandato
- Se vio: roles S1 y S2. La DH decidió el 24-dic-2026 que presenta y registra quien armó la propuesta, después de la revisión (ver `PEDIDO_DECISIONES_DH_PLANIFICACION.md`, A1).
- Pedido: la ruta de G4 acepta solo a quien armó la propuesta y solo si otra persona la verificó (P13). A cualquier otra cuenta le responde 403, sin repetir el motivo.

### P13. Datos oficiales de organismos
- Se vio: puntos de encuentro sísmicos, ciclovías oficiales, recolección y reciclaje, datos de energía, contexto de calor, PEC.
- Pedido: estructura para un dato citado, con organismo, fecha y marca «dato del organismo». Una persona revisora lo carga; la plataforma no lo infiere.
- En el repo: la tabla `fuentes` y `fuentes_autorizadas` ya existen, y ADR-036 prohíbe publicar como oficial evacuación, refugios o puntos de encuentro sin confirmación vigente de la autoridad. Hay que ver si `fuentes` alcanza o hay que extenderla.
- Desbloquea: Q8, Q9, Q10, Q11.

### P14. Suspensión de resúmenes tras un sismo
- Se vio: durante un evento se suspenden los resúmenes públicos de la zona hasta que una persona responsable los reabra.
- Pedido: interruptor por zona y registro de quién lo acciona y cuándo.
- Desbloquea: Q9.

## Cosas que ya existen y conviene reutilizar
- **Corredores**: `corredores`, `corredor_hitos` y `corredor_segmentos` (tramos hito-a-hito o subnodo-a-subnodo, con modos, observaciones y fuente obligatoria por tramo, ADR-035). El corredor interurbano (Q3) debería apoyarse ahí, no crear otra entidad.
- **Convergencia**: `reportes.cluster_key` agrupa por mismo dominio y categoría, ~500 m y 90 días. La convergencia de D-PI-26 es otra cosa (distintos temas en el mismo lugar), pero comparte el cálculo espacial.
- **Colores de estado**: `--state-*` existe en `styles.css`; las pantallas deben usarlos en vez de mis colores provisorios.
- **Numeración**: en `DECISIONES.md` el último ADR es el 085 y el registro ratificado llega al 087; los ADR-088 a 091 propuestos son consecutivos. El formato de filas de `DECISIONES.md` es otro que el de mi tabla de cierre: hay que adaptarlo.

## Resumen
| Ítem | Tema | Desbloquea | Depende de |
|---|---|---|---|
| P1 | Escalera y formas de unidad | Q1–Q4, Q11 | R12 |
| P2 | Parada y tramo | paradas, veredas | D-PL-2, 4, 33 |
| P3 | Categorías de reporte | todos los reportes | schema |
| P4 | Catálogo de intervenciones | fichas, Q5 | revisor técnico |
| P5 | Propuesta, paquete y seguimiento | Q5, Q6 | P2, P4 |
| P6 | Adhesión y marca de uso | Q4 | P2 |
| P7 | Agregación en servidor | todos | ADR-069 |
| P8 | Verificación en el lugar | Q6 | P5 |
| P9 | Activos árbol y luminaria | sombra, luz | P3 |
| P10 | Registro de IA | borradores | P5 |
| P11 | Filtros de privacidad | Q4, Q10, Q11 | P3 |
| P12 | Roles y mandato | elevación | P5 |
| P13 | Datos oficiales | Q8–Q11 | organismos |
| P14 | Suspensión tras sismo | Q9 | P13 |

## Orden sugerido
P7 y P1 primero (condicionan el resto), luego P2 y P3, después P4 a P6, P11 y P13; P12 espera a la DH.

## Qué no sé
No leí las rutas de la API, los tests ni el filtro de imágenes, ni probé nada en ejecución. Las líneas «En el repo» salen de leer el schema, los contratos, los seeds y los docs de ese commit, y pueden haber cambiado en ramas que no vi.
