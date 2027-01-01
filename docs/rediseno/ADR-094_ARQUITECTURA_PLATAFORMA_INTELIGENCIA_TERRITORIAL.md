# ADR-094 (A-1 y A-2 ratificadas; A-3 propuesta) — Arquitectura objetivo: plataforma de inteligencia territorial cívica

| | |
|---|---|
| Estado | RATIFICADO en sus iteraciones A-1 (D-AR-1 a D-AR-6) y A-2 (D-AR-7 a D-AR-11, con las precisiones de la DH registradas en §13) por la Dirección Humana el 19-dic-2026; A-3 sigue PROPUESTO |
| Fecha | 18-dic-2026 |
| Autor | Claude (diseño y auditoría). Conformidad técnica R12 de agent-vibe dada en el PR #1043 (18-dic-2026) |
| Número | ADR-094 — confirmado por agent-vibe al aterrizar (WP-0.4, 18-dic-2026): el último propuesto en el repo es el ADR-093 (`docs/planificacion/`); `DECISIONES.md` llega al ADR-091; no existe ningún ADR-094 previo |
| Base | `RADIOGRAFIA_REPO_ARQUITECTURA_18DIC.md` (`main @ 0ac7fd5`), ADR-084, 085, 087 y 088 a 093, tesis de inteligencia territorial v2, diseño del cierre del ciclo |
| Alcance de esta iteración | Solo diseño: 0 rutas, 0 contratos, 0 migraciones |
| Documentos hermanos | `MAPA_RUTAS_PANTALLAS_OBJETIVO.md` (rutas y pantallas) y `PLAN_OLAS_REDISENO_VIBE.md` (olas y paquetes de trabajo) |

## 1. Contexto

El 18-dic-2026 la DH pidió un proceso iterativo de rediseño de arquitectura para que delocalsoy-ar dé un salto de calidad hacia una plataforma de desarrollo local, gestión y planificación territorial, mercado de proximidad que destaque los valores locales, seguimiento de problemas urbanos y rurales, recursividad económica hiperlocal y desarrollo sustentable: una plataforma de inteligencia territorial.

La radiografía de `main @ 0ac7fd5` muestra una base sólida (libro de eventos, sellos, contratos, pruebas con infraestructura real, gramática de honestidad) que creció por acumulación: 52 dominios de API puestos uno al lado del otro sin núcleo compartido (P1), territorio partido entre base y bundle (P2), señales dispersas en ocho modelos (P3), carcasa web monolítica (P4), primera carga pesada (P5) y módulos completos sin pantalla ni dato (P6).

Este ADR traduce a arquitectura lo que ya está decidido en otros documentos: la plataforma instituida como de desarrollo territorial íntegro (ADR-087), la hiperlocalidad recursiva (ADR-088), la escalera territorial (ADR-090) y el ciclo de la tesis: ver, verificar, interpretar, decidir y devolver.

## 2. Decisión

**DELocalSoy.AR se organiza alrededor del lugar.** Cada unidad territorial de la escalera (departamento › distrito › localidad › barrio o paraje, y debajo cuadra o tramo) es un **expediente** que responde cinco preguntas:

| Pregunta | Plano | Contenido |
|---|---|---|
| ¿Qué hay? | Territorio | Activos, equipamiento, espacios verdes, patrimonio, servicios, corredores, fuentes |
| ¿Qué pasa? | Señal | Reportes, observaciones de relevamiento, valoraciones, testimonios, alertas; corroboración y confirmación en el lugar |
| ¿Qué se hace? | Decisión | Propuestas, paquetes integrales, pedidos a organismos, deliberación, oportunidades de desarrollo local, seguimiento |
| ¿Qué circula? | Economía de proximidad | Comercios, ofertas, ciclos de pedido, demanda ancla, reciprocidad, destrezas, cuidados |
| ¿Quién lo cuida? | Red | Referentes, mediadores, moderación, organismos responsables «a confirmar» |

Debajo hay un **núcleo** común y arriba una **capa de inteligencia** que lee todos los planos por lugar. La inteligencia nunca ranquea y siempre dice su cobertura.

Las cinco preguntas extienden las cuatro del invariante I1 del ADR-088 (qué hay, qué pasó, quién lo cuida, qué se hizo) con la economía de proximidad.

## 3. Principios de arquitectura

