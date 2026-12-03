-- OBJE-CAMPUS RFC-006 (#577, épica #531) — revocación global de sesiones:
-- columna session_epoch en usuarios. SIN tabla de sesiones (stateless se
-- conserva): el epoch viaja en el JWT (claim ses) y requireJwt lo compara
-- contra esta columna. POST /api/me/logout-all incrementa el epoch → todo
-- JWT emitido antes queda inválido (401) aunque no haya expirado (TTL 15
-- min, ADR-031). Nace en 1: los tokens sin claim ses (firmados fuera del
-- flujo de login, solo pruebas locales) se tratan como epoch 1.
-- R15: nace sin datos a simular — una columna default, nada más.

ALTER TABLE "usuarios" ADD COLUMN "session_epoch" INTEGER NOT NULL DEFAULT 1;
