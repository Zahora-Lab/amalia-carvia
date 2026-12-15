#!/usr/bin/env bash
# Ejecuta un comando y, si falla, publica las últimas líneas de su salida como anotación
# de GitHub (visible en la pestaña "Checks" del PR sin abrir los logs).
# Uso: .github/scripts/run.sh "Título" comando [argumentos...]
set -uo pipefail

title="$1"
shift
log="$(mktemp)"

"$@" 2>&1 | tee "$log"
status=${PIPESTATUS[0]}

if [ "$status" -ne 0 ]; then
  summary="$(tail -n 60 "$log" | sed -e 's/%/%25/g' -e 's/\r//g' | awk 'BEGIN { ORS = "%0A" } { print }')"
  echo "::error title=${title} (exit ${status})::${summary}"
fi
rm -f "$log"
exit "$status"