| ID | Principio | Qué implica en el código |
|---|---|---|
| AP-1 | **El lugar primero** | Toda entidad se ancla a una unidad territorial. Toda pantalla se abre desde un lugar o lo muestra en migas |
| AP-2 | **Un núcleo, muchos planos** | Registro con sello, idempotencia, seudónimo, anti-PII, transición con justificación, mínimo de 5 y cobertura viven una sola vez |
| AP-3 | **Escribir en el dominio, leer en el lugar** | Las escrituras siguen en sus tablas (sin migraciones masivas). Las lecturas transversales salen de proyecciones desde `events_raw`, que sigue siendo la única verdad (ADR-032) |
| AP-4 | **Activar por evidencia y mandato** | Un módulo existe en el código, pero aparece en un lugar solo cuando está activo allí. Generaliza el ADR-081 y la activación derivada del ADR-088 (I4) |
| AP-5 | **La honestidad es arquitectura** | Componentes de interfaz y funciones de servidor para vacío honesto, «N de M», dato del nivel superior rotulado, abstención, propuesta no compromiso y sensibilidad por lugar |
| AP-6 | **Liviano para el celular rural** | Primera carga con presupuesto medido en CI, carga diferida por pantalla y cola offline para señales |
| AP-7 | **Producto y laboratorio separados** | El laboratorio se construye como entrada aparte y no viaja en el bundle del producto |
| AP-8 | **Estándares abiertos hacia afuera** | Datos abiertos con metadatos IDERA (ya existe), señales en formato GeoReport v2 para organismos, mapa base oficial sin clave |
| AP-9 | **Cambiar por partes sin romper** | Cada paquete preserva el comportamiento salvo que su mandato diga lo contrario. Las 127 suites de la API y las 99 de la web son la red de seguridad |
| AP-10 | **Sin reescritura** | Se conserva el stack (Express, Prisma, PostgreSQL + PostGIS, Redis Streams, Vite + React). No se cambia de ORM, de framework ni de base (acta de reanudación, DEC-010) |

## 4. Vista general

```
            PANTALLAS (rutas tipadas, carga diferida)
     Mi lugar · Mapa · Mejorar · Mercado · Preguntar · [Reportar]
──────────────────────────────────────────────────────────────────
 INTELIGENCIA (solo lectura): expediente del lugar · convergencia ·
 indicadores con fórmula pública · asistente con cita o abstención ·
 datos abiertos · feed GeoReport v2
──────────────────────────────────────────────────────────────────
 TERRITORIO     │ SEÑAL          │ DECISIÓN        │ ECONOMÍA
 qué hay        │ qué pasa       │ qué se hace     │ qué circula
──────────────────────────────────────────────────────────────────
 RED: quién lo cuida (referentes, mediadores, moderación, organismos)
──────────────────────────────────────────────────────────────────
 NÚCLEO: unidad territorial y escalera · registro con sello ·
 procedencia · identidad y roles · capacidades por lugar ·
 compuertas (mínimo de 5, sin ranking, anti-PII, sensibilidad)
──────────────────────────────────────────────────────────────────
 events_raw (única verdad) → Redis Streams → worker → proyecciones
 (lugar, señales, KPI, índice RAG) · PostgreSQL + PostGIS
```

## 5. Las piezas

