# PORTULANO — Protocolo cartográfico de la plataforma (v0.1)

**Área:** Inteligencia Territorial (épica #757, MIT-R2, sub-issue #759) · **Estado:** documento rector interno, ratificado por la DH (05/12/2026) · **Decisión DH:** solo inspiración de diseño (patrón IICA): formulación propia de la tradición cartográfica, sin citas literales, sin RAG, sin alta en C6.

## 1. Para qué existe

Toda capa del Atlas y del Laboratorio GIS se publica bajo este estándar. Un mapa que nadie puede leer no es inteligencia territorial: la legibilidad es parte de la calidad técnica, no un adorno. El protocolo fija el proceso, los tipos de documento y un test de eficacia verificable.

## 2. Los 12 pasos del proceso cartográfico, en 3 momentos

### Momento conceptual
1. **Tema**: qué fenómeno muestra la capa, en una frase.
2. **Objetivos**: qué pregunta territorial responde y para quién.
3. **Recolección**: fuentes declaradas (C6, compuerta DL-7, relevamiento acreditado); jamás de memoria.

### Momento cartográfico
4. **Tipo de documento y niveles de lectura**: qué se ve de un vistazo, qué se lee con atención.
5. **Escala y mapa base**: nivel territorial (provincia / departamento / nodo / tramo) y base federada (IGN).
6. **Niveles de medición**: nominal, ordinal o cuantitativo, declarado por campo.
7. **Selección y clasificación**: qué entra y con qué criterio, sin ranking.
8. **Título y leyenda**: en lenguaje de vecino (patrón OP-R1), sin siglas.
9. **Diseño**: tokens REF-R2, WCAG 2.2 AA, lectura textual equivalente (WCAG 1.4.1).
10. **Semiología gráfica y procedimientos**: variables visuales consistentes; el procedimiento de publicación queda registrado (issue + PR).

### Momento de comunicación
11. **Interpretación**: la capa se acompaña de su lectura honesta (estados, cautelas, vacíos declarados).
12. **Test de eficacia** (ver §3) antes del merge.

## 3. Los 4 tipos de cartografía

| Tipo | Cuándo | Criterio |
| --- | --- | --- |
| Inventario | registrar sin jerarquizar | la precisión prima sobre la claridad |
| Análisis | responder una pregunta | una variable por mapa |
| Correlación | mostrar relaciones | dos o más variables cruzadas, declaradas |
| Síntesis | tipologías y decisión | la claridad prima sobre el detalle |

## 4. Test de eficacia

- **Legible**: un vecino responde una pregunta elemental de la capa en pocos segundos.
- **Claro**: un vecino responde una pregunta de conjunto (qué está pasando en el territorio).
- Si falla: la capa no se publica; vuelve al momento conceptual o baja a un tipo más simple.

## 5. Regla de publicación

- Toda capa nueva declara en sus metadatos su `tipo_cartografico` (inventario / análisis / correlación / síntesis), sus niveles de lectura y su utilidad explícita para el proyecto.
- El campo `tipo_cartografico` de METADATOS_BLOQUE **nace vacío declarado** (null ≠ 0, R15): ninguna capa existente se marca sin orden expresa de la DH.
- La plataforma describe y comunica; jamás ordena el territorio (límite de rol de M-IT).

## 6. Trazabilidad

- Conexiones: METADATOS_BLOQUE (Atlas), Laboratorio GIS (RFC-005), catálogo C6, compuerta DL-7, módulo M-IT (`lib/it.ts`: TIPOS_CARTOGRAFIA_PORTULANO, MOMENTOS_CARTOGRAFICOS, REGLA_TEST_EFICACIA, CAMPO_TIPO_CARTOGRAFICO_CAPAS).
- Evolución: los cambios de este protocolo son cambio de arquitectura (artefacto de conexión): requieren suites de todos los consumidores en el mismo PR.
