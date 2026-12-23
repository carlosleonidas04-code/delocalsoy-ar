#!/usr/bin/env bash
# Alfa (OP-ENV, #944): hace público el puerto de la web y muestra el enlace.
# GitHub puede volverlo privado al reiniciar, por eso se repite cada vez.
set -euo pipefail

if [ -z "${CODESPACE_NAME:-}" ]; then
  echo "Alfa lista en http://127.0.0.1:3000 (sin Codespaces no hay enlace público)."
  exit 0
fi

enlace="https://${CODESPACE_NAME}-3000.${GITHUB_CODESPACES_PORT_FORWARDING_DOMAIN:-app.github.dev}/"
echo
echo "Enlace de la alfa: $enlace"
if gh codespace ports visibility 3000:public -c "$CODESPACE_NAME" > /dev/null 2>&1; then
  echo "Ya es público: abrilo en el celular."
else
  echo "Falta hacerlo público a mano: pestaña PORTS o PUERTOS, fila 3000,"
  echo "Port Visibility, Public."
fi
echo