| Pieza | Qué es | Qué ya existe | Qué falta |
|---|---|---|---|
| Unidad territorial y escalera | `nodos` ∪ `subnodos` como vista; activación derivada; «N de M» | `nodos`, `subnodos` con `parent_key` y procedencia; catálogo web | Vista `unidades_territoriales` (ADR-088 S3), puntos en la base (S1a), vocabulario único de 19 nodos (S2) |
| Registro con sello | `registrar`, `transicionar`, `seudonimo`, `hashIdempotencia`, sello dentro de una transacción | `lib/anti-pii.ts`, `lib/acreditar.ts`; 30 copias locales de `sellar` | Módulo núcleo y migración por lotes |
| Procedencia | Fuentes, ingestas, vigencia | `/api/fuentes`, `/api/ingestas` (ADR-035) | Aplicarla a los puntos de los lugares (D-LR-2) |
| Identidad y roles | JWT, cuatro roles, vecino como atributo | `/api/auth`, `/api/me` (ADR-031, AR1) | Referente con aval vigente (estado `en_activacion` del ADR-088); organismo como actor no persona (reutilizar `actores_sociales`, a confirmar) |
| Capacidades por lugar | Qué módulos están activos en cada lugar y por qué mandato | Solo para el asistente (ADR-081) | Registro versionado, lectura pública y compuerta en la navegación |
| Señal territorial | Formato común de lectura para todo lo que pasa en un lugar | `cluster_key`, corroboración, duplicados por proximidad (ADR-039) | Consumidor del worker, tabla de lectura y API por lugar |
| Confirmación en el lugar | Evidencia vecinal para cerrar una señal | Diseño ratificado el 18-dic (`DISENO_CIERRE_DEL_CICLO.md`) | Tabla genérica por (tipo, id), endpoint y pantallas |
| Propuesta y paquete | ADR-089 y 090 | `pedidos` (plazos y silencio), `oportunidades` | Dominio de propuestas y respaldos, vínculo con pedidos |
| Economía de proximidad | Un solo catálogo de ofertas (ADR-085) | Comercios, productos, mercado social M2, reciprocidad M3 | 19 nodos, atributos de valor local, vitrina por lugar, vínculo con propuestas |
| Expediente del lugar | Composición de solo lectura | Atlas por nodo (ADR-084), mockup «Expediente territorial» | `GET /api/territorio/:clave` y sus pantallas |
| Indicadores | Fórmula pública y mínimo de 5 | KPI por nodo (VIG-003), índice de acogida (M9) | Por escalón, con dato del nivel superior rotulado (ADR-088 I6) |
| Asistente | Respuestas con cita o abstención | M8 y `rag_index` | Indexar los expedientes |
| Interoperabilidad | Hacia organismos e investigación | Exportaciones GeoJSON, CSV y JSON-LD con IDERA | Feed GeoReport v2 de solo lectura |
| Mapa | Base oficial sin clave | Google Maps (ADR-037) y alternativa textual | Argenmap por defecto, carga diferida, Google opcional |
| Carcasa web | Rutas tipadas y pantallas por plano | Hash con regex en `App.tsx` | Tabla de rutas, proveedores en la raíz, laboratorio aparte |

## 6. Los cinco ciclos que la arquitectura sostiene

1. **Señal.** Ver → reportar (con sugerencia de duplicado) → corroborar (suma peso, no verifica) → moderación con justificación pública → confirmación en el lugar → resuelta u observada → devolución en «mis reportes».
2. **Decisión.** Convergencia de tres o más dimensiones en un lugar → propuesta o paquete → respaldo de 3 vecinos distintos del lugar → elevación por partes (pedido a organismo con plazo y silencio a los 30 días) → seguimiento → verificación en el lugar → «mejorada» por dimensión.
3. **Economía.** Descubrir lo que se ofrece en el lugar → comprar o encargar local (ciclo de pedido) → producir local → reinvertir local. El lugar muestra su circuito corto como cobertura, nunca como ranking.
4. **Recursividad.** Un problema del lugar muestra la oferta local declarada que podría atenderlo (oficios, viveros, herrerías, cooperativas), en orden alfabético y sin recomendar a nadie. Si no hay oferta, la ausencia queda registrada como oportunidad de desarrollo local (Banco de Potencialidades, `/api/oportunidades`). Así cada problema del territorio abre una puerta a la economía del territorio.
5. **Conocimiento.** Preguntar → respuesta con cita o abstención → consulta a una persona responsable → la pregunta sin respuesta alimenta la agenda de fuentes.

## 7. El expediente del lugar a lo largo de la escalera

- **Cada escalón agrega lo de abajo** y no tiene estado propio: muestra cobertura («relevadas N de M cuadras», «M lugares con fuente») y lo que se sabe (ADR-090, D-PI-3).
- **Agregados hacia arriba, contexto hacia abajo** (ADR-088, I6): si un paraje no llega al mínimo de 5, muestra el agregado del distrito con el rótulo «dato del distrito», nunca como propio.
- **Sensibilidad por lugar** (invariante aceptado el 17-dic): cuanto más chico el lugar, más control de la comunidad sobre lo que se publica. El expediente de un paraje publica menos que el de un departamento.
- **Elementos que cruzan escalones** (un corredor interurbano, un parque) se vinculan a todas las unidades que tocan y aparecen en cada una.
- **Convergencia** (D-PI-26): el expediente dice en palabras cuándo tres o más dimensiones tienen problemas en el mismo lugar y sugiere un paquete. No es un índice ni una prioridad.

## 8. Economía de proximidad y recursividad hiperlocal

