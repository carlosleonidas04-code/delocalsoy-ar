# Slice Frontend — Mercado de Proximidad Verificado, Chat Directo y Panel de Productos Ofrecidos

## Alcance portado a `apps/web/src/`
1. **Mercado de Proximidad (`apps/web/src/components/ComerciosPanel.tsx`, `apps/web/src/lib/marketplaceCatalog.ts`)**
   - Excluye del listado público toda ficha que no cuente con verificación real (`estado_epistemico === 'verified'`), mostrando estado vacío honesto con llamado a registrar/acreditar comercio.
   - Incorpora selector en cascada local **Nodo › Subnodo** exclusivo para el marketplace junto a 15 categorías completas de proximidad y búsqueda alfabética sin ranking.
2. **Canal de comunicación directo ida y vuelta + WhatsApp opt-in (`apps/web/src/components/MarketplaceChatThreadBox.tsx`, `apps/web/src/components/MiComercioPanel.tsx`, `apps/web/src/lib/marketplaceChatStore.ts`)**
   - Chat bidireccional entre vecino y titular del comercio sincronizando mensaje de apertura con `/api/comercios/:id/relay` y lectura de bandejas con `/api/comercios/relay/mios`.
   - Enlace de WhatsApp (`wa.me`) únicamente cuando el comercio otorga consentimiento expreso (`whatsappConsentido`) y con validación anti-PII en mensajes internos.
3. **Panel independiente de productos ofrecidos (`apps/web/src/components/ProductosOfrecidosPanel.tsx`, `apps/web/src/lib/merchantProductsStore.ts`, `apps/web/src/lib/merchantProductImageUpload.ts`, montado con `React.lazy` en `apps/web/src/App.tsx`)**
   - Precios opcionales en ARS sin comparador, control rápido de stock (`-1` / `+1`) y estado de publicación.
   - Carga directa de fotografías únicamente desde galería o cámara del dispositivo (`capture="environment"`), optimizadas en `<canvas>` antes de enviarse a `/api/merchant-products/photos`.
   - 4 bloques de atributos: unidad de venta/medidas/variantes, entrega barrial/retiro/demora, condición/marca/origen local/SKU y especificaciones clave/lote/temporada.

## Artefactos complementarios fuera del alcance frontend de este PR
Conforme a `.github/CODEOWNERS`, `packages/contracts` y las reglas de alcance del monorepo, este PR no modifica raíz del servidor, `apps/api/**` ni `firestore.rules`. Los endpoints complementarios esperados para persistencia multiusuario en servidor quedan documentados para su slice de API/DB correspondiente:
- `POST /api/merchant-products/photos` y `DELETE /api/merchant-products/photos/:filename`
- `GET/POST/PATCH/DELETE /api/merchant-products`
- Hilos bidireccionales y preferencia opt-in de WhatsApp en backend (`GET/POST /api/comercios/:id/mensajes`, `PATCH /api/comercios/:id/canal-whatsapp`)

Hasta tanto esas rutas estén montadas en `apps/api`, los módulos de cliente declaran de forma explícita y honesta el almacenamiento local en dispositivo (`local_device`) como respaldo sin bloquear la interfaz.
