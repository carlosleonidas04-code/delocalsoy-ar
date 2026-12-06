# Método usina — traducción a la gobernanza de la plataforma

- **Épica:** #829 (ÁREA DE CIUDAD INTELIGENTE, módulo M-UCI) · **Slice:** UCI-R2 (#831) · **Versión:** v0.1 (2026-12-06)
- **Fuente de diseño:** obra de diálogos institucionales de 2016 sobre ciudad inteligente metropolitana, adoptada por decisión de la DH con **solo inspiración de diseño** (patrón IICA): este doc es formulación propia del equipo, sin citas literales; la obra no entra a RAG ni al catálogo C6.
- **Cautela temporal:** el método se documenta como referencia de diseño de hace una década; la plataforma **no es una usina real** y jamás convoca, instituye ni avala actores (LIMITE_DE_ROL, REGLA_ECOSISTEMA).

## 1. El método de la obra fuente, reformulado

La obra fuente describe un proceso de construcción colaborativa de definiciones y agenda, con cinco piezas:

1. **Mesas de diálogo temáticas** — una por dimensión del modelo (gobernanza, ambiente, desarrollo humano, planeamiento urbano, competitividad), con especialistas como disparadores y debate abierto entre actores de todos los sectores.
2. **Mesas de diálogo por nivel de gobierno** — tres encuentros transversales dedicados a la mirada de gestión de cada nivel con injerencia sobre el territorio.
3. **Mesas cortas de aporte comprometido** — reuniones de una hora entre encuentros, con un responsable que gestiona que cada participante cumpla el aporte que se comprometió a traer.
4. **Definiciones construidas colaborativamente** — cada dimensión cierra con una definición acordada entre los presentes («se acuerda colaborativamente que…»), nunca impuesta por un solo actor.
5. **Aprendizaje entre pares** — el valor del proceso está en el intercambio entre perfiles distintos (gestión, empresa, academia, sociedad civil), no en la autoridad de una fuente única.

El producto del proceso fue doble: un **contexto por eje** (qué es / cómo está, con fuentes siempre mencionadas) y una **agenda de recomendaciones**, sostenida por un **ecosistema** de seis sectores (estados, privado, multilateral, sociedad civil, academia, comunidad y medios).

## 2. Traducción a la gobernanza de esta plataforma

| Pieza del método fuente | Correspondencia en la plataforma | Estado |
| --- | --- | --- |
| Mesas de diálogo temáticas | Iteraciones de diseño por módulo (análisis → diseño v0.1 → épica), una por área asimilada | Ya se replica |
| Mesas por nivel de gobierno | Sesiones por alcance: plataforma (repo), nodo (piloto), red de nodos (extensión) | Ya se replica |
| Aporte comprometido con responsable | Diseño pre-PR en el issue: cada slice declara archivos, frontera y aceptación antes de abrir el PR; el copiloto verifica en la revisión | Ya se replica |
| Definiciones colaborativas | Ratificación iterativa de la DH con pausas de decisión; nada aterriza sin «ratificado» | Ya se replica |
| Contexto por eje con fuentes | Procedencia y fuente declarada en cada dato (PieDeFuente, estados honestos, null ≠ 0) | Ya se replica |
| Agenda de recomendaciones | Criterios rectores con correlato de construcción (`RECOMENDACIONES_COMO_CRITERIOS`) | Ya se replica |
| Ecosistema de seis sectores | Bloque de actores del territorio con consentimiento (Bloque 9); el formato se documenta, los actores reales no se avalan | Parcial |
| Mesas cortas con terceros externos | Aún no hay convocatorias externas; cuando existan, entran por compuerta DL-7 con consentimiento | Pendiente declarado |

## 3. Qué queda por adoptar (declarado, no comprometido)

1. **Definiciones de dimensión abiertas al nodo**: hoy las definiciones de trabajo de `DIMENSIONES_UCI` se ratifican en esta gobernanza; una evolución posible es que cada nodo las re-discuta con su propia mesa y declare variantes locales (sin romper la fuente única).
2. **Aporte comprometido con actores externos**: mesas cortas con actores del territorio (por dimensión) para llenar los indicadores candidatos, siempre por compuerta DL-7 y con consentimiento expreso.
3. **Revisión periódica de los criterios rectores**: los diez criterios se re-ratifican cuando la plataforma cambia de escala (patrón de madurez interna de gobernanza, jamás puntaje público).

## 4. Frontera

- Este doc **no** convoca reuniones ni crea instituciones: documenta un formato.
- **No** nombra actores reales del ecosistema fuente como parte de esta plataforma.
- El contexto metropolitano que motivó el método es una **foto de 2016**: se trata como historia, jamás como diagnóstico actual.
- Nada de este doc entra a la lib ni al catálogo C6.

## 5. Aceptación

- Coherente con `FORMATO_USINA` y `PRECEDENTE_INSTITUCIONAL` de `lib/ciudadInteligente.ts` (fuente única de verdad).
- docs-only: sin rutas, openapi intacta, sin migraciones.
