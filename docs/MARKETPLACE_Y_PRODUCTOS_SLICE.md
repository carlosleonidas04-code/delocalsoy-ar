# Corrección PR #994 — Mercado de Proximidad MK-1, Honestidad R15 y Decisiones DH

## 1. Restauración de la vitrina MK-1 (#243) y ADR-036
- `apps/web/src/components/ComerciosPanel.tsx` preserva íntegramente el docblock MK-1/ADR-036 y muestra **todos los estados epistémicos reales** (`verified`, `community_validated`, `pending`) con sus chips honestos visibles, además de separar `synthetic_demo` bajo `SYNTHETIC_MODE_WARNING_TEXT`.
- Se mantienen intactos `<ComercioRelayForm />` (canal MK-4a acreditado), `<ReclamarTitularidad />`, `<OfertasPanel />` y `<MiComercioPanel />` (`GET /api/comercios/relay/mios` con `TEXTO_CANAL_UNA_VIA`).
- Sobre la vitrina MK-1 se suma la barra desplegable en cascada **Nodo › Subnodo** exclusiva del Mercado de Proximidad, los 15 rubros de proximidad y búsqueda alfabética sin ranking.

## 2. Honestidad R15 sobre lo que vive solo en el dispositivo

> **Retirado por el 5.8, parte B (EV-365):** «Productos ofrecidos» ya no existe, y el §4 tampoco vale. Las ofertas se cargan en «Mis ofertas», contra el servidor.

- **Productos ofrecidos (`ProductosOfrecidosPanel.tsx`, `merchantProductsStore.ts`, `merchantProductImageUpload.ts`):** mientras el servidor no responda `200 OK` en `/api/merchant-products`, la interfaz declara de forma prominente y permanente **`En este dispositivo, no publicado`**.
- Ningún borrador local puede quedar marcado ni mostrarse como `publicado` (`getEstadoPublicacionVisible` fuerza `'En este dispositivo, no publicado'`, el botón de publicar se oculta y la opción `'publicado'` del formulario queda deshabilitada cuando no hay servidor conectado).
- **Mensajería:** se eliminó el almacenamiento local que simulaba respuestas bidireccionales; el canal activo vuelve a ser estrictamente MK-4a (`POST /api/comercios/:id/relay` + `GET /api/comercios/relay/mios`).

## 3. Propuesta para veredicto DH — WhatsApp comercial opt-in (`wa.me`) frente a ADR-027

> **Resuelta por ADR-095 (D-MA-6), 23-dic-2026:** se adopta. El comercio comprobado elige si muestra su WhatsApp y lo puede sacar cuando quiera.

Con el fin de someterlo a decisión expresa de la DH **antes** de implementarlo en producción, este slice retira cualquier enlace `wa.me` o teléfono comercial del código y deja documentado el contrato propuesto:
1. **Consentimiento expreso (opt-in):** el titular verificado (`titularidad_estado === 'verificada'`) elige de forma no pre-marcada publicar un número comercial en `PATCH /api/comercios/:id/canal-whatsapp`.
2. **Normalización y resguardo:** el servidor valida formato E.164 argentino (`549...`) sin mezclar el teléfono con el identificador personal del titular (Ley 25.326 / ADR-027).
3. **Revocación del consentimiento:** cuando el titular desmarca la opción o revoca su consentimiento:
   - La ficha pública **deja de mostrar inmediatamente** el enlace `wa.me` en el mismo ciclo de lectura.
   - El servidor elimina/desvincula el número comercial activo en el registro operativo, emite un sello append-only de evento (`comercio.canal_whatsapp_revocado`, sin almacenar el número saliente en el log) y la comunicación con vecinos continúa por el buzón MK-4a de la plataforma.

## 4. Alcance del montaje en `apps/web/src/App.tsx` (mandato DH expreso)
- Se agregan únicamente **2 bloques** sobre `main`:
  1. Un `React.lazy` para `ProductosOfrecidosPanel` (0 bytes agregados al chunk inicial ciudadano).
  2. Un único montaje `<ProductosOfrecidosPanel dataSource={defaultDataSource} />` debajo de `<ComerciosPanel />` bajo la vista `destinoIA === 'mas'`.
- No se modifican `NavDestinos`, `navegacionIA.ts`, `styles.css`, `design/*`, `packages/contracts`, `apps/api/**`, `firestore.rules` ni archivos raíz.

## 5. Endpoints complementarios — DEROGADA (ADR-085, DH 2026-12-13)

> **Esta sección quedó sin efecto por ADR-085:** las ofertas del comerciante viven en el dominio `productos` (1:N con `activos`, MK-3b). No se construye `/api/merchant-products` ni rutas de fotos paralelas: un solo catálogo, una sola moderación, un solo historial (MK-0 §1.3, lección #161; auditoría MERCADO-DISENO-ROBUSTO v1 H1-H3).
>
> En cola de servidor para las ofertas (iteración 2 del plan robustecido): `GET /api/comercios/:id/ofertas` para el titular (todos los estados con motivo, H26), `?comercio=` en `GET /api/productos`, disponibilidad declarada con `PATCH /productos/:id/disponibilidad` (D-MK-4, sello por cambio de estado) e idempotencia del POST de alta. La mensajería bidireccional (`/api/comercios/:id/mensajes`) y el canal WhatsApp opt-in (`PATCH /api/comercios/:id/canal-whatsapp`, ADR-027) siguen sujetos a veredicto DH de la cola S1-S8.
