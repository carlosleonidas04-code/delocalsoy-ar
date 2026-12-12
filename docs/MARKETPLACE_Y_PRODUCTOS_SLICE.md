# Corrección PR #994 — Mercado de Proximidad MK-1, Honestidad R15 y Decisiones DH

## 1. Restauración de la vitrina MK-1 (#243) y ADR-036
- `apps/web/src/components/ComerciosPanel.tsx` preserva íntegramente el docblock MK-1/ADR-036 y muestra **todos los estados epistémicos reales** (`verified`, `community_validated`, `pending`) con sus chips honestos visibles, además de separar `synthetic_demo` bajo `SYNTHETIC_MODE_WARNING_TEXT`.
- Se mantienen intactos `<ComercioRelayForm />` (canal MK-4a acreditado), `<ReclamarTitularidad />`, `<OfertasPanel />` y `<MiComercioPanel />` (`GET /api/comercios/relay/mios` con `TEXTO_CANAL_UNA_VIA`).
- Sobre la vitrina MK-1 se suma la barra desplegable en cascada **Nodo › Subnodo** exclusiva del Mercado de Proximidad, los 15 rubros de proximidad y búsqueda alfabética sin ranking.

## 2. Honestidad R15 sobre lo que vive solo en el dispositivo
- **Productos ofrecidos (`ProductosOfrecidosPanel.tsx`, `merchantProductsStore.ts`, `merchantProductImageUpload.ts`):** mientras el servidor no responda `200 OK` en `/api/merchant-products`, la interfaz declara de forma prominente y permanente **`En este dispositivo, no publicado`**.
- Ningún borrador local puede quedar marcado ni mostrarse como `publicado` (`getEstadoPublicacionVisible` fuerza `'En este dispositivo, no publicado'`, el botón de publicar se oculta y la opción `'publicado'` del formulario queda deshabilitada cuando no hay servidor conectado).
- **Mensajería:** se eliminó el almacenamiento local que simulaba respuestas bidireccionales; el canal activo vuelve a ser estrictamente MK-4a (`POST /api/comercios/:id/relay` + `GET /api/comercios/relay/mios`).

## 3. Propuesta para veredicto DH — WhatsApp comercial opt-in (`wa.me`) frente a ADR-027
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

## 5. Endpoints complementarios pendientes de slice backend
- `GET/POST/PATCH/DELETE /api/merchant-products`
- `POST /api/merchant-products/photos` y `DELETE /api/merchant-products/photos/:filename`
- `GET/POST /api/comercios/:id/mensajes` (mensajería bidireccional por plataforma) y `PATCH /api/comercios/:id/canal-whatsapp` (sujeto a veredicto DH).
