#!/usr/bin/env bash
# WP-2.6 (Ola 2, D-AR-9 ratificada por la DH 2026-12-19): presupuesto de peso
# de la primera carga del producto. Mide con gzip -9 el chunk de entrada que
# index.html referencia MÁS los chunks que importa estáticamente (el cierre:
# lo que el navegador pide junto con la entrada antes de cualquier import()
# dinámico) y falla si la suma supera el tope.
#
# WP-2.6b: el CSS de la primera carga (las hojas que index.html referencia
# en <link rel="stylesheet">, que bloquean el primer dibujo) tiene su propio
# tope medido con gzip -9.
#
# Con una sola entrada de Vite el cierre es solo el chunk index-*.js (la
# medición del veedor, EV-248). Cuando el laboratorio pasa a ser una segunda
# entrada (WP-2.4, lab.html), Rollup saca el código compartido a chunks
# compartidos que la entrada importa estáticamente: el cierre los suma y el
# presupuesto sigue midiendo la carga real del producto.
#
# Topes escalonados (D-AR-9): 380 KB (que no crezca), 300 KB cuando el
# catálogo salga del chunk, 220 KB con la carga diferida por pantalla (WP-2.2) y
# 170 KB como meta (vigente desde el WP-2.3a). El tope vigente se fija con TOPE_KB (abajo) o por
# parámetro en `presupuesto` y `medir`. El tope del CSS (WP-2.6b) se fija
# con TOPE_CSS_KB (abajo) o por parámetro en `presupuesto-css`.
#
# Uso:
#   presupuesto-peso.sh medir <archivo> <tope_kb>        mide UN archivo y compara
#   presupuesto-peso.sh entrada <dir_dist>               imprime la ruta del chunk de entrada
#   presupuesto-peso.sh cierre <dir_dist>               imprime el cierre estático (una ruta por línea)
#   presupuesto-peso.sh presupuesto <dir_dist> <tope_kb> mide la suma del cierre y compara
#   presupuesto-peso.sh presupuesto-css <dir_dist> <tope_css_kb> mide el CSS de la primera carga
#
# Salidas: 0 = dentro del tope; 1 = supera el tope; 2 = uso mal o archivo faltante.
set -euo pipefail

# Tope vigente del escalonado D-AR-9 (KB, 1 KB = 1024 bytes, medido con gzip -9).
TOPE_KB="${TOPE_KB:-170}"

# Tope del CSS de la primera carga, WP-2.6b (KB, gzip -9): lo que index.html
# referencia en <link rel="stylesheet"> bloquea el primer dibujo.
TOPE_CSS_KB="${TOPE_CSS_KB:-20}"

medir() {
  local archivo="$1" tope_kb="$2"
  local bytes tope_bytes
  if [ ! -f "$archivo" ]; then
    echo "presupuesto-peso: no existe $archivo" >&2
    exit 2
  fi
  bytes=$(gzip -9 -c "$archivo" | wc -c | tr -d ' ')
  tope_bytes=$(( tope_kb * 1024 ))
  echo "presupuesto-peso: $(basename "$archivo") = ${bytes} bytes con gzip -9 (tope ${tope_kb} KB = ${tope_bytes} bytes)"
  comparar "$bytes" "$tope_bytes" "$tope_kb"
}

comparar() {
  local bytes="$1" tope_bytes="$2" tope_kb="$3"
  if [ "$bytes" -gt "$tope_bytes" ]; then
    echo "presupuesto-peso: SUPERA el tope de ${tope_kb} KB — la primera carga tiene que bajar (D-AR-9, ADR-094)" >&2
    exit 1
  fi
  echo "presupuesto-peso: ok, dentro del tope de ${tope_kb} KB"
}

