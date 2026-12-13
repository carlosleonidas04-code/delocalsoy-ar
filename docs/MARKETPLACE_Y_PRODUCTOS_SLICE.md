# Mercado de Proximidad v2 — Iteración 1 (Slice 0 y Slices 1 a 4)

> Contrato funcional, decisiones de alcance y honestidad territorial (R15) para el catálogo unificado del Mercado de Proximidad sobre `main`.

## 1. Slice 0 — Decisiones consolidadas (D-MK-1, D-MK-2, D-MK-6, D-MK-7 / MP-5)

- **Catálogo único (`productos`, D-MK-1 / ADR-085):** todas las ofertas del comerciante viven en el dominio único `productos` (1:N con `activos`). Quedan retirados `/api/merchant-products` y `/api/merchant-products/photos` sin fuentes paralelas de verdad.
- **Esquema simplificado v1 (D-MK-2):** el panel del comerciante gestiona exclusivamente nombre de la oferta (3–120 caracteres), rubro de proximidad, precio opcional en ARS (`parsePrecioArs` en centavos enteros exactos o «Sin cargo» / «Sin precio cargado»), descripción breve sin datos personales, vigencia declarada (`desde` / `hasta`), meses de temporada y vínculo opcional a un activo territorial aprobado.
  - Quedan explícitamente **fuera de alcance en v1** (diferidos a v1.1+ previa validación de esquema y moderación): stock numérico, códigos internos de inventario, variantes, precios promocionales tachados y logística/envíos por producto.
- **Privacidad de fotografías en v1 (D-MK-7 / MP-5):** la carga directa de fotos desde cámara o galería queda oculta/pausada en v1 hasta contar con limpieza automática de ubicación GPS y metadatos en el servidor antes de publicar (v1.1).
- **Titularidad verificada (D-MK-6):**
  - El envío de propuestas al catálogo del servidor (`POST /api/activos/:id/productos`) solo se habilita cuando el comercio reclamado posee titularidad **verificada** (`titularidad_estado === 'verificada'`) y activo vinculado.
  - Comercios reclamados en verificación pendiente pueden preparar borradores únicamente en su dispositivo (`En este dispositivo, sin publicar`) sin simular publicación ni respuestas bidireccionales.

## 2. Slices 1 a 4 — Cliente robusto (MP-1, MP-3, MP-4, MP-6, MP-7)

- **MP-3 — Entrada tolerante de precio en ARS (`parsePrecioArs`):**
  - Campo de texto decimal (`inputMode="decimal"`) tolerante a formato argentino (`1500`, `1.500`, `1.500,50`, `1500,5`, `1500.50`), almacenado siempre en centavos enteros exactos o `null`.
  - Vista previa en vivo debounced a 600 ms con `role="status"` y `aria-live="polite"`; `0` sugiere marcar «Sin cargo»; entradas ambiguas (como `1,500`) piden corregir sin adivinar; montos muy altos piden confirmación explícita.
- **MP-4 — Bandeja local idempotente y segmentada por cuenta:**
  - Almacenamiento aislado por cuenta activa (`delocalsoy_productos_outbox_v1::<clave_cuenta>`), sin mezclar borradores entre cuentas ni almacenar correo o identificadores personales en la clave.
  - Cada borrador conserva su `idempotencyKey` enviada en `Idempotency-Key` y marca de versión base (`baseVersionStamp`), con transiciones declaradas: `En este dispositivo, sin publicar` → `Enviando a revisión…` → `Enviado · en revisión` / `Error al enviar · reintentar` / `Conflicto`.
  - Si el almacenamiento del navegador se llena (`QuotaExceededError`), se informa el error de forma visible preservando lo escrito en pantalla sin pérdida silenciosa.
- **MP-6 — Formularios accesibles:** resumen superior de errores con foco automático al fallar el envío, enlaces directos a cada campo con error, `aria-invalid` y `aria-describedby`.
- **MP-1 y MP-7 — Vitrina MK-1 A–Z y reporte ciudadano con umbral:**
  - La vitrina conserva íntegramente los 4 estados epistémicos reales de MK-1/ADR-036, la cascada **Nodo › Subnodo**, los 15 rubros de proximidad y el orden alfabético fijo A–Z sin ranking por distancia ni pago.
  - Vecinos pueden registrar reportes sobre ofertas o fichas con validación de datos personales y umbral explícito de moderación (**`>= 3` reportes independientes**): **ningún registro se oculta automáticamente por un único reporte**. Mientras el buzón de moderación de Iteración 2 no esté conectado en el servidor, los reportes locales se declaran explícitamente en este dispositivo.

## 3. Alcance de archivos y decisiones diferidas

- Sin modificaciones a `apps/web/src/App.tsx`, `styles.css`, `design/*`, `packages/contracts`, `apps/api/**` ni `firestore.rules`.
- WhatsApp comercial opt-in (`PATCH /api/comercios/:id/canal-whatsapp`, ADR-027), mensajería bidireccional (`/api/comercios/:id/mensajes`), vista del titular con motivo de rechazo (`GET /api/comercios/:id/ofertas`) y cola de moderación por reportes quedan en cola de servidor para Iteración 2.
