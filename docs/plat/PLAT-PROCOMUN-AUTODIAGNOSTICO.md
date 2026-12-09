# MARCO PLAT-PROCOMUN-AUTODIAGNOSTICO (v0.1)

**Slice PLAT-R3/R4 · Épica #817.** Marco de autodiagnóstico de DELocalSoy.AR como **plataforma responsable y procomún**: integra en su diseño los intereses de todos sus participantes, incluidos los potencialmente impactados por sus externalidades. Formulación propia (patrón IICA, sin citas literales). Los ítems con evidencia real se renderizan en el panel M-PLAT desde PLAT-R4 (`lib/plataformasProcomun.ts`); este doc es el marco rector.

## Ítems del autodiagnóstico
| # | Ítem | Compromiso de diseño | Evidencia real en la plataforma | Estado |
| --- | --- | --- | --- | --- |
| 1 | Datos abiertos | Los datos públicos se exportan en formatos abiertos con metadatos | Banco de exportación RFC-029 (aGeoJSON RFC 7946 sobre realCoords, aCsv, aJsonLd, metadatos IDERA; EV-152) | evidenciado |
| 2 | Gobernanza participativa | Toda decisión estructural se ratifica por la DH y queda trazada | REGISTRO_EV en Transparencia #lab (EV-114→EV-196), ADRs públicos, ratificaciones en issues | evidenciado |
| 3 | Protección de datos personales | Anti-PII del lado servidor y cliente; agregación k≥5 | Ley 25.326 + ADR-027 (nada de PII, eco jamás) + ADR-069 (k≥5, patrón Iglesia) | evidenciado |
| 4 | Externalidades medidas | Beneficios ambientales o sociales solo con medición acreditada | Regla del efecto rebote en M-PLAT: sin medición no hay afirmación | evidenciado (como cautela) |
| 5 | Propiedad compartida de los recursos comunes | Los datos territoriales documentados son del territorio | Exposición pública de lectura + exportación abierta (ítem 1) | evidenciado |
| 6 | Financiamiento | Declaración honesta del financiamiento de la plataforma | La DH aún no declaró el financiamiento de la plataforma | vacio_declarado |
| 7 | Gobernanza de la tecnología | Código y decisiones legibles por cualquiera | Repositorio abierto + ADRs + openapi publicada | evidenciado |

## Reglas del autodiagnóstico
- Cada ítem con **evidencia** (EV/ADR/commit) o **vacío declarado**: jamás auto-puntaje ni auto-calificación (anti-ranking también de la propia plataforma).
- El autodiagnóstico es una **declaración verificable**, no un marketing: cualquier ítem sin evidencia se muestra como vacío.
- La advertencia sobre la monetización de datos (`MODELOS_INGRESOS.venta_datos`) es norma interna: incompatible con una plataforma pública.

## Evolución
- **PLAT-R4 ATERRIZADO (este slice):** `lib/plataformasProcomun.ts` con los 7 ítems (`AUTODIAGNOSTICO_PROCOMUN`), `REGLA_AUTODIAGNOSTICO`, suite `plataformasProcomun.test.ts` (5 casos: evidencia real citada, financiamiento como vacío declarado, anti-auto-puntaje) y render ítem por ítem en PlataformasPanel (rotulos `evidenciado`/`vacío declarado`).
- Futuro: ítem 6 (financiamiento) se cierra cuando la DH lo declare; la compuerta es una decisión DH con su EV.
