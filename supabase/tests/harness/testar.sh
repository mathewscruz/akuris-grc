#!/usr/bin/env bash
# Harness LOCAL — corre ficheiros de teste SQL contra a base criada por aplicar.sh.
# Cada ficheiro corre dentro de BEGIN … ROLLBACK, depois da fixture da pasta dele
# (_fixture.sql, se existir). Passa quando não há erro; falha com RAISE EXCEPTION.
set -uo pipefail

AQUI="$(cd "$(dirname "$0")" && pwd)"
export PGHOST="${PGHOST:-/tmp}" PGPORT="${PGPORT:-54329}" PGUSER="${PGUSER:-postgres}"
DB="${AKURIS_DB_TESTE:-akuris_teste}"
mkdir -p "$AQUI/.saida"

[ "$#" -gt 0 ] || { echo "uso: testar.sh <ficheiro.test.sql>…"; exit 2; }
falhas=0
for t in "$@"; do
  dir="$(cd "$(dirname "$t")" && pwd)"
  corrida="$AQUI/.saida/corrida.sql"
  {
    echo '\set ON_ERROR_STOP 1'
    echo 'BEGIN;'
    [ -f "$dir/_fixture.sql" ] && echo "\\i $dir/_fixture.sql"
    echo "\\i $(cd "$(dirname "$t")" && pwd)/$(basename "$t")"
    echo 'ROLLBACK;'
  } >"$corrida"
  if psql -q -X -d "$DB" -f "$corrida" >"$AQUI/.saida/teste.log" 2>&1; then
    echo "OK    $(basename "$t")"
  else
    echo "FALHA $(basename "$t")"; grep -E "ERROR|FALHOU" "$AQUI/.saida/teste.log" | head -5
    falhas=$((falhas + 1))
  fi
done
[ "$falhas" -eq 0 ]