entrada() {
  local dist="$1" src
  local html="$dist/index.html"
  if [ ! -f "$html" ]; then
    echo "presupuesto-peso: no existe $html (¿falló el build?)" >&2
    exit 2
  fi
  # El chunk de entrada es el primer module script que index.html referencia.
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

# Imports estáticos de un chunk minificado: from"./x.js" e import"./x.js".
# Los import() dinámicos NO cuentan: el navegador los pide después.
deps_estaticas() {
  local archivo="$1"
  { grep -oE 'from"\./[^"]+\.js"' "$archivo" || true; } | sed -e 's/^from"//' -e 's/"$//'
  { grep -oE 'import"\./[^"]+\.js"' "$archivo" || true; } | sed -e 's/^import"//' -e 's/"$//'
}

# Cierre estático: la entrada y, en profundidad, todo lo que importa estáticamente.
cierre() {
  local dist="$1"
  local entrada_file dir actual dep ruta
  entrada_file="$(entrada "$dist")" || exit $?
  dir="$(dirname "$entrada_file")"
  local pendientes=("$entrada_file")
  local vistas="$entrada_file"
  printf '%s\n' "$entrada_file"
  while [ "${#pendientes[@]}" -gt 0 ]; do
    actual="${pendientes[0]}"
    pendientes=("${pendientes[@]:1}")
    while IFS= read -r dep; do
      [ -n "$dep" ] || continue
      ruta="$dir/$dep"
      case "$vistas" in *"$ruta"*) continue ;; esac
      if [ ! -f "$ruta" ]; then
        echo "presupuesto-peso: el cierre referencia un chunk inexistente: $ruta" >&2
        exit 2
      fi
      vistas="$vistas"$'\n'"$ruta"
      printf '%s\n' "$ruta"
      pendientes+=("$ruta")
    done < <(deps_estaticas "$actual")
  done
}

presupuesto() {
  local dist="$1" tope_kb="$2"
  local total=0 bytes f tope_bytes
  echo "presupuesto-peso: cierre estático de index.html (entrada + imports estáticos, gzip -9 por archivo):"
  local lista
  lista="$(cierre "$dist")" || exit $?
  while IFS= read -r f; do
    bytes=$(gzip -9 -c "$f" | wc -c | tr -d ' ')
    total=$(( total + bytes ))
    echo "  $(basename "$f"): ${bytes} bytes gzip -9"
  done <<< "$lista"
  tope_bytes=$(( tope_kb * 1024 ))
  echo "presupuesto-peso: primera carga = ${total} bytes con gzip -9 (tope ${tope_kb} KB = ${tope_bytes} bytes)"
  comparar "$total" "$tope_bytes" "$tope_kb"
}

# Hojas de estilo de la primera carga: los <link rel="stylesheet"> de index.html.
hojas() {
  local dist="$1"
  local lista href ruta
  local html="$dist/index.html"
  if [ ! -f "$html" ]; then
    echo "presupuesto-peso: no existe $html (¿falló el build?)" >&2
    exit 2
  fi
  lista=$(grep -oE '<link[^>]*rel="stylesheet"[^>]*href="[^"]+"' "$html" \
    | grep -oE 'href="[^"]+"' | sed -e 's/^href="//' -e 's/"$//')
  if [ -z "$lista" ]; then
    echo "presupuesto-peso: index.html no referencia ninguna hoja de estilos" >&2
    exit 2
  fi
  while IFS= read -r href; do
    [ -n "$href" ] || continue
    case "$href" in
      /*) ruta="$dist$href" ;;
      *) ruta="$dist/$href" ;;
    esac
    if [ ! -f "$ruta" ]; then
      echo "presupuesto-peso: la hoja referenciada no existe: $ruta" >&2
      exit 2
    fi
    printf '%s\n' "$ruta"
  done <<< "$lista"
}

# Presupuesto del CSS de la primera carga (WP-2.6b): la suma con gzip -9 de
# las hojas que index.html referencia en <link rel="stylesheet">.
presupuesto_css() {
  local dist="$1" tope_kb="$2"
  local total=0 bytes f tope_bytes
  echo "presupuesto-peso: CSS de la primera carga (hojas de index.html, gzip -9 por archivo):"
  local lista
  lista="$(hojas "$dist")" || exit $?
  while IFS= read -r f; do
    bytes=$(gzip -9 -c "$f" | wc -c | tr -d ' ')
    total=$(( total + bytes ))
    echo "  $(basename "$f"): ${bytes} bytes gzip -9"
  done <<< "$lista"
  tope_bytes=$(( tope_kb * 1024 ))
  echo "presupuesto-peso: CSS de la primera carga = ${total} bytes con gzip -9 (tope ${tope_kb} KB = ${tope_bytes} bytes)"
  comparar "$total" "$tope_bytes" "$tope_kb"
}

case "${1:-}" in
  medir) medir "$2" "$3" ;;
  entrada) entrada "$2" ;;
  cierre) cierre "$2" ;;
  presupuesto) presupuesto "$2" "$3" ;;
  presupuesto-css) presupuesto_css "$2" "$3" ;;
  *)
    echo "uso: $0 medir <archivo> <tope_kb> | entrada <dir_dist> | cierre <dir_dist> | presupuesto <dir_dist> <tope_kb> | presupuesto-css <dir_dist> <tope_css_kb>  (TOPE_KB=${TOPE_KB}, TOPE_CSS_KB=${TOPE_CSS_KB} por defecto)" >&2
    exit 2
    ;;
esac
