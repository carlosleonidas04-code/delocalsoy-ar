#!/usr/bin/env bash
# Alfa (OP-ENV, #944): corre una sola vez, al crear el Codespace. Deja la base
# cargada con la semilla y la web compilada contra la API real.
set -euo pipefail
cd "$(dirname "$0")/../.."

if [ ! -f .env ]; then
  # Los secretos se inventan acá y no salen de este Codespace.
  sed -e "s|^JWT_SECRET=.*|JWT_SECRET=$(openssl rand -hex 32)|" \
    -e "s|^SEGUNDO_PASO_KEY=.*|SEGUNDO_PASO_KEY=$(openssl rand -hex 32)|" \
    -e 's|^VITE_REAL_API=.*|VITE_REAL_API=1|' .env.example > .env
  chmod 600 .env
fi
set -a
# shellcheck disable=SC1091
. ./.env
set +a

# La versión de pnpm la fija package.json: la que trae la imagen no anda con
# Node 20, el mismo de las pruebas del repo.
export COREPACK_ENABLE_DOWNLOAD_PROMPT=0
pnpm() { corepack pnpm "$@"; }
pnpm install --frozen-lockfile
pnpm --filter @delocalsoy/db db:generate
pnpm --filter @delocalsoy/db db:deploy
pnpm --filter @delocalsoy/db db:seed
pnpm --filter @delocalsoy/web exec vite build
