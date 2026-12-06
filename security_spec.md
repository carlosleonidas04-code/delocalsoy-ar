# Especificación de Seguridad Firestore — Laboratorio Street View (DELocalSoy.AR)

## 1. Invariantes de Datos (Phase 0)

1. Ningún usuario no autenticado ni sin correo verificado (`email_verified == true`) puede crear, modificar o eliminar perfiles, puntos espaciales o auditorías.
2. Ninguna auditoría espacial (`spatial_audits`) puede crearse sin un punto padre existente o creado atómicamente en `spatial_points` (`existsAfter(...)`).
3. Todo documento creado debe registrar `ownerId == request.auth.uid` y `createdAt == request.time`, ambos inmutables en actualizaciones posteriores.
4. Ningún campo de texto ni arreglo puede exceder los límites de tamaño del blueprint; todo ID de ruta debe cumplir `^[a-zA-Z0-9_\-]+$` (`<= 128` chars).
5. Las consultas `list` sobre `spatial_points` y `spatial_audits` evalúan explícitamente `resource.data` (`PUBLICO` / `'public'` o pertenencia `ownerId == request.auth.uid`).

## 2. Payloads Adversarios ("Dirty Dozen")

1. **Identity Spoofing (Point)**: Crear `spatial_points/p1` con `ownerId: "otro_usuario"`. -> `PERMISSION_DENIED`.
2. **Unverified Email Write**: Crear `spatial_audits/a1` con `email_verified: false`. -> `PERMISSION_DENIED`.
3. **Orphan Audit Write**: Crear `spatial_audits/a1` referenciando `pointId: "inexistente"` sin crear el punto padre en el mismo lote. -> `PERMISSION_DENIED`.
4. **Shadow Field Injection**: Enviar `isAdmin: true` o campo extra `extraField: "x"` al crear/actualizar. -> `PERMISSION_DENIED`.
5. **Path ID Poisoning**: Intentar `get` o `create` en `spatial_points/${'a'.repeat(500)}`. -> `PERMISSION_DENIED`.
6. **Timestamp Forgery**: Enviar `createdAt` distinto de `request.time` al crear o mutar `createdAt` al actualizar. -> `PERMISSION_DENIED`.
7. **Owner Mutation**: Actualizar `spatial_audits/a1` intentando cambiar `ownerId`. -> `PERMISSION_DENIED`.
8. **Score Range Poisoning**: Enviar `compositeScore: 999` o `-10` fuera de `[0, 100]`. -> `PERMISSION_DENIED`.
9. **Unbounded Array / Invalid Element**: Enviar `alignedPillars` con `7` elementos o primer elemento numérico. -> `PERMISSION_DENIED`.
10. **Blanket List Scraping (Private Docs)**: Consultar `spatial_audits` privados de otro usuario. -> `PERMISSION_DENIED`.
11. **Terminal / Hash Tampering**: Enviar `sha256Hash` inválido (`"abc"` en lugar de 64 hex) o modificarlo sin actualizar `updatedAt == request.time`. -> `PERMISSION_DENIED`.
12. **PII / Profile Cross-Read**: Leer `/users/otro_uid` desde un usuario distinto al dueño. -> `PERMISSION_DENIED`.
