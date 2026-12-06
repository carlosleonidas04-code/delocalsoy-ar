# Matriz de dimensiones, ejes e indicadores candidatos del módulo M-UCI

- **Épica:** #829 (ÁREA DE CIUDAD INTELIGENTE, módulo M-UCI) · **Slice:** UCI-R3 (#832) · **Versión:** v0.1 (2026-12-06)
- **Fuente de diseño:** obra de diálogos institucionales de 2016, adoptada con **solo inspiración de diseño** (patrón IICA): matriz y rotulado son formulación propia; la obra no entra a RAG ni al catálogo C6.
- **Fuente única de verdad:** `lib/ciudadInteligente.ts` (`DIMENSIONES_UCI`). Este doc la extiende con la lectura por nodo; si difieren, manda la lib.

## Reglas de la matriz

1. **Los indicadores candidatos nacen vacíos**: estado `sin_ingesta`, valor `null`. El vacío no es un cero (R15).
2. **Entrada futura SOLO por compuerta DL-7** con fuente acreditada y procedencia registrada; jamás se cargan valores del contexto histórico de la obra fuente (foto de 2016, otra región).
3. **Anti-puntaje**: la matriz describe campos, jamás clasifica, puntúa ni rankea madurez de nodos.
4. Cada indicador es una **declaración con fuente**, no una medición automática de la plataforma.

## 1. Gobernanza

Definición de trabajo: forma de gestionar lo público que abre la información, rinde cuentas y trata al vecino como coprotagonista de las decisiones, usando la tecnología como herramienta y no como fin.

| Eje | Factores | Indicadores candidatos (nacen `null`) |
| --- | --- | --- |
| Gobierno abierto | transparencia activa · acceso a la información pública · participación cívica | publicaciones proactivas de datos del nodo · mecanismos de participación vigentes |
| Infraestructura digital | conectividad del territorio · equidad de acceso | cobertura de conectividad por bloque |
| Gobierno digital | trámites y servicios en línea · agilidad administrativa | servicios del nodo con atención digital |

Lectura por nodo San Juan: el nodo ya publica con fuente (Transparencia bajo `#lab`) y el vecino reporta por DL-7; lo que falta es, precisamente, **lo que aún no tiene ingesta**: se declara, no se estima.

## 2. Ambiente

Definición de trabajo: gestión que protege recursos y reduce riesgo ambiental con datos, concientización y reglas adaptables, anticipándose en lugar de reaccionar.

| Eje | Factores | Indicadores candidatos (nacen `null`) |
| --- | --- | --- |
| Calidad ambiental y agua | estado de los cursos de agua · vertidos declarados | calidad declarada de cursos de agua |
| Gestión de recursos: agua y residuos | acceso a agua y saneamiento · circuito de residuos | cobertura de agua y saneamiento por bloque · flujo de residuos declarado |
| Ecología urbana y resiliencia | espacios verdes · riesgo e inundaciones · alerta temprana | superficie verde por habitante · protocolo de alerta vigente |

Correlato de plataforma: módulos de cuencas, aluvión y zonda ya trabajan riesgo con procedencia; los indicadores de cobertura quedan a la espera de ingesta acreditada.

## 3. Desarrollo Humano

Definición de trabajo: igualdad de oportunidades, integridad, inclusión y ejercicio de derechos como base de todo lo demás; a la ciudad la hacen las personas que la habitan y participan.

| Eje | Factores | Indicadores candidatos (nacen `null`) |
| --- | --- | --- |
| Seguridad | percepción de seguridad · prevención comunitaria | percepción declarada por bloque |
| Salud | cobertura · acceso a prestaciones de calidad | cobertura de salud declarada por nodo |
| Educación | acceso y permanencia · calidad con equidad | finalización de niveles por bloque |
| Protección social | transferencias y asignaciones · trabajo informal | cobertura de transferencias declarada |

Frontera: percepción y cobertura se registran como **declaraciones con consentimiento** (Ley 25.326 / ADR-027); jamás geolocalización de personas ni identificación de víctimas.

## 4. Planeamiento Urbano

Definición de trabajo: ordenamiento integral del territorio que mejora la vida cotidiana y habilita la apropiación de los espacios; la solución parte de la planificación, no de la tecnología.

| Eje | Factores | Indicadores candidatos (nacen `null`) |
| --- | --- | --- |
| Hábitat | acceso al suelo y la vivienda · calidad habitacional | déficit habitacional declarado por nodo |
| Movilidad | integración de modos · accesibilidad por perfil de usuaria · seguridad en el traslado | viajes por modo declarados |
| Espacio público | cantidad y calidad · apropiación por la gente | metros cuadrados de espacio público por habitante |

Correlato de plataforma: Tablero IM (infraestructura y movilidad con obras por ciclo), corredores (hipótesis v0.1) y accesibilidad peatonal; los conteos existentes ya respetan anti-ranking y estados honestos.

## 5. Competitividad

Definición de trabajo: economía territorial que crea empleo y prosperidad compartida mediante innovación colectiva e inclusiva.

| Eje | Factores | Indicadores candidatos (nacen `null`) |
| --- | --- | --- |
| Innovación | redes de co-creación · emprendedorismo inclusivo | iniciativas declaradas en el nodo |
| Conexión global y local | inserción de la producción local · cooperación entre territorios | canales de cooperación declarados |
| Productividad | estructura productiva del nodo · capacidades locales | composición productiva declarada |

Correlato de plataforma: M-PLAT (economía de plataformas del territorio, anti-reputación) y directorio de comercios del nodo; la composición productiva solo entra declarada con fuente.

## Extensión futura

- Cada nodo puede declarar **sub-ejes locales** sin romper los 16 del modelo: se agregan como extensiones declaradas con su propia cautela.
- Los indicadores se llenan por compuerta DL-7 en slices de ingesta dedicados (uno por eje), con revisión de procedencia en Transparencia.
- Este doc se actualiza por slice; la lib manda en caso de divergencia.

## Aceptación

- Coherente 1:1 con `DIMENSIONES_UCI` (5 dimensiones × 16 ejes, mismos factores e indicadores candidatos).
- docs-only: sin rutas, openapi intacta, sin migraciones.
