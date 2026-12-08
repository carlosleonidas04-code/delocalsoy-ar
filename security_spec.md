# Especificación de Seguridad Firestore — DELocalSoy.AR (Plataforma Territorial Unificada)

## 1. Invariantes de Datos (Phase 0)

1. Ningún usuario no autenticado ni sin correo verificado (`email_verified == true`) puede crear, modificar o eliminar perfiles, puntos espaciales, auditorías, reportes territoriales o consultas Relay.
2. Ninguna auditoría espacial (`spatial_audits`) puede crearse sin un punto padre existente o creado atómicamente en `spatial_points` (`existsAfter(...)`).
3. Todo documento creado debe registrar `ownerId == request.auth.uid` y `createdAt == request.time`, ambos inmutables en actualizaciones posteriores.
4. Ningún campo de texto ni arreglo puede exceder los límites de tamaño del blueprint; todo ID de ruta debe cumplir `^[a-zA-Z0-9_\-]+$` (`<= 128` chars).
5. Las consultas `list` sobre `spatial_points`, `spatial_audits`, `territorial_reports` y `session_checkpoints` evalúan explícitamente `resource.data` (`PUBLICO` / `'public'` o pertenencia `ownerId == request.auth.uid`), mientras que `relay_inquiries` solo es legible por su propietario (`ownerId == request.auth.uid`).
6. Los reportes territoriales (`territorial_reports`) inician obligatoriamente en `estado == 'recibido'` y quedan bloqueados ante actualizaciones cuando alcanzan un estado terminal (`'resuelto'` o `'sugerencia_duplicada'`). Las consultas Relay (`relay_inquiries`) inician en `'enviado'` y se bloquean en `'respondido'`. Los checkpoints de sesión (`session_checkpoints`) solo admiten transiciones válidas hacia `'ratificado_r9'` (estado terminal inmutable) y exigen `loteSha256` de 64 hexadecimales.

## 2. Payloads Adversarios ("Dirty Dozen")

1. **Identity Spoofing (Point / Report / Checkpoint)**: Crear `spatial_points/p1`, `territorial_reports/r1` o `session_checkpoints/c1` con `ownerId: "otro_usuario"`. -> `PERMISSION_DENIED`.
2. **Unverified Email Write**: Crear `spatial_audits/a1`, `relay_inquiries/q1` o `session_checkpoints/c1` con `email_verified: false`. -> `PERMISSION_DENIED`.
3. **Orphan Audit Write**: Crear `spatial_audits/a1` referenciando `pointId: "inexistente"` sin crear el punto padre en el mismo lote. -> `PERMISSION_DENIED`.
4. **Shadow Field Injection**: Enviar `isAdmin: true` o campo extra `extraField: "x"` al crear/actualizar cualquier colección. -> `PERMISSION_DENIED`.
5. **Path ID Poisoning**: Intentar `get` o `create` en `territorial_reports/${'a'.repeat(500)}`. -> `PERMISSION_DENIED`.
6. **Timestamp Forgery**: Enviar `createdAt` distinto de `request.time` al crear o mutar `createdAt` al actualizar. -> `PERMISSION_DENIED`.
7. **Owner Mutation**: Actualizar `spatial_audits/a1`, `territorial_reports/r1` o `session_checkpoints/c1` intentando cambiar `ownerId`. -> `PERMISSION_DENIED`.
8. **Score Range Poisoning**: Enviar `compositeScore: 999` o `-10` fuera de `[0, 100]`. -> `PERMISSION_DENIED`.
9. **Unbounded Array / Invalid URL**: Enviar `alignedPillars` con `7` elementos o `prUrl: "javascript:alert(1)"` en `session_checkpoints`. -> `PERMISSION_DENIED`.
10. **Blanket List Scraping (Private Docs / Relay)**: Consultar `spatial_audits` o `session_checkpoints` privados o `relay_inquiries` de otro usuario. -> `PERMISSION_DENIED`.
11. **Terminal State / Hash Tampering**: Enviar `sha256Hash`/`loteSha256` inválido o intentar editar un `territorial_reports` en `'resuelto'` o un `session_checkpoints` en `'ratificado_r9'`. -> `PERMISSION_DENIED`.
12. **Status Shortcutting**: Crear un `territorial_reports` directamente con `estado: 'resuelto'`, un `relay_inquiries` en `'respondido'` o un `session_checkpoints` directamente en `'ratificado_r9'`. -> `PERMISSION_DENIED`.