- **Valores locales como atributos declarados, no como puntajes:** origen (hecho en el lugar, en el departamento, en San Juan u otro), oficio o saber local, vínculo con patrimonio o turismo, economía social (el sello ESS ya existe). Quedan en estado «declarado» hasta que la moderación o una fuente los corrobore (R15).
- **Lecturas de circuito corto por lugar, siempre como «N de M»:** ofertas con origen local declarado, productores locales en ciclos de pedido, demanda ancla institucional cubierta con oferta del mismo departamento. Sin comparar lugares ni comercios (ADR-036).
- **Medir la circulación del dinero:** el método LM3 de la New Economics Foundation sigue el gasto en tres rondas dentro de un área definida. Solo como piloto de investigación opcional, con comercios que consientan, agregado y fuera del producto hasta que la DH lo decida.
- **Límite de rol:** la vitrina describe; no opera la venta, el cobro ni la entrega (MV-METODO-VITRINA).

## 9. Interoperabilidad y mapa

- **Feed GeoReport v2 (Open311), de solo lectura.** Es el estándar abierto con el que muchas ciudades publican los problemas que les toca resolver. Publicar las señales públicas en ese formato permite que la Municipalidad de la Capital, u otro organismo, reciba la señal sin usar la plataforma: responde al hueco «quién recibe la señal» de la tesis. No expone datos personales ni puntos protegidos (ADR-027, ADR-036).
- **Mapa base: Argenmap del IGN**, servicio de teselas oficial, sin clave. Google Maps queda como capa visual opcional (ADR-037 se mantiene). El módulo de mapa se carga solo en las pantallas que lo usan. La biblioteca (Leaflet o MapLibre) se elige con medición. Las capas propias pesadas (barrios, espacios verdes) pueden publicarse más adelante como un único archivo PMTiles en hosting estático.
- **Datos abiertos:** se mantienen las exportaciones con metadatos IDERA y se agregan por lugar.

## 10. Lo que no se hace

- No se reescribe ni se cambia de stack, ORM o base.
- No se borran módulos de backend: M0 a M9 quedan y nacen inactivos en cada lugar hasta que haya mandato.
- No se migran las tablas de escritura de señales a una tabla única: se proyecta la lectura.
- No hay ranking de lugares, comercios ni personas, ni puntaje de vecinos.
- No se suman dependencias pesadas sin medición registrada como EV.
- No se toca la alfa antes del 31-ene-2027, salvo arreglos de hallazgos. Precisión DH 19-dic-2026 (destrabe): las pantallas pospuestas se montan desde ahora contra sus fichas; las que tocan las tareas 1 y 2 (WP-2.3a, WP-2.5, WP-2.9 y WP-2.15) se fusionan al pasar revisión, con capturas antes y después y el recorrido a la vista (D-DST-3; nota del ADR-094 en `docs/DECISIONES.md`, `FICHA_RATIFICACION_DESTRABE_PANTALLAS.md` §5 y §6).

## 11. Alternativas consideradas

| Alternativa | Veredicto |
|---|---|
| Reescribir con otro framework (Next.js, NestJS) | Rechazada: costo y riesgo altos; contradice el acta de reanudación |
| Seguir sumando dominios pares | Rechazada: es la causa de P1 |
| Tabla única de señales con migración de datos | Diferida: riesgo alto; la proyección da casi todo el valor |
| Microservicios | Rechazada: un solo equipo humano y recursos bajos |
| Adoptar Decidim o FixMyStreet | No: se toman patrones (espacios con componentes que se activan; cuestionario «¿se arregló?» a las cuatro semanas) sin cambiar de plataforma |
| Grilla hexagonal H3 para agregados con privacidad | Diferida: exige instalar una extensión adicional de PostgreSQL (h3-pg); la escalera territorial ya sirve como unidad de agregación |

## 12. Consecuencias y riesgos

**A favor:** sumar un dominio cuesta poco; los arreglos transversales se hacen una vez; el lugar integra todo; la primera carga baja; la plataforma habla con organismos sin pedirles que la usen.

**En contra y cómo se mitiga:**

| Riesgo | Mitigación |
|---|---|
| El refactor del núcleo toca más de 30 archivos | Por lotes, con las pruebas existentes sin modificar como criterio de aceptación |
| Cambiar la navegación afecta lo que la alfa probó | Opción A hasta el go; la B se prueba con personas antes de adoptarla |
| Una proyección mal calculada muestra datos falsos | Invariantes en CI y el reconciliador que ya existe (AUD-08) |
| Al principio hay más decisiones para la DH | Se deciden principios una vez y los paquetes no vuelven por cada detalle |
| La economía de proximidad puede leerse como recomendación comercial | Orden alfabético, «declarado» visible, sin recomendar, límite de rol de la vitrina |

## 13. Para la DH

