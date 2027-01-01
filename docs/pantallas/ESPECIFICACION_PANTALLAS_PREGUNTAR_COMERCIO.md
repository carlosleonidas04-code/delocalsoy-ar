# Especificación de pantallas: Preguntar y Mi comercio (solo diseño)

Estado: diseño. Fecha original 2026-12-09 · Revisión 2026-12-10 (sesión 1 del acople Claude, docs-only). Implementación posterior al go/no-go del 30/12 (decisión del DH del 8-dic). Canvas "territorio", tableros Preguntar, Respuesta, Abstencion, MiComercio, Reclamar, Mensajes. No toca App.tsx ni contratos.

**Actualización, 23-dic-2026:** la DH aprobó las pantallas de «Mi comercio» (§B), que ahora son 10. Los textos exactos y el comportamiento están en `FICHAS_PANTALLAS_MI_COMERCIO.md`; donde difieren, vale esa ficha. Las de «Preguntar» (§A) siguen como están acá.

> PROPUESTO el 1-ene-2027, vale con la firma de la DH: la barra pasa a ser Mi lugar · Mapa · Reportar · Mercado · Más; Portal y Preguntar van en «Más» (`FICHA_BARRA_INFERIOR_Y_MAS.md`).

## Navegación vigente (tras #950, veredicto DH 11/12)
Barra de 5 pares: Inicio · Mapa · Preguntar · Más · Portal, con Reportar como ACCION_PRIMARIA de TopBarHeader. «Preguntar» es un par de la barra; «Mi comercio» cuelga de Más.

## Aclaración sobre "Portal"
En el repo, `#portal` es `PortalPanel`: la cara institucional honesta (qué es, estados, módulos vacíos declarados, avisos con fuente). NO es un portal de comercio. Es el 5.º par de la barra. El flujo del titular de un comercio se diseñó como **"Mi comercio"**, colgado de Más. El diseño del Portal institucional está en su propia spec.

## A. Preguntar (3 pantallas)
| Pantalla | Qué muestra | Endpoint |
|---|---|---|
| Preguntar | Campo de 3 a 300 letras, tema opcional (n1), aviso anti-PII, lista pública de consultas recientes sin ranking | POST /api/nodos/:key/ask; GET /api/asistente/consultas |
| Respuesta con fuente | Tres bloques: "Lo que encontramos" (dato + fuente abrible con fecha), "Qué podría significar" (interpretación), "Qué podés hacer" (sugerencia). Cobertura en lenguaje llano ("2 de 2 datos tienen fuente"), revisión humana pendiente/hecha, aviso "herramienta, no persona" | POST /consultas/:id/respuestas (≥1 cita a fuente_autorizada versionada); /api/fuentes |
| Sin respuesta: te derivamos | Abstención honesta, referente visible a quien derivar, persona responsable visible, sin citas | respuesta tipo "abstencion" (deriva obligatoria, sin citas); estado `sin_salida` |

Reglas: ADR-079 (citas o abstención, responsable humano visible), ADR-027 (sin PII), R15 (en llano: sin dato se dice «sin dato», nunca se muestra como cero).
Para retirar de PreguntarDestino.tsx: jerga visible ("null honesto", "dominio crudo") en `dominioHumano`, `textoCobertura`, `textoSinFragmentos`.

## B. Mi comercio (3 pantallas)
| Pantalla | Qué muestra | Endpoint |
|---|---|---|
| Mi comercio | Estado de titularidad, cómo atiende, habilitación, productos, mensajes nuevos | PATCH /api/comercios/:id; PATCH /:id/habilitacion; POST /activos/:id/productos; PATCH /productos/:id |
| Reclamar mi comercio | Método (expediente o CUIT), número guardado solo como huella, consentimiento sin tildar, opción de desistir | POST /api/comercios/:id/titular |
| Mensajes de vecinos | Bandeja del titular, sin datos de contacto del vecino | GET /relay/mios; GET /:id/relay |

Reglas: habilitación con justificación pública ≥10 letras; precios sin orden ni comparación; moderación de estados de producto no es del vecino ni del comercio.

## C. Brechas y decisiones para Vibe/DH
1. **Barra de 5 pares (resuelta en #950)**: queda la exigencia de **medir touch targets en celular real** para OP-R3: texto ≥14 px y objetivo ≥44 px en cada par, con atención a «Preguntar», y que Reportar (acción primaria) no desplace ningún par. Los tableros son referencia visual; la medición válida es la del dispositivo.
2. La edición de atributos requiere titular verificado; falta definir el aviso mientras está "reclamada" sin verificar.
3. Falta un endpoint para listar los comercios que reclamó una misma persona (Mi comercio asume uno).
4. Los mensajes no tienen respuesta dentro de la app (v1 sin chat ni pagos).
5. JWT de 15 min y límite de 10 req/min pueden cortar el reclamo o la pregunta: definir mensaje de reintento.
6. Los tableros de Cuidados/Horas/Fortalezas (canvas social) no llevan barra propia: se llega por las entradas Sociales de Más, con Más como par activo; sus enlaces internos que hoy quedan como «#» se resuelven al implementar.

## D. Secuencia sugerida post 30/12
Preguntar (ya existe la base) → Respuesta/Abstención → Mi comercio → Reclamar → Mensajes.
