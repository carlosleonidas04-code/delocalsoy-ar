# Confianza y autorregulación de la vitrina (doc rector MV-R4, épica #842)

> Módulo M-MV · docs rector · docs-only · label r9-ratificado · 0 rutas nuevas, openapi intacta.
> Uso de la fuente: SOLO INSPIRACIÓN DE DISEÑO (patrón IICA): formulación propia, sin citas literales. Este doc NO entra a lib ni a RAG ni al catálogo C6.

## 1. Confianza: el activo que la plataforma no puede fabricar

La confianza en un canal de comercio nace del comportamiento repetido de quienes participan, no de un algoritmo. Por eso la plataforma **no calcula ni puntúa confianza** (REGLA_SIN_REPUTACION): documenta las **señales** que permiten decidir con criterio propio.

## 2. Cinco señales de confianza documentadas (no calculadas)

1. **Identidad responsable visible**: la ficha pública muestra quién vende y quién se hace responsable (correlato: verificación del registro con aval, ADR-038).
2. **Condición declarada de la oferta**: precio, disponibilidad y vigencia declarados por quien produce; la plataforma solo los hace legibles.
3. **Historial verificable**: entradas del registro con aval; la trazabilidad es la prueba, no un puntaje.
4. **Canales de reclamo activos**: vías conocidas y documentadas para reclamar (ver §4).
5. **Participación en la comunidad**: pertenencia al nodo, presencia en espacios de decisión (M-UCI), sello de la red.

Estas señales son **descripciones** en la ficha, jamás ranking, orden ni recomendación.

## 3. Sello y ficha pública verificable

- El **sello** (correlato ADR-038) es un estado derivado de verificación con aval: visible, legible, sin puntaje.
- La **ficha pública** reúne las cinco señales; nunca prueba social fabricada (contadores, estrellas, reseñas).
  - *Ajuste del 23-dic-2026 (DH, «con hechos, sin estrellas»):* se admite la suma de respuestas cerradas de pedidos terminados, desde 5. Ver `../pantallas/FICHAS_PANTALLAS_MERCADO.md` §1.
- Lo verificable se ancla a entradas del registro; lo declarado se etiqueta como declarado (REGLA_DATOS).

## 4. Mediación y reclamos

- La plataforma **no es juez** de disputas: documenta las vías (estado, asociaciones del nodo, regulación de consumo) y registra la existencia del reclamo con consentimiento.
- El reclamo se resuelve entre las partes con apoyo de la estructura comunitaria del nodo; la plataforma aporta trazabilidad del registro, no arbitraje.
- **Correlato de mediadores (VIG-011)**: «distinguido ≠ habilitado» — la distinción de un mediador en la red no equivale a habilitación para intermediar en disputas de consumo.

## 5. Atención multicanal

Quien vende documenta sus canales de atención (presencial, teléfono, mensajería, correo); la vitrina los muestra como contacto declarado, sin canal oficial de venta operado por la plataforma. La atención es responsabilidad de quien vende; la plataforma garantiza que la información para contactar sea accesible (WCAG 2.2 AA).

## 6. Anti-PII y protección de datos

- Minimización: se registra lo mínimo necesario (registro mínimo de M-METODO); nunca documentos de identidad ni datos sensibles de terceros.
- Sin datos de menores; contacto de personas solo con consentimiento explícito y finalidad declarada.
- **Correlato normativo argentino (unverified, ver doc rector MV-R5)**: protección de datos personales (Ley 25.326) y dimensiones de consumo (ADR-027); ancla fuera de la lib, solo en doc rector.
- **Anti-ORM**: el registro del nodo es del nodo; jamás se extrae, perfila ni reutiliza para publicidad o scoring.

## 7. Frontera de rol

No calcula confianza · no rankea · no arbitra disputas · no fabrica prueba social · no opera canales de venta · no retiene PII más allá del mínimo. La confianza es un producto de la comunidad; la plataforma la hace legible.
