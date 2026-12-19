#!/usr/bin/env bash
# WP-2.6 (Ola 2, D-AR-9 ratificada por la DH 2026-12-19): presupuesto de peso
# del chunk de entrada. Mide con gzip -9 el archivo de entrada que index.html
# referencia y falla si supera el tope.
#
# Topes escalonados (D-AR-9): 380 KB ya (que no crezca), 300 KB cuando el
# catálogo salga del chunk, 220 KB con la carga diferida por pantalla y
# 170 KB como meta. El tope vigente se fija con TOPE_KB (abajo).
#
# Uso:
#   presupuesto-peso.sh medir <archivo> <tope_kb>   mide un archivo y compara
#   presupuesto-peso.sh entrada <dir_dist>           imprime la ruta del chunk de entrada
#
# Salidas: 0 = dentro del tope; 1 = supera el tope; 2 = uso mal o archivo faltante.
set -euo pipefail

# Tope vigente del escalonado D-AR-9 (KB, 1 KB = 1024 bytes, medido con gzip -9).
TOPE_KB="${TOPE_KB:-380}"

medir() {
  local archivo="$1" tope_kb="$2" bytes tope_bytes
  if [ ! -f "$archivo" ]; then
    echo "presupuesto-peso: no existe $archivo" >&2
    exit 2
  fi
  bytes=$(gzip -9 -c "$archivo" | wc -c | tr -d ' ')
  tope_bytes=$(( tope_kb * 1024 ))
  echo "presupuesto-peso: $(basename "$archivo") = ${bytes} bytes con gzip -9 (tope ${tope_kb} KB = ${tope_bytes} bytes)"
  if [ "$bytes" -gt "$tope_bytes" ]; then
    echo "presupuesto-peso: SUPERA el tope de ${tope_kb} KB — el chunk de entrada tiene que bajar (D-AR-9, ADR-094)" >&2
    exit 1
  fi
  echo "presupuesto-peso: ok, dentro del tope de ${tope_kb} KB"
}

entrada() {
  local dist="$1" html="$dist/index.html" src
  if [ ! -f "$html" ]; then
    echo "presupuesto-peso: no existe $html (¿falló el build?)" >&2
    exit 2
  fi
  # El chunk de entrada es el module script que index.html referencia.
  src=$(grep -oE '<script[^>]*type="module"[^>]*src="[^"]+"' "$html" \
    | grep -oE 'src="[^"]+"' | head -n 1 | sed -e 's/^src="//' -e 's/"$//')
  if [ -z "$src" ]; then
    echo "presupuesto-peso: index.html no referencia ningún chunk de entrada" >&2
    exit 2
  fi
  case "$src" in
    /*) echo "$dist$src" ;;
    *) echo "$dist/$src" ;;
  esac
}

case "${1:-}" in
  medir) medir "$2" "$3" ;;
  entrada) entrada "$2" ;;
  *)
    echo "uso: $0 medir <archivo> <tope_kb> | entrada <dir_dist>  (TOPE_KB=${TOPE_KB} por defecto)" >&2
    exit 2
    ;;
esac
