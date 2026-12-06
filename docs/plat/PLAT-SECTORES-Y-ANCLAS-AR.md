# SECTORES DEL TERRITORIO Y ANCLAS ARGENTINAS (v0.1)

**Slice PLAT-R5 · Épica #817 «ÁREA DE ECONOMÍA DE PLATAFORMAS DEL TERRITORIO».** Docs-only (decisión DH de Iteración 2: las anclas quedan SOLO en el doc rector, fuera de la lib). Formulación propia con inspiración de diseño externa declarada (patrón IICA, sin citas literales).

## 1. Matriz sector del fenómeno → módulo de la plataforma

| Sector | Módulo | Estado | Nota |
| --- | --- | --- | --- |
| Alojamiento y turismo | Patrimonio vivo e interculturalidad (LIC-07 / T9-682) | existente | Capacidad jamás estimada (`capacity: unknown`); geografía sensible (patrón Iglesia); «distinguido» ≠ «habilitado» (Ley 2400-T). |
| Movilidad y transporte | Infraestructura y movilidad (Tablero IM) + corredores (IT-R3) | existente | El anuncio no es obra; las trazas se federan del IGN (C6), jamás se dibujan de memoria. |
| Finanzas | Cooperativas y financiamiento territorial (LIC-09/T6-593) + presupuesto participativo | existente | La plataforma documenta; jamás emite, gestiona ni promueve monedas ni campañas de financiamiento. |
| Compra-venta | Fichas de mercado (MK-3a/b) + ofertas (Tablero O2) | existente | Los precios y volúmenes los declara quien produce (regla ESS M2, ratificada en M-SUR); la plataforma no es cámara de precios. |
| Tareas y trabajo | Sin módulo dedicado | vacío_declarado | Los derechos laborales exceden el rol de la plataforma: se documenta el fenómeno; el reclamo sigue por los canales laborales. |
| Conocimiento y educación | Campus educativo (OBJE-CAMPUS) + estanterías de fuentes | existente | Conocimiento co-creado con licencias y procedencia declarada. |
| Alimentación y gastronomía | Desarrollo rural (RURAL-ALIMENTACION) + salud urbana (LIC-06/DLUI-655) | existente | Sector de mayor potencial para ciudades intermedias y clave de resiliencia del territorio; la cadena se documenta con fuente. |
| Salud | Salud urbana (LIC-06) | existente | Solo agregados oficiales; la salud individual es dato sensible prohibido; jamás reseñas de profesionales. |

Nota transversal: la accesibilidad de la plataforma (WCAG 2.2 AA, tokens REF-R2, lenguaje de producto sin jerga REF-R4, touch targets 44 px, lectura textual equivalente EV-122) es la respuesta de diseño a la **brecha digital** que el fenómeno señala como su principal barrera de acceso.

## 2. Anclas argentinas del catálogo 2018 (todas `unverified`, con cautela temporal obligatoria)

Regla rectora (REGLA_CAUTELA_TEMPORAL): el catálogo argentino del manual es una **foto de 2018**; varias de estas plataformas ya no existen o cambiaron. La cautela viaja siempre con la ancla y jamás se reutiliza como fuente de verdad actual. Sin PII, sin geo sensible, cruce de clave con LIC-09/LIC-07/LIC-06 sin duplicar registros, UNSJ-fuera.

| Ancla | Ámbito | Descripción | Cautela |
| --- | --- | --- | --- |
| MonedaPar | finanzas_participativas | Criptomoneda no especulativa creada en Argentina (2017) para cooperativas de trabajo | Catálogo de 2018; verificar vigencia antes de cualquier uso |
| Gratiferias | consumo_colaborativo | Feria itinerante donde todo se ofrece sin mediación de dinero | Fenómeno comunitario informal; catálogo de 2018 |
| Proyecto Plato Lleno | alimentacion | Red de voluntarios que redistribuye excedentes de eventos a comedores comunitarios | Catálogo de 2018; sin PII ni geo sensible de comedores |
| Nilus | alimentacion | Conexión de donantes de alimentos con receptores vía conductores voluntarios | Catálogo de 2018; en desarrollo a esa fecha |
| Coworkings con propósito territorial | produccion_colaborativa | Espacios de trabajo compartido con propósito de transformación del territorio | Catálogo de 2018; sin nombres de personas (anti-PII) |
| Sistemas solidarios de salud | salud | Cartilla solidaria de profesionales por suscripción anual baja | Se referencia como fenómeno, jamás como dato de salud individual (LIC-06: solo agregados) |

## 3. Regla del efecto rebote
Todo beneficio ambiental o social de la economía de plataformas del territorio se declara SOLO con medición acreditada (fuente con fecha); jamás se estima. El fenómeno mismo aporta la cautela: la discusión sobre el impacto ambiental de la recirculación está abierta mientras no haya medición.

## 4. Evolución
- La matriz de sectores vive también en `lib/plataformas.ts` (`MATRIZ_SECTOR_MODULO`, PLAT-R1) para lectura en el panel.
- Las anclas NO viven en la lib (decisión DH); si en el futuro alguna ancla se verifica con fuente actual, entra por compuerta DL-7 con su EV, no por edición de catálogo.
