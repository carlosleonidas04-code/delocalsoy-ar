# Estrategia de comunicación pública — DL-13 (docs-first, RFC-060 #600)

**RFC-060 (#600, épica OBJE-CAMPUS #531) — diseño v1 ratificado** · Canon: LIC-08/DL-13 (ADR-079) como ley interna de toda comunicación de la plataforma. **Sin código, sin rutas, openapi intacta.** PR docs-only.

## 1. Principios como ley interna (heredados, no inventados)

1. **Fuente + fecha + certeza, siempre:** ninguna comunicación de la plataforma existe sin su fuente declarada, su fecha de corte y su certeza (verificado | reportado | rumor_descartado — LIC-R8, DL-13).
2. **Jamás sirena:** la plataforma TRADUCE la información oficial y enlaza la fuente — jamás reemplaza al sistema de alerta operativa (DL-13.2, pie de producto: «No es una alerta oficial»).
3. **Jamás ranking:** la difusión no compara nodos, personas ni instituciones (anti-ranking, R5/ADR-036). La cobertura es «X de N», jamás un podio.
4. **Jamás PII:** sin datos personales en título, cuerpo ni metadatos (Ley 25.326 / ADR-027); compuerta anti-PII en cada alta.
5. **El vacío se comunica como vacío (R15):** lo que aún no tiene fuente verificada se comunica como «sin dato / sin instrumento encontrado» — jamás como cero ni como promesa.

## 2. Canales definidos (nada fuera de estos en v1)

| Canal | Qué lleva | Cómo se acredita |
|-------|-----------|------------------|
| **Repo público** | el registro completo: EV por aterrizaje, sellos, compuertas, decisiones | cada PR/merge con su fila de evidencia |
| **Portal público** (RFC-059 #597) | la cara institucional honesta: qué es, cómo funciona, qué cubre y qué NO, servicio informativo y avisos vigentes | el portal REFERENCIA la evidencia, jamás re-acredita |
| **Avisos LIC-R8 por nodo** | comunicación operativa con fuente + fecha + certeza + caducidad; el desmentido se publica CON fuente | sello `comunicacion.aviso_publicado` |

## 3. Reglas de difusión

- **Qué se comunica y cuándo:** cada cierre de slice/épica se comunica con su EV; los hallazgos honestos también se comunican — **incluidos los no-go** (un «no se hace» fundado es comunicación, no fracaso).
- **Plantilla de aviso (campos obligatorios DL-13):** fuente_key · fuente_url (cuando exista) · fecha_corte (YYYY-MM-DD) · certeza (verificado | reportado | rumor_descartado) · caduca_en (obligatoria en avisos de riesgo) · título y cuerpo anti-PII.
- **Caducidad honesta:** el aviso vencido se expone como `caducado` computado en lectura — jamás se borra (ADR-038).

## 4. Comunidad

- **Federaciones semilla** (INAES / RUPEPYS / Dirección ESS San Juan): enlazadas al slice RFC-034 #601 (enlazar jamás copiar). La **convocatoria y firma es solo-DH (externo)**: aquí se documenta el protocolo, no se simula comunidad (R15).
- Sin testimonios de personas ni formularios de contacto en v1 (PII, ADR-027).

## 5. Sin métricas de vanidad

La difusión se acredita con **EV** (evidencia ejecutable), jamás con contadores de alcance, seguidores ni impresiones. No hay perfilado de audiencia (Ley 25.326): la comunicación de la plataforma no segmenta personas.

## Fuera de alcance v1 (declarado en el diseño)

Blog/CMS, redes sociales gestionadas, newsletters, campañas pagas, multi-idioma.
