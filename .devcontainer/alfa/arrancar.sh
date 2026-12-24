#!/usr/bin/env bash
# Alfa (OP-ENV, #944): corre cada vez que el Codespace se prende. Arranca la
# API, el worker y la web, espera a que contesten y publica el enlace. Se
# puede repetir a mano: primero frena lo que haya quedado andando.
set -euo pipefail
cd "$(dirname "$0")/../.."
REGISTROS=/tmp/alfa
mkdir -p "$REGISTROS"
set -a
# shellcheck disable=SC1091
. ./.env
set +a

for pid in "$REGISTROS"/*.pid; do
  [ -e "$pid" ] || continue
  kill -- "-$(cat "$pid")" 2> /dev/null || true
  rm -f "$pid"
done

# Cada proceso queda en su propio grupo y, si se cae, vuelve a arrancar. El
# enlace queda abierto a internet: los procesos no reciben el permiso de
# GitHub que trae el Codespace.
sostener() {
  local nombre=$1
  shift
  setsid nohup env -u GITHUB_TOKEN -u GITHUB_CODESPACE_TOKEN bash -c 'while true; do "$@"; echo "se cortó: arranca de nuevo"; sleep 2; done' _ "$@" \
    >> "$REGISTROS/$nombre.log" 2>&1 < /dev/null &
  echo $! > "$REGISTROS/$nombre.pid"
}

sostener api corepack pnpm --filter @delocalsoy/api exec tsx src/server.ts
sostener worker corepack pnpm --filter @delocalsoy/worker exec tsx src/index.ts
ALLOWED_HOSTS=true sostener web corepack pnpm --filter @delocalsoy/web exec vite preview --port 3000 --strictPort

# La respuesta pasa por la web y llega a la API, la base y Redis: es el mismo
# camino que hace un celular.
for _ in $(seq 1 60); do
  salud=$(curl -s --max-time 3 http://127.0.0.1:3000/api/health || true)
  case "$salud" in
    *'"status":"ok"'*'"mode":"real"'*'"redis":"ok"'*)
      bash .devcontainer/alfa/enlace.sh
      exit 0
      ;;
  esac
  sleep 2
done
echo "La alfa no arrancó. Última respuesta: ${salud:-ninguna}"
tail -n 15 "$REGISTROS"/*.log
exit 1
