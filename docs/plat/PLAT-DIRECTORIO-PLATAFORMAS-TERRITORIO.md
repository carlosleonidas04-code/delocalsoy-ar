# PROTOCOLO PLAT-DIRECTORIO-PLATAFORMAS-TERRITORIO (v0.1)

**Slice PLAT-R3 · Épica #817 «ÁREA DE ECONOMÍA DE PLATAFORMAS DEL TERRITORIO».** Ratificado por la DH (Iteración 2, 2026-12-06). Fuente de inspiración de diseño: manual «Ciudad Digital» (CIPPEC, 2018), patrón IICA: formulación propia, sin citas literales, libro fuera de RAG y C6.

## 1. Qué es el directorio
El **directorio de plataformas del territorio** es una estructura documental del módulo M-PLAT (`lib/plataformas.ts`, slice PLAT-R2): registra las plataformas digitales que operan en el territorio, con su propósito, ámbito, relaciones, transacciones y modelo de ingresos, siempre con estado declarado y fuente.

**Nace VACÍO por diseño** (patrón drenajes #697 / RURAL-INNOVACION): sin relevamiento acreditado no hay registro; el vacío se declara y no es un cero (R15).

## 2. Qué NO es (límites de rol)
- No es un aval, una licencia ni una recomendación comercial: **distinguido no es habilitado** (patrón Ley 2400-T, T9-682).
- La plataforma no opera, no califica comercialmente, no fiscaliza ni promociona plataformas.
- No registra datos personales identificatorios ni geografía sensible (Ley 25.326 / ADR-027 / patrón Iglesia).

## 3. Compuerta de entrada (DL-7)
Todo registro exige: (a) **práctica territorial acreditada** (sello `practica.acreditada`, LIC-03/EV-105) de quien registra; (b) **consentimiento del actor registrado** (Bloque 9 / ADR-027), persona por persona; (c) **fuente declarada con fecha**. Sin los tres, el registro no entra y se declara la ausencia.

## 4. Campos del registro (PLAT-R2)
`CAMPOS_DIRECTORIO_PLATAFORMA` (8): nombre · propósito (una clave de TIPOS_PROPOSITO_PLATAFORMA) · ámbito (una clave de AMBITOS_PRACTICA) · relación (claves de TIPOS_RELACION) · transacciones (claves de TIPOS_TRANSACCION, con carácter lucrativo viajando con la clave) · modelo de ingresos (clave de MODELOS_INGRESOS; la monetización de datos solo se registra como fenómeno, jamás como práctica habilitada) · fuente declarada (con fecha; catálogo fechado viaja con cautela temporal) · estado.

## 5. Cláusulas operativas (PLAT-R2)
1. Entrada futura solo con práctica territorial acreditada (compuerta DL-7) y consentimiento del actor.
2. Distinguido no es habilitado: incluir una plataforma jamás es aval, licencia ni recomendación comercial.
3. Sin datos personales identificatorios ni geografía sensible.
4. Toda ancla de catálogo fechado viaja con su cautela temporal.
5. La plataforma documenta el ecosistema; jamás lo opera, lo califica comercialmente ni lo fiscaliza.

## 6. Anti-ranking
El directorio es una lista por orden de alta declarada en metadatos (R5): sin orden de relevancia, sin puntajes, sin comparación entre plataformas (anti-ranking). La monetización de datos se marca con su advertencia (incompatible con plataforma pública) pero jamás como "peor" o "mejor": el fenómeno se describe.

## 7. Evolución
- PLAT-R2 (aterrizado): esquema + cláusulas + panel bajo #lab.
- Futuro: ingesta del primer registro cuando haya práctica acreditada + consentimiento; la compuerta es DL-7 y el registro viaja con su EV.