Ratificar por iteración, empezando por la A-1. Cada decisión dice qué ratifica; lo que deja abierto sigue abierto. Ratificadas por la DH el 19-dic-2026: la A-1 (D-AR-1 a D-AR-6) y la A-2 (D-AR-7 a D-AR-11, precisiones anotadas en cada fila). La A-3 sigue pendiente.

| ID | Iter. | Decisión | Recomendación |
|---|---|---|---|
| D-AR-1 | A-1 | Arquitectura objetivo: el lugar como expediente de cinco preguntas, sobre un núcleo, cuatro planos y la red, con capa de inteligencia sin ranking | Ratificar como rumbo; cada ola pide su mandato |
| D-AR-2 | A-1 | Congelar la superficie: ningún dominio de API nuevo fuera de este plan hasta que exista el núcleo; la planificación (ADR-089 a 092) se implementa sobre el núcleo | Ratificar |
| D-AR-3 | A-1 | Núcleo de registro compartido, con el sello dentro de una transacción en lugar del rollback a mano; migración por lotes sin cambio de comportamiento | Ratificar |
| D-AR-4 | A-1 | Señal territorial como modelo de lectura común, proyectado por el worker desde `events_raw`, sin migrar las tablas de escritura | Ratificar |
| D-AR-5 | A-1 | Capacidades por lugar: cada módulo nace inactivo en cada lugar y se activa con mandato; la navegación muestra lo activo y declara lo inactivo | Ratificar |
| D-AR-6 | A-1 | Ola 0 hasta el 31-ene: solo arreglos de hallazgos, medición de base, pruebas guardianas y documentos; sin pantallas ni contratos nuevos. Agregado al ratificar (DH 19-dic-2026): la Ola 0 también admite cargas de datos con directiva de la DH y sin contrato nuevo, como Concepción y Trinidad (#1049). Adelanto DH 19-dic-2026: la Ola 1 arranca antes del go/no-go, en el orden de `ESPECIFICACION_OLA1_NUCLEO.md`; autenticación, residencia y reportes, después del 31-ene. Destrabe DH 19-dic-2026: la ventana se levanta solo para las pantallas pospuestas; este lote alfa del núcleo sigue después del 31-ene (D-DST-1; nota del ADR-094 en `docs/DECISIONES.md` y `FICHA_RATIFICACION_DESTRABE_PANTALLAS.md`) | Ratificar |
| D-AR-7 | A-2 | Navegación: opción A (barra actual, Inicio como «Mi lugar», Más ordenado por planos) hasta el go; opción B (Mi lugar · Mapa · Mejorar · Mercado · Preguntar) a probar con personas en la ronda de densidad | A ahora; B como hipótesis. Ratificada por la DH 2026-12-19 con la precisión de que, hasta el go/no-go, la barra y las pantallas de la alfa quedan como están; «Mi lugar» y el Más por planos entran después del go; la opción B se prueba con personas después del go. Destrabe DH 19-dic-2026: las pantallas pospuestas se montan desde ahora contra sus fichas; el Más por planos (WP-2.15) va al final de la tanda y conserva el nombre del acceso (D-DST-1 y D-DST-2; nota del ADR-094 en `docs/DECISIONES.md` y `FICHA_RATIFICACION_DESTRABE_PANTALLAS.md`). PROPUESTO el 1-ene-2027, vale con la firma de la DH: las dos opciones se reemplazan por Mi lugar · Mapa · Reportar · Mercado · Más, elegida por la DH en el hilo antes de la prueba con personas, que pasa a la primera beta en que la barra salga; sigue sin tocarse el código hasta el go/no-go (D-BN-1 a D-BN-8, `docs/pantallas/FICHA_BARRA_INFERIOR_Y_MAS.md`) |
| D-AR-8 | A-2 | Router por tabla sobre hash, sin dependencia nueva; carga diferida por pantalla; proveedores en la raíz; laboratorio como entrada separada. Ratificada por la DH 2026-12-19: el laboratorio como entrada aparte va antes del 31-ene; el router y la carga diferida por pantalla, después del go/no-go. Destrabe DH 19-dic-2026: el router y la carga diferida se montan desde ahora (tanda 2 del destrabe, D-DST-1 y D-DST-2; nota del ADR-094 en `docs/DECISIONES.md` y `FICHA_RATIFICACION_DESTRABE_PANTALLAS.md`) | Ratificar |
| D-AR-9 | A-2 | Presupuesto de peso medido en CI; el número se fija con la medición de la Ola 0 (propuesta inicial: 170 KB con gzip para Inicio). Ratificada por la DH 2026-12-19 con topes escalonados del chunk de entrada medidos con gzip -9: 380 KB ya, 300 KB sin el catálogo, 220 KB con la carga diferida por pantalla y 170 KB como meta | Ratificar el principio |
| D-AR-10 | A-2 | Mapa base Argenmap sin clave por defecto; Google Maps opcional; biblioteca elegida por medición. Ratificada por la DH 2026-12-19 en el principio; el cambio va después del 31-ene porque Reportar usa el mapa de Google (tarea 2 de la alfa). Destrabe DH 19-dic-2026: el WP-2.5 se monta en la tanda 2 y se fusiona al pasar revisión, con capturas antes y después y el recorrido de la tarea 2 a la vista (D-DST-3; nota del ADR-094 en `docs/DECISIONES.md` y `FICHA_RATIFICACION_DESTRABE_PANTALLAS.md`) | Ratificar el principio |
| D-AR-11 | A-2 | Feed GeoReport v2 de solo lectura para organismos, primero Capital; quién lo recibe sigue abierto. Ratificada por la DH 2026-12-19 para la Ola 3; quién recibe el feed sigue abierto | Ratificar para la Ola 3 |
| D-AR-12 | A-3 | Alta de comercios en los 19 nodos (quitar `NODOS_VALIDOS`) y atributos de valor local declarados | Decidido por la DH el 24-dic-2026 para los 19 nodos: ADR-095, D-MA-34 |
| D-AR-13 | A-3 | Recursividad: la señal o la propuesta muestra la oferta local declarada del mismo lugar, en orden alfabético y sin recomendar; sin oferta, se registra una oportunidad | Decidido por la DH el 24-dic-2026: ADR-095, D-MA-35 |
| D-AR-14 | A-3 | Entorno de desarrollo: API real con semilla demo marcada `is_synthetic` por defecto; el staging simulado queda solo para demos rotuladas o se retira | Decide la DH |
| D-AR-15 | A-3 | Documentación: `docs/ARQUITECTURA.md` de una página como estado vigente; `ARCHITECTURE_STATE_v7.1` pasa a histórico; `EVIDENCIA.md` por períodos (toca CODEOWNERS) | Ratificar |

## 14. Fila para `docs/DECISIONES.md`

| ADR-094 | Arquitectura objetivo: el lugar como expediente (qué hay, qué pasa, qué se hace, qué circula, quién lo cuida) sobre un núcleo común (unidad territorial, registro con sello, procedencia, identidad, capacidades por lugar, compuertas) y cuatro planos, con capa de inteligencia sin ranking; sin reescritura ni cambio de stack | Pedido DH 2026-12-18 + radiografía de `main @ 0ac7fd5`; diseño completo en `docs/rediseno/` (radiografía, ADR, mapa de rutas y plan de olas) | RATIFICADA por la DH 2026-12-19 (iteración A-1: D-AR-1 a D-AR-6; A-2 y A-3 siguen PROPUESTA); conformidad técnica R12 de agent-vibe registrada en el PR de aterrizaje (#1043) |

## 15. Fuentes externas consultadas

Lecturas parciales, usadas como patrón de diseño; ninguna cifra externa entra al producto.

- Decidim, espacios y componentes: https://docs.decidim.org/en/develop/admin/spaces/processes/components
- Decidim, rendición de cuentas (accountability): https://decidim.org/modules
- FixMyStreet, manual de administración (encuesta a las cuatro semanas): https://fixmystreet.org/running/admin_manual/
- Open311 GeoReport v2: https://wiki.open311.org/GeoReport_v2/
- Argenmap del IGN (URL de teselas): https://mintlify.wiki/ign-argentina/argenmap/quickstart
- Uso de Argenmap en sitios públicos nacionales: https://www.argentina.gob.ar/contenidosdigitales/estandares/incorporar-recursos/mapas
- PMTiles: https://github.com/protomaps/PMTiles
- LM3, New Economics Foundation: https://www.nefconsulting.com/training-capacity-building/local-multiplier-3/
- Open Food Network, ciclos de pedido: https://jveilleux.gitbooks.io/user-guide/order-cycles.html
- Inteligencia territorial (Girardot, ENTI): https://halshs.archives-ouvertes.fr/halshs-00773169v1/file/GIRARDOT-BRUNAU_Strasbourg2010_101118_paper_es.pdf
- h3-pg (diferido): https://github.com/zachasme/h3-pg
