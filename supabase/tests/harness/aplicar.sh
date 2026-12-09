#!/usr/bin/env bash
# Harness LOCAL — aplica todas as migrations do repositório num Postgres 16 simples.
#
# Cada migration corre instrução a instrução (um erro não aborta o ficheiro) e as
# que tiveram erro são repetidas até não haver progresso: o histórico de produção
# foi aplicado fora de ordem e algumas migrations antigas nunca reaplicam limpas.
# As que ficam com erro vão para .saida/com-erro.txt — compare com a linha de base.
set -uo pipefail

AQUI="$(cd "$(dirname "$0")" && pwd)"
RAIZ="$(cd "$AQUI/../../.." && pwd)"
export PGHOST="${PGHOST:-/tmp}" PGPORT="${PGPORT:-54329}" PGUSER="${PGUSER:-postgres}"
DB="${AKURIS_DB_TESTE:-akuris_teste}"
MIGDIR="${MIGDIR:-$RAIZ/supabase/migrations}"
SAIDA="$AQUI/.saida"
mkdir -p "$SAIDA"

psql -q -d postgres -c "DROP DATABASE IF EXISTS $DB" -c "CREATE DATABASE $DB" >/dev/null 2>&1 \
  || { echo "Não consegui ligar ao Postgres em $PGHOST:$PGPORT (ver LEIAME.md)"; exit 2; }
psql -q -v ON_ERROR_STOP=1 -d "$DB" -f "$AQUI/bootstrap.sql" >"$SAIDA/bootstrap.log" 2>&1 \
  || { echo "bootstrap falhou:"; grep ERROR "$SAIDA/bootstrap.log" | head; exit 1; }
psql -q -d postgres -c "ALTER DATABASE $DB SET search_path TO public, extensions" >/dev/null

aplicar_um() {
  local f="$1" b; b="$(basename "$f")"
  local src="$SAIDA/atual.sql"
  if [ -f "$AQUI/patches/$b.sed" ]; then sed -f "$AQUI/patches/$b.sed" "$f" >"$src"; else cp "$f" "$src"; fi
  # pg_cron / pg_net não existem aqui: o bootstrap cria os esquemas cron/net como stubs.
  sed -i -E 's/^\s*CREATE EXTENSION IF NOT EXISTS (pg_cron|pg_net)\b.*$/-- (harness) &/I' "$src"
  # Transações explícitas no ficheiro: um único objeto em falta (criado em produção
  # fora do histórico) abortava a migration inteira. Aqui cada instrução vale por si.
  sed -i -E 's/^\s*(BEGIN|COMMIT)\s*;\s*$/-- (harness) &/I' "$src"
  psql -q -v ON_ERROR_STOP=0 -d "$DB" -f "$src" >"$SAIDA/mig.log" 2>&1
  if grep -q "ERROR" "$SAIDA/mig.log"; then cp "$SAIDA/mig.log" "$SAIDA/erro_$b.log"; return 1; fi
  return 0
}

ls "$MIGDIR"/*.sql >"$SAIDA/pendentes.txt"
: >"$SAIDA/repetidas.txt"
total=$(wc -l <"$SAIDA/pendentes.txt")
for passo in 1 2 3 4; do
  : >"$SAIDA/proximos.txt"
  [ "$passo" -gt 1 ] && cat "$SAIDA/pendentes.txt" >>"$SAIDA/repetidas.txt"
  while read -r f; do aplicar_um "$f" || echo "$f" >>"$SAIDA/proximos.txt"; done <"$SAIDA/pendentes.txt"
  antes=$(wc -l <"$SAIDA/pendentes.txt"); depois=$(wc -l <"$SAIDA/proximos.txt")
  mv "$SAIDA/proximos.txt" "$SAIDA/pendentes.txt"
  { [ "$depois" -eq 0 ] || [ "$depois" -eq "$antes" ]; } && break
done

# As repetições correm migrations antigas depois das novas e podem repor versões
# antigas de funções/políticas. Reaplica, por ordem, tudo o que vem depois da
# migration mais recente que foi repetida.
ultima_repetida=$(cat "$SAIDA"/repetidas.txt 2>/dev/null | xargs -r -n1 basename | sort | tail -1)
if [ -n "$ultima_repetida" ]; then
  for f in $(ls "$MIGDIR"/*.sql); do
    [[ "$(basename "$f")" > "$ultima_repetida" ]] || continue
    grep -qxF "$f" "$SAIDA/pendentes.txt" && continue
    aplicar_um "$f" || true
  done
fi

: >"$SAIDA/com-erro.txt"
while read -r f; do
  b="$(basename "$f")"
  echo "$b | $(grep -m1 ERROR "$SAIDA/erro_$b.log" | sed 's/.*ERROR: *//')" >>"$SAIDA/com-erro.txt"
done <"$SAIDA/pendentes.txt"
echo "migrations: $total · com erro (ver .saida/com-erro.txt): $(wc -l <"$SAIDA/com-erro.txt")"
