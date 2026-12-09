# EIDT — Método rector de la plataforma (v0.1)

**Área:** Inteligencia Territorial (épica #757, MIT-R3, sub-issue #760) · **Estado:** documento rector interno, ratificado por la DH (05/12/2026) · **Decisión DH:** solo inspiración de diseño (patrón IICA): formulación propia, sin citas literales, sin RAG, sin alta en C6.

## 1. Para qué existe

La plataforma ya tiene una práctica: ingesta → observatorio → reportes → avisos. Este documento la nombra y la regla como método: **Entendimiento → Inteligencia → Desarrollo**. Nombrar la secuencia evita que la plataforma sea solo un tablero: cada módulo sabe en qué tiempo del método trabaja y qué le debe a los otros dos.

## 2. Los tres tiempos

### Entendimiento (ET)
- El diagnóstico **co-construido**: nadie entiende el territorio entero; cada actor ve «pedazos» del sistema de objetos y de acciones, y el entendimiento emerge de poner los pedazos en común con estados honestos.
- En la plataforma: módulos de amenaza y ambiente (M-CLIMA, M-ALUVIÓN, M-CUENCA, M-ZONDA), reportes ciudadanos con evidencia (compuerta DL-7), vacíos declarados como parte del diagnóstico.

### Inteligencia (IT)
- **El qué hacer, con quién y cómo**, elegido por acuerdo entre los actores, jamás impuesto por el experto.
- En la plataforma: observatorio de indicadores (LIC-01), módulo M-IT, Atlas con conteos honestos, Laboratorio GIS con estándar de publicación, pizarra y acuerdos de la DH.

### Desarrollo (DT)
- El resultado verificado: **micro-transformaciones declaradas por los sujetos que las vivieron**, jamás atribuidas, calculadas ni interpretadas por otros.
- En la plataforma: sello de micro-logro (matriz de sellos), estados de reporte con ciclo verificado, Bloque 9 (actores con consentimiento).

## 3. Regla de la secuencia

- Los tres tiempos son simultáneos y acumulativos: la transformación atraviesa siempre al entendimiento y a la inteligencia; no hay «primero todo el diagnóstico, después la acción».
- Un módulo puede servir a dos tiempos a la vez; su fase principal queda declarada en la tabla de trazabilidad del panel M-IT.
- Si un módulo no puede declarar su fase, es una señal de diseño pendiente, no un error del operador.

## 4. Tabla de trazabilidad (fuente única en `lib/it.ts` → `FASES_EIDT_MODULOS`)

| Fase | Módulos | Qué aporta |
| --- | --- | --- |
| Entendimiento | M-CLIMA, M-ALUVIÓN, M-CUENCA, M-ZONDA, reportes DL-7 | Diagnóstico co-construido con estados honestos |
| Inteligencia | LIC-01, M-IT, Atlas, Laboratorio GIS, acuerdos DH | El qué hacer, con quién y cómo |
| Desarrollo | Sello de micro-logro, Bloque 9, estados de reporte | Micro-transformaciones declaradas por los sujetos |

## 5. Límite de rol

El método ordena el trabajo interno de la plataforma, jamás el territorio: no sustituye planificación oficial, no habilita usos del suelo, no es sirena.

## 6. Trazabilidad

Conexiones: LIC-01, LIC-04, compuerta DL-7, matriz de sellos, Bloque 9, panel M-IT (sección de trazabilidad), protocolo Portulano (docs/it/).
