# Harness local de banco (só testes)

Aplica as migrations do repositório num **Postgres 16 simples** (sem Docker, sem
Supabase local) e corre testes SQL de RLS e isolamento entre inquilinos dentro
de `BEGIN … ROLLBACK`.

Não é uma cópia de produção: `auth`, `storage`, `vault`, `cron` e `net` são
stubs mínimos (`bootstrap.sql`), e 47 migrations antigas do Lovable não
reaplicam limpas num banco novo (lista em `linha-de-base-com-erro.txt`). Serve
para provar regras novas, não para medir o esquema inteiro.

## Pré-requisitos

- Binários do Postgres 16 (`initdb`, `pg_ctl`, `psql`).
- Um servidor a correr. Por omissão os scripts usam `PGHOST=/tmp`,
  `PGPORT=54329`, `PGUSER=postgres`:

```bash
initdb -D /tmp/akuris-pg -U postgres -A trust
pg_ctl -D /tmp/akuris-pg -o "-p 54329 -k /tmp" -l /tmp/akuris-pg.log start
```

## Comandos

```bash
bash supabase/tests/harness/aplicar.sh                     # recria a base akuris_teste
bash supabase/tests/harness/testar.sh supabase/tests/consultoria/*.test.sql
npm run test:db                                            # os dois
```

Depois de `aplicar.sh`, `.saida/com-erro.txt` deve ter **só** as migrations de
`linha-de-base-com-erro.txt`. Uma migration nova que apareça lá está partida.

## Escrever um teste

Ficheiros `NN-nome.test.sql` numa pasta com `_fixture.sql` (carregada antes).
Um teste falha com `RAISE EXCEPTION 'FALHOU: …'`; passa quando corre sem erro.
