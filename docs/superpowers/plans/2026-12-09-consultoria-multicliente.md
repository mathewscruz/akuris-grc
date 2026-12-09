# Modo Consultoria (multicliente / plano Partner) — Plano de implementação

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Uma consultoria no plano Partner cria espaços de cliente, entra neles com a sua equipa e usa todos os módulos; a equipa Akuris faz a virada de um espaço para conta B2B.

**Architecture:** "Entrar no cliente" troca `profiles.empresa_id` (e papel/perfil de permissão) por uma única RPC validada; todas as RLS e edge functions existentes passam a obedecer sem alteração. Plano, créditos, assentos e licença de um espaço resolvem-se pela empresa "pagadora" (`coalesce(consultoria_id, id)`). Avisos resolvem destinatários por uma função comum que inclui consultores com acesso.

**Tech Stack:** Postgres/Supabase (migrations versionadas, RLS, SECURITY DEFINER), Deno edge functions, React 18 + TS + Vite + shadcn/ui + React Query, Vitest.

**Spec:** `docs/superpowers/specs/2026-12-09-consultoria-multicliente-design.md`

## Global Constraints

- Nunca alterar a semântica de `get_user_empresa_id()` nem reescrever políticas RLS existentes; só acrescentar.
- Migrations novas: `supabase/migrations/2026121X######_<nome>.sql`, aditivas e idempotentes (`IF NOT EXISTS`, `CREATE OR REPLACE`, `DROP POLICY IF EXISTS` antes de `CREATE POLICY`), com bloco `DO $$ … RAISE EXCEPTION` de guarda no fim, no estilo de `20260821220000_canal_consultoria_multicliente.sql`.
- Toda RPC nova: `SECURITY DEFINER`, `SET search_path TO 'public', 'pg_temp'`, `REVOKE … FROM PUBLIC, anon`, `GRANT EXECUTE … TO authenticated`, exige `public.has_valid_mfa_session()`; recusa com `ERRCODE = '42501'`.
- Empresas que não são consultoria nem espaço: comportamento **idêntico** ao atual em créditos, assentos, licença, módulos e avisos.
- Plano Partner: `codigo = 'partner'`, nome `Partner`, `preco_mensal = 0`, `preco_anual = 0`, `creditos_franquia = 0`, `permite_espacos_cliente = true`, fora de qualquer oferta pública.
- AGENTS.md: permissões só por perfis de permissão; ferramentas da equipa Akuris só no `/admin-akuris`; todo DataTable com Export; progresso/indicadores só medidos; botões de gravar com `loading`.
- Textos de UI em pt-BR **e** nas outras línguas do catálogo (o teste `chave-de-traducao-existe` / paridade i18n tem de passar).
- Código novo passa lint limpo (SECURITY.md) e não acrescenta falhas à suíte. Linha de base em `main` (a1ac05f): **26 testes já falham** (lista em `/tmp`, ver Task 1, Step 1) — esse número não pode subir.
- `npm ci` falha (lockfile dessincronizado) e `xlsx` vem de `cdn.sheetjs.com` (bloqueado no ambiente cloud): instalar como o CI (`npm install --legacy-peer-deps` + `@testing-library/dom@^10 --no-save`); no cloud, trocar `xlsx` temporariamente para `0.18.5` só para instalar e **restaurar `package.json`/`package-lock.json` antes de qualquer commit**.

## Review Focus

1. **Consultor ainda "dentro" de um espaço quando perde o acesso** (removido da equipa, espaço arquivado, virada, consultoria suspensa): no pedido seguinte já não pode ler nem gravar nada do espaço — é devolvido à casa. Teste em Task 3 e Task 8.
2. **Admin de inquilino tenta mudar `empresa_id`/`consultoria_id`/`plano_id` por UPDATE direto** (perfil próprio, perfil alheio, a própria empresa): recusado. Teste em Task 2 e Task 3.
3. **Consultor dentro de um espaço tenta criar utilizadores** (convidar alguém do cliente): recusado — espaços não têm utilizadores próprios. Teste em Task 4.
4. **Duas abas abertas, troca de cliente numa delas**: a outra recarrega antes de gravar no cliente errado. Teste em Task 10.
5. **Aviso de um espaço quando nenhum consultor está lá dentro** (e o admin da consultoria está noutro espaço): chega na mesma aos admins da consultoria e aos consultores atribuídos; clicar troca para o espaço certo. Testes em Task 6 e Task 12.

---

## Etapa 0 — Base de testes do banco

### Task 1: Harness local de Postgres para testar RLS de verdade

Hoje não há como provar isolamento entre inquilinos sem um Supabase local (Docker). O harness aplica as 544 migrations num Postgres 16 simples, com esquemas `auth`/`storage`/`vault`/`cron`/`net` mínimos, e corre ficheiros de teste SQL dentro de `BEGIN … ROLLBACK`.

**Files:**
- Create: `supabase/tests/harness/bootstrap.sql` — papéis `anon/authenticated/service_role/authenticator`, esquema `extensions` (pgcrypto, uuid-ossp, pg_trgm, unaccent, citext), `auth.users` + `auth.uid()/jwt()/role()/email()` lendo `request.jwt.claims`, `storage.buckets/objects` + `foldername/filename/extension`, `vault.secrets` + `decrypted_secrets` + `create_secret`, esquemas `cron` (`job`, `schedule`, `unschedule`, `alter_job`) e `net` (`http_post`, `http_get`) como stubs, publicação `supabase_realtime`, e o utilizador seed `665e71d9-a3ef-49d2-adfa-10e73c631bbf` / `henrique.mathews@gmail.com` (referido por uma migration de dados).
- Create: `supabase/tests/harness/patches/20250722161820_82c8d5f7-9fb6-4084-bad8-42f450d50d18.sql.sed` — troca `ALTER TABLE public.profiles ALTER COLUMN role TYPE public.user_role USING role::text::public.user_role;` por `ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS role public.user_role NOT NULL DEFAULT 'user';` (a migration original não reaplica num banco limpo — é a mesma falha que quebra os Preview Branches do Supabase).
- Create: `supabase/tests/harness/aplicar.sh` — `aplicar.sh [db]`: recria a base, corre bootstrap, aplica cada migration por ordem **instrução a instrução** (`ON_ERROR_STOP=0`, comentando `CREATE EXTENSION … pg_cron|pg_net`), repete as que tiveram erro até não haver progresso (o histórico de produção foi aplicado fora de ordem), escreve as que ficaram com erro em `supabase/tests/harness/.saida/com-erro.txt`.
- Create: `supabase/tests/harness/testar.sh` — `testar.sh <ficheiro.sql>…`: para cada ficheiro, `psql -v ON_ERROR_STOP=1 -1` com `\i supabase/tests/consultoria/_fixture.sql` antes e `ROLLBACK` no fim; imprime `OK <ficheiro>` ou o erro e sai com código ≠ 0.
- Create: `supabase/tests/harness/LEIAME.md` — pré-requisitos (binários Postgres 16, `PGHOST/PGPORT`), comandos, e que isto é **só local** (não espelha produção a 100%).
- Modify: `package.json` — script `"test:db": "bash supabase/tests/harness/aplicar.sh && bash supabase/tests/harness/testar.sh supabase/tests/consultoria/*.test.sql"`.
- Modify: `.gitignore` — `supabase/tests/harness/.saida/`.

**Interfaces:**
- Produces: `PGHOST`, `PGPORT`, `PGUSER=postgres`, base `akuris_teste`; ficheiros de teste em `supabase/tests/consultoria/NN-nome.test.sql` que assumem a fixture carregada e terminam sem erro quando passam (falha = `RAISE EXCEPTION 'FALHOU: …'`).

- [ ] **Step 1: Registar a linha de base da suíte Vitest em `main`**

Run: `CI=1 npx vitest run --reporter=dot 2>&1 | grep -E "Test Files|Tests "`
Expected: `26 failed` em Tests. Guardar a lista (`grep FAIL`) em `/tmp/base-falhas.txt`.

- [ ] **Step 2: Escrever bootstrap, patch e `aplicar.sh`**

- [ ] **Step 3: Aplicar e verificar o esquema resultante**

Run: `bash supabase/tests/harness/aplicar.sh && psql -d akuris_teste -tAc "select count(*) from pg_policies where schemaname='public'"`
Expected: ≥ 800 políticas; `\df public.get_user_empresa_id`, `has_valid_mfa_session`, `modulos_da_empresa`, `consume_ai_credit_idempotente`, `check_company_user_limit`, `criar_notificacao`, `provision_user_registration` existem.

- [ ] **Step 4: Commit**

```bash
git add supabase/tests/harness package.json .gitignore
git commit -m "test(db): harness local para provar RLS e isolamento entre inquilinos"
```

---

## Etapa 1 — Banco de dados

Fixture partilhada (criada na Task 2, usada por todas as seguintes) — `supabase/tests/consultoria/_fixture.sql`:

| Id (prefixo) | O quê |
|---|---|
| `c0…01` | Consultoria **C**, plano Partner, `limite_espacos_cliente = 2` |
| `c0…11`, `c0…12` | Espaços **E1**, **E2** de C |
| `d0…01` / `d0…11` | Consultoria **D** (Partner) / espaço **F1** de D |
| `b0…01` | Empresa B2B **B** (plano não-Partner) |
| `c0…a1` | `adminC` — admin de C |
| `c0…a2` | `consC` — user de C, com acesso só a E1 (papel `user`) |
| `d0…a1` | `adminD` — admin de D |
| `b0…a1` | `adminB` — admin de B |

Mais a função de teste `pg_temp.como(p_user uuid)`: define `request.jwt.claims` (`sub`, `role=authenticated`, `session_id`), garante linha em `mfa_sessions` válida para essa sessão, e faz `SET LOCAL ROLE authenticated`. `pg_temp.como_postgres()` volta a `RESET ROLE`.

### Task 2: Plano Partner, colunas de consultoria e guarda dos campos comerciais

**Files:**
- Create: `supabase/migrations/20261210100000_consultoria_partner_e_espacos.sql`
- Create: `supabase/tests/consultoria/_fixture.sql`
- Test: `supabase/tests/consultoria/01-modelo.test.sql`

**Interfaces:**
- Produces:
  - `planos.permite_espacos_cliente boolean NOT NULL DEFAULT false`; linha Partner (ver Global Constraints), inserida por `codigo` com `ON CONFLICT DO NOTHING`.
  - `empresas.consultoria_id uuid NULL REFERENCES empresas(id)`, `empresas.limite_espacos_cliente integer NOT NULL DEFAULT 0`, `empresas.espaco_arquivado_em timestamptz NULL`; índice em `consultoria_id`.
  - `public.e_consultoria(p_empresa uuid) returns boolean` — plano da empresa tem `permite_espacos_cliente`.
  - `public.empresa_pagadora(p_empresa uuid) returns uuid` — `coalesce(consultoria_id, id)`; STABLE, SECURITY DEFINER.
  - Trigger `trg_empresas_consultoria_valida` (BEFORE INSERT/UPDATE): espaço não pode ter espaços; `consultoria_id` tem de apontar para empresa com `e_consultoria = true` quando muda.
  - Trigger `trg_empresas_campos_comerciais` (BEFORE UPDATE): quando `current_user IN ('authenticated', 'anon')` (UPDATE direto vindo do cliente) e não `is_super_admin()`, recusa (`42501`) mudanças em `plano_id`, `plano_restringe_modulos`, `status_licenca`, `data_inicio_trial`, `data_inicio_assinatura`, `data_fim_assinatura`, `creditos_consumidos`, `consultoria_id`, `limite_espacos_cliente`, `espaco_arquivado_em`. Funções `SECURITY DEFINER` (débito de créditos, RPCs desta feature, crons) correm como dono e passam. A função do trigger **não** pode ser `SECURITY DEFINER`, senão `current_user` deixa de distinguir.
  - `consultoria_acessos (id, user_id uuid NOT NULL, empresa_id uuid NOT NULL REFERENCES empresas ON DELETE CASCADE, role user_role NOT NULL CHECK (role <> 'super_admin'), permission_profile_id uuid NULL REFERENCES permission_profiles, concedido_por uuid, created_at)`, UNIQUE (`user_id`,`empresa_id`); RLS ligada, **sem** políticas de escrita (só RPCs escrevem); SELECT: `user_id = auth.uid()` ou admin da consultoria dona do espaço; política RESTRICTIVE de MFA.

- [ ] **Step 1: Escrever a fixture e o teste que falha**

`01-modelo.test.sql` prova:
- `e_consultoria(C) = true`, `e_consultoria(B) = false`, `empresa_pagadora(E1) = C`, `empresa_pagadora(B) = B`.
- Inserir espaço com `consultoria_id = B` (não-Partner) → erro.
- Inserir espaço com `consultoria_id = E1` (espaço) → erro.
- `como(adminB)`: `UPDATE empresas SET plano_id = <Partner> WHERE id = B` → erro 42501; idem `creditos_consumidos = 0`, `status_licenca = 'ativa'`, `consultoria_id = C`.
- `como(adminB)`: `UPDATE empresas SET nome = 'B2' WHERE id = B` → funciona (campos não comerciais continuam editáveis).
- `como(adminB)`: `INSERT INTO consultoria_acessos …` → erro.

- [ ] **Step 2: Correr e ver falhar**

Run: `bash supabase/tests/harness/aplicar.sh && bash supabase/tests/harness/testar.sh supabase/tests/consultoria/01-modelo.test.sql`
Expected: FAIL (função `e_consultoria` não existe).

- [ ] **Step 3: Escrever a migration**

- [ ] **Step 4: Correr e ver passar; confirmar que nada mais mudou**

Run: o mesmo comando. Expected: `OK 01-modelo.test.sql`; `.saida/com-erro.txt` igual ao da Task 1 (a migration nova não aparece lá).

- [ ] **Step 5: Commit** — `feat(db): plano Partner, espaços de cliente e guarda dos campos comerciais`

### Task 3: Entrar e sair de um espaço (`entrar_empresa`)

**Files:**
- Create: `supabase/migrations/20261210110000_consultoria_entrar_empresa.sql`
- Test: `supabase/tests/consultoria/02-entrar.test.sql`

**Interfaces:**
- Consumes: Task 2.
- Produces:
  - `profiles.empresa_origem_id uuid NULL`, `profiles.role_origem user_role NULL`, `profiles.permission_profile_origem_id uuid NULL` — preenchidas ao sair de casa, limpas ao voltar.
  - `public.empresa_casa(p_user uuid) returns uuid` — `coalesce(empresa_origem_id, empresa_id)`.
  - `public.pode_entrar_empresa(p_user uuid, p_empresa uuid) returns boolean` — `p_empresa = empresa_casa(p_user)`, **ou**: `p_empresa` é espaço não arquivado cuja `consultoria_id = empresa_casa(p_user)`, a consultoria está ativa (`ativo` e licença não expirada) **e** (utilizador é admin na casa **ou** tem linha em `consultoria_acessos`).
  - `public.entrar_empresa(p_empresa_id uuid) returns jsonb` (`{empresa_id, nome, e_espaco}`) — valida com `pode_entrar_empresa`; ao entrar num espaço aplica `role`/`permission_profile_id` da linha de acesso (admin da casa sem linha → `admin` e o perfil de permissão padrão `is_default` do espaço); ao voltar repõe os de origem; recalcula `user_module_permissions` como o fluxo de "aplicar perfil" já faz e sincroniza `user_roles` (`admin` ↔ `user`; `readonly` → `user`); escreve `audit_logs` (`action = 'entrar_empresa'`, `old_values.empresa_id`, `new_values.empresa_id`). Usa `set_config('app.troca_de_empresa', 'on', true)` para o trigger `prevent_profile_self_escalation` deixar passar **só** esta alteração.
  - `public.devolver_a_casa(p_user uuid)` — interna (sem GRANT a authenticated): repõe a origem; usada pelas Tasks 7 e 8.
  - Ajuste a `prevent_profile_self_escalation`: para **qualquer** utilizador não super-admin (incluindo admin), mudar `empresa_id` do **próprio** perfil só é permitido com `app.troca_de_empresa = 'on'`; e um admin não pode mudar `empresa_id` de outro perfil para fora de `get_user_empresa_id()`.

- [ ] **Step 1: Escrever o teste que falha** — `02-entrar.test.sql` prova:
  - `como(consC)`: `entrar_empresa(E1)` ok → `get_user_empresa_id() = E1`, `profiles.role = 'user'`; `select count(*) from riscos where empresa_id = C` = 0 (já não vê a casa).
  - `como(consC)`: `entrar_empresa(E2)` → 42501 (sem acesso); `entrar_empresa(F1)` → 42501; `entrar_empresa(B)` → 42501.
  - `como(adminC)`: `entrar_empresa(E2)` ok (acesso implícito) com `role = 'admin'`; `entrar_empresa(C)` volta e repõe `role`/`permission_profile_id` originais; `empresa_origem_id` fica NULL.
  - Espaço arquivado: com `E1.espaco_arquivado_em = now()`, `como(consC)`: `entrar_empresa(E1)` → 42501.
  - `como(adminB)`: `UPDATE profiles SET empresa_id = C WHERE user_id = adminB` → erro; `UPDATE profiles SET empresa_id = C WHERE user_id = <outro user de B>` → erro.
  - `audit_logs` tem uma linha `entrar_empresa` por troca bem-sucedida.
- [ ] **Step 2: Ver falhar** (`testar.sh …/02-entrar.test.sql` → função inexistente)
- [ ] **Step 3: Escrever a migration**
- [ ] **Step 4: Ver passar** + `testar.sh supabase/tests/consultoria/*.test.sql` tudo OK
- [ ] **Step 5: Commit** — `feat(db): entrar e sair de espaços de cliente com papel e permissões do espaço`

### Task 4: Plano vivo, créditos, assentos, licença e bloqueio de utilizadores em espaços

**Files:**
- Create: `supabase/migrations/20261210120000_consultoria_plano_creditos_assentos.sql`
- Test: `supabase/tests/consultoria/03-cobranca.test.sql`

**Interfaces:**
- Consumes: `empresa_pagadora`, `empresa_casa` (Tasks 2–3).
- Produces (todas com `CREATE OR REPLACE`, mesmo nome e assinatura; para empresas que não são espaço o resultado é o de hoje):
  - `modulos_da_empresa()` — lê plano/`plano_restringe_modulos` de `empresa_pagadora(get_user_empresa_id())`.
  - `consume_ai_credit(...)`, `consume_ai_credit_idempotente(...)`, `estornar_ai_credit(...)` — franquia e `creditos_consumidos` da **pagadora**; a linha em `creditos_consumo` continua com `empresa_id` = espaço (consumo por cliente). O lock de advisory passa a usar a pagadora.
  - `check_company_user_limit(_empresa_id)` — limite do plano da pagadora; contagem = perfis cuja `empresa_casa` é a pagadora (consultor dentro de espaço conta na casa, nunca no espaço).
  - `provision_user_registration(...)` — recusa (`42501`, mensagem `ESPACO_SEM_UTILIZADORES`) quando `p_empresa_id` é espaço; limite contado como em `check_company_user_limit`.
  - `check_trial_expiration()` — não desativa espaços; ao desativar uma consultoria chama `devolver_a_casa` para quem estiver nos seus espaços.
  - Trigger `trg_consultoria_propaga_licenca` (AFTER UPDATE em `empresas`, quando a linha é consultoria e mudam `plano_id`, `ativo`, `status_licenca`, `data_inicio_trial`, `data_inicio_assinatura`, `data_fim_assinatura`): copia esses campos para os espaços **ativos** dela (assim banners e verificações de licença no frontend mostram o estado da consultoria); se a consultoria ficar inativa, `devolver_a_casa` de quem estiver nos espaços.
  - Qualquer outra função que leia `empresas.plano_id` para decidir acesso (lista exata: `select proname from pg_proc where prosrc ~ 'plano_id'` no harness) passa a ler pela pagadora.
- [ ] **Step 1: Teste que falha** — `03-cobranca.test.sql` prova:
  - Partner com `creditos_franquia = 2` (ajustado no teste): `como(adminC)` em E1 consome 1, em E2 consome 1 → `C.creditos_consumidos = 2`, `E1/E2.creditos_consumidos = 0`; terceiro consumo em E1 → `CREDITS_EXHAUSTED`; `creditos_consumo` tem linhas com `empresa_id` E1 e E2.
  - `B` (não-Partner): consumo continua a debitar `B` (sem regressão).
  - `check_company_user_limit(C)` igual antes e depois de `consC` entrar em E1; `check_company_user_limit(E1).atual = 0`.
  - `como(adminC)` dentro de E1: `provision_user_registration(... p_empresa_id => E1 ...)` → erro `ESPACO_SEM_UTILIZADORES`.
  - `modulos_da_empresa()` dentro de E1 = a de C; mudar `planos.modulos_habilitados` do Partner muda o resultado dentro de E1.
  - Consultoria C em trial expirado: após `check_trial_expiration()`, C fica `ativo = false`, E1/E2 ficam com o mesmo estado de C (propagado), `consC` que estava em E1 voltou à casa, e `entrar_empresa(E1)` → 42501.
  - Super-admin muda `C.plano_id` e `C.status_licenca = 'ativa'` → E1 e E2 (ativos) ficam iguais; um espaço arquivado não muda; `B` não é tocado.
- [ ] **Step 2: Ver falhar**
- [ ] **Step 3: Migration**
- [ ] **Step 4: Ver passar** (todos os `*.test.sql`)
- [ ] **Step 5: Commit** — `feat(db): espaços usam plano, créditos, assentos e licença da consultoria`

### Task 5: Consultores visíveis dentro do espaço

**Files:**
- Create: `supabase/migrations/20261210130000_consultoria_utilizadores_do_espaco.sql`
- Test: `supabase/tests/consultoria/04-utilizadores.test.sql`

**Interfaces:**
- Produces:
  - `public.membros_do_espaco(p_empresa uuid) returns setof uuid` — `user_id` dos admins da consultoria dona (por `empresa_casa`) + linhas de `consultoria_acessos`; vazio se `p_empresa` não é espaço ou está virado.
  - Política SELECT nova em `profiles` `"Consultores do espaco visiveis no espaco"`: `user_id IN (SELECT membros_do_espaco(get_user_empresa_id()))`.
  - `public.usuarios_da_empresa() returns table(user_id uuid, nome text, email text, role user_role, foto_url text)` — perfis ativos com `empresa_id = get_user_empresa_id()` **unidos** a `membros_do_espaco(get_user_empresa_id())` (mostrando o papel que têm **no espaço**), ordenados por nome.
- [ ] **Step 1: Teste que falha** — prova: `como(adminC)` dentro de E1 → `usuarios_da_empresa()` contém adminC e consC mesmo com consC na casa; `como(adminB)` → `usuarios_da_empresa()` só tem gente de B e `select … from profiles where user_id = consC` = 0 linhas; `como(adminD)` dentro de F1 não vê ninguém de C.
- [ ] **Step 2–5:** ver falhar, migration, ver passar, commit — `feat(db): consultores aparecem nas listas de utilizadores do espaço`

### Task 6: Destinatários de avisos e notificações por empresa

**Files:**
- Create: `supabase/migrations/20261210140000_consultoria_avisos.sql`
- Create: `supabase/functions/_shared/destinatarios.ts`
- Modify (trocar a seleção direta `profiles … eq('empresa_id', X) … in('role', [...admin])` por `destinatariosDaEmpresa`): `send-incidente-notification`, `send-denuncia-notification`, `send-contrato-vencimento-notification`, `send-licenca-reminder`, `send-chave-reminder`, `send-risco-notification`, `send-controle-notification`, `send-review-notification`, `send-auditoria-item-notification`, `send-projeto-tarefa-notification`, `send-relatorios-agendados`, `daily-reminder-processor`, `analyze-document-adherence`, `renovar-documento`, `_shared/integration-runner.ts` (lista final: `grep -rlE "eq\(['\"]empresa_id['\"]" supabase/functions | xargs grep -l "'admin'"`).
- Test: `supabase/tests/consultoria/05-avisos.test.sql`, `supabase/functions/_shared/destinatarios_test.ts`

**Interfaces:**
- Produces:
  - `notifications.empresa_id uuid NULL`; trigger BEFORE INSERT `coalesce(NEW.empresa_id, get_user_empresa_id())`.
  - `public.destinatarios_da_empresa(p_empresa uuid, p_so_admins boolean) returns table(user_id uuid, nome text, email text, notificar_por_email boolean, notificar_na_aplicacao boolean)` — perfis ativos com `empresa_casa = p_empresa` (filtrando admins se pedido) **mais**, se `p_empresa` é espaço ativo, `membros_do_espaco(p_empresa)` (admins da consultoria sempre; consultores atribuídos quando `p_so_admins = false` ou quando o seu papel no espaço é admin). GRANT só a `service_role`.
  - `criar_notificacao(...)` — aceita destinatário quando `empresa_casa(dest) = get_user_empresa_id()` **ou** `dest ∈ membros_do_espaco(get_user_empresa_id())`; grava `empresa_id = get_user_empresa_id()`.
  - `destinatariosDaEmpresa(supabase: SupabaseClient, empresaId: string, opts: { soAdmins: boolean }): Promise<Array<{ user_id: string; nome: string; email: string; notificar_por_email: boolean; notificar_na_aplicacao: boolean }>>` em `_shared/destinatarios.ts` (chama a RPC).
  - Edge functions que inserem em `notifications` passam `empresa_id` explícito.
- [ ] **Step 1: Testes que falham** — SQL: `destinatarios_da_empresa(E1, true)` contém adminC mesmo com adminC dentro de E2 e não contém consC; `(E1, false)` contém consC; `(B, true)` = admins de B (igual à consulta antiga); `(C, true)` contém adminC mesmo estando em E1. `como(consC)` em E1: `criar_notificacao(adminC, …)` ok e a linha tem `empresa_id = E1`; `como(adminB)`: `criar_notificacao(consC, …)` → erro. Deno: `destinatarios_test.ts` com cliente falso verifica nome da RPC e parâmetros.
- [ ] **Step 2: Ver falhar** (`testar.sh` + `deno test supabase/functions/_shared/destinatarios_test.ts`)
- [ ] **Step 3: Migration + helper + migrar as edge functions**
- [ ] **Step 4: Ver passar**; `grep` acima não encontra mais seleção direta de admins por `empresa_id` nessas funções
- [ ] **Step 5: Commit** — `feat(avisos): espaços avisam consultoria e consultores onde quer que estejam`

### Task 7: Gestão da carteira pela consultoria (RPCs)

**Files:**
- Create: `supabase/migrations/20261210150000_consultoria_carteira.sql`
- Test: `supabase/tests/consultoria/06-carteira.test.sql`

**Interfaces:** (todas exigem chamador **na casa** (`get_user_empresa_id() = empresa_casa(auth.uid())`), admin da casa, casa com `e_consultoria`)
- `consultoria_criar_espaco(p_nome text, p_jurisdicao text, p_moeda text) returns uuid` — respeita `limite_espacos_cliente` (conta espaços com `espaco_arquivado_em IS NULL`), erro `LIMITE_DE_ESPACOS`; insere a empresa com `consultoria_id`, `plano_id` = plano da consultoria, `status_licenca`/`ativo` iguais à consultoria; os triggers existentes de `empresas` (slug, matriz de risco, canal de denúncia) correm; cria os perfis de permissão padrão do espaço como na criação de empresa hoje (localizar no `GerenciamentoEmpresas`/`provision-new-account` e reutilizar a mesma função SQL, extraindo-a se for só código TS).
- `consultoria_definir_acesso(p_user uuid, p_espaco uuid, p_role user_role, p_permission_profile_id uuid) returns void` — `p_user` tem de ter `empresa_casa` = a consultoria; o perfil de permissão tem de ser do espaço; upsert em `consultoria_acessos`.
- `consultoria_remover_acesso(p_user uuid, p_espaco uuid) returns void` — apaga e chama `devolver_a_casa(p_user)` se estiver lá dentro.
- `consultoria_arquivar_espaco(p_espaco uuid) returns void` / `consultoria_reativar_espaco(p_espaco uuid) returns void` — arquivar devolve à casa todos os que estão dentro; reativar respeita o limite.
- `consultoria_carteira() returns table(empresa_id uuid, nome text, arquivado boolean, aderencia_media numeric, riscos_acima_apetite int, incidentes_abertos int, tarefas_atrasadas int, creditos_gastos int, ultima_atividade timestamptz)` — só espaços da consultoria do chamador (também para consultores não-admin, limitado aos espaços com acesso). Cada indicador reutiliza a mesma regra já usada pelo dashboard do módulo (localizar as funções/consultas existentes; nada estimado — `NULL` quando não há dado).
- `consultoria_exportar_espaco(p_espaco uuid) returns jsonb` — `{tabela: [linhas]}` de todas as tabelas `public` com coluna `empresa_id`, filtradas pelo espaço (ficheiros do storage fora; dito na UI).
- Todas escrevem `audit_logs`.
- [ ] **Step 1: Teste que falha** — prova: `como(adminC)` cria 2 espaços além de E1/E2 → o 1.º falha com `LIMITE_DE_ESPACOS` (limite 2); arquivar E2 e criar → ok; `como(consC)` `consultoria_criar_espaco` → 42501; `como(adminC)` dentro de E1 → 42501 (tem de estar na casa); `consultoria_definir_acesso(adminD, E1, …)` → erro; remover acesso de consC enquanto está em E1 → `consC` volta à casa; `consultoria_carteira()` para adminC lista E1/E2 e nada de D; para consC lista só E1; `consultoria_exportar_espaco(E1)` não contém nenhuma linha com `empresa_id` ≠ E1.
- [ ] **Step 2–5:** ver falhar, migration, ver passar, commit — `feat(db): carteira, equipa, arquivo e exportação de espaços`

### Task 8: Virada (só equipa Akuris)

**Files:**
- Create: `supabase/migrations/20261210160000_consultoria_virada.sql`
- Test: `supabase/tests/consultoria/07-virada.test.sql`

**Interfaces:**
- `akuris_virar_espaco(p_espaco uuid, p_plano_id uuid, p_status_licenca text) returns void` — só `is_super_admin()`; o plano escolhido não pode ter `permite_espacos_cliente`; numa transação: `consultoria_id = NULL`, `plano_id`, `status_licenca`, `creditos_consumidos = 0`, `data_inicio_assinatura = now()` se `ativa` (ou `data_inicio_trial = now()` se `trial`); apaga `consultoria_acessos` do espaço; `devolver_a_casa` de todos os que lá estão; `audit_logs`. O primeiro admin do cliente é criado a seguir pela UI com o `create-user` existente.
- [ ] **Step 1: Teste que falha** — prova: `como(adminC)` → 42501; super-admin vira E1 para plano B2B → `E1.consultoria_id IS NULL`; `consC` (que estava em E1) está de volta à casa; `como(adminC)`: `entrar_empresa(E1)` → 42501, `consultoria_carteira()` sem E1, `usuarios_da_empresa()` em C não mudou; `destinatarios_da_empresa(E1, true)` sem ninguém de C; registos antigos de E1 com `responsavel_id = consC` continuam lá (histórico); virar para o plano Partner → erro.
- [ ] **Step 2–5:** ver falhar, migration, ver passar, commit — `feat(db): virada de espaço para conta B2B pela equipa Akuris`

---

## Etapa 2 — Aplicação

### Task 9: Contexto de consultoria no AuthProvider e troca de cliente

**Files:**
- Create: `src/lib/consultoria/troca-de-empresa.ts`
- Create: `src/hooks/useConsultoria.ts`
- Modify: `src/components/AuthProvider.tsx` (expor `consultoria` e `entrarEmpresa`)
- Test: `src/lib/consultoria/__tests__/troca-de-empresa.test.ts`, `src/hooks/__tests__/useConsultoria.test.tsx`

**Interfaces:**
- Produces:
  - `entrarEmpresa(empresaId: string): Promise<void>` em `troca-de-empresa.ts` — `supabase.rpc('entrar_empresa', { p_empresa_id })`, depois `avisarOutrasAbas(empresaId)` e `window.location.assign('/dashboard')` (recarregamento completo: limpa React Query, realtime e rascunhos em memória). Erro da RPC → `toast.error` com a mensagem traduzida e nada recarrega.
  - `avisarOutrasAbas(empresaId: string): void` / `ouvirOutrasAbas(onTroca: (empresaId: string) => void): () => void` — `BroadcastChannel('akuris-empresa')` com fallback para evento `storage` na chave `akuris:empresa-ativa`.
  - `useConsultoria(): { emEspaco: boolean; casa: { id: string; nome: string } | null; espacoAtual: { id: string; nome: string } | null; espacos: Array<{ id: string; nome: string }>; eConsultoria: boolean; podeGerir: boolean }` — lê `profiles.empresa_origem_id`, `empresas.consultoria_id` e a lista de `consultoria_carteira()` (só não arquivados).
  - AuthProvider: ao montar, `ouvirOutrasAbas` → se o `empresaId` recebido ≠ `profile.empresa_id`, `window.location.reload()`.
- [ ] **Step 1: Testes que falham** — `troca-de-empresa.test.ts`: com `supabase.rpc` simulado com sucesso → chama `postMessage({ empresaId })` e `location.assign('/dashboard')`; com erro → não chama `assign` e mostra toast. `useConsultoria.test.tsx`: perfil sem `empresa_origem_id` numa empresa não-consultoria → `eConsultoria = false`, `emEspaco = false`; perfil com origem C em E1 → `emEspaco = true`, `casa.id = C`.
- [ ] **Step 2: Ver falhar** — `npx vitest run src/lib/consultoria src/hooks/__tests__/useConsultoria.test.tsx`
- [ ] **Step 3: Implementar**
- [ ] **Step 4: Ver passar**
- [ ] **Step 5: Commit** — `feat(consultoria): troca de cliente com recarga e aviso às outras abas`

### Task 10: Seletor de cliente e faixa de contexto

**Files:**
- Create: `src/components/consultoria/SeletorCliente.tsx`, `src/components/consultoria/FaixaEspacoCliente.tsx`
- Modify: `src/components/Layout.tsx` (seletor ao lado de `DevelopmentCompanySwitcher`; faixa logo abaixo do cabeçalho)
- Modify: ficheiros de tradução (`src/i18n/…`, todas as línguas)
- Test: `src/components/consultoria/__tests__/SeletorCliente.test.tsx`

**Interfaces:**
- Consumes: `useConsultoria`, `entrarEmpresa` (Task 9).
- `SeletorCliente` — só renderiza se `eConsultoria || emEspaco`; combobox com pesquisa: "Minha consultoria" (casa) + espaços; o atual marcado; escolher chama `entrarEmpresa`.
- `FaixaEspacoCliente` — só com `emEspaco`: "Você está no espaço do cliente **{espaço}** · Consultoria **{casa}**" + botão "Voltar para a consultoria" (`entrarEmpresa(casa.id)`); cor de aviso neutra da linguagem visual existente (passar `linguagem-visual`, `raio-unico`, `superficies-neutras`).
- [ ] **Step 1: Teste que falha** — não renderiza para utilizador B2B; lista casa + 2 espaços; clicar num espaço chama `entrarEmpresa(id)`; faixa mostra os dois nomes e o botão volta para a casa.
- [ ] **Step 2–4:** ver falhar, implementar, ver passar
- [ ] **Step 5: Commit** — `feat(consultoria): seletor de cliente e faixa de contexto no cabeçalho`

### Task 11: Listas de utilizadores incluem os consultores do espaço

**Files:**
- Modify: `src/hooks/useUsuariosEmpresa.ts` (passa a `supabase.rpc('usuarios_da_empresa')`, mesma forma de retorno, mesma queryKey)
- Modify: componentes que montam listas de **escolha de pessoa** com `.from('profiles')…eq('empresa_id', …)` em vez de `useUsuariosEmpresa` (lista: `grep -rlE "from\(['\"]profiles['\"]\)" src | xargs grep -l "eq('empresa_id'"`; leituras de nomes por `user_id` ficam como estão — a política da Task 5 já as cobre)
- Test: `src/hooks/__tests__/useUsuariosEmpresa.test.tsx`
- [ ] **Step 1: Teste que falha** — o hook chama `rpc('usuarios_da_empresa')` e devolve as linhas; não chama `from('profiles')`.
- [ ] **Step 2–4:** ver falhar, implementar (hook + seletores de pessoa listados), ver passar
- [ ] **Step 5: Commit** — `feat(consultoria): seletores de responsável incluem a equipa da consultoria`

### Task 12: Sino mostra o cliente e leva até ele

**Files:**
- Modify: `src/components/NotificationCenter.tsx`
- Test: `src/components/__tests__/notificacao-de-outro-espaco.test.tsx`

**Interfaces:**
- Consumes: `entrarEmpresa`, `useConsultoria`.
- Notificação com `empresa_id` ≠ `profile.empresa_id` e utilizador de consultoria: mostra o nome do cliente; clicar guarda `link_to` em `sessionStorage('akuris:abrir-depois-da-troca')` e chama `entrarEmpresa(empresa_id)`; depois do recarregamento, o AuthProvider navega para esse link e apaga a chave. Notificação da empresa atual ou sem `empresa_id`: comportamento de hoje.
- [ ] **Step 1: Teste que falha** — clicar numa notificação de E2 estando em E1 chama `entrarEmpresa('E2')` e grava o link; clicar numa da empresa atual navega direto.
- [ ] **Step 2–5:** ver falhar, implementar, ver passar, commit — `feat(consultoria): sino indica o cliente e troca para ele ao abrir`

### Task 13: Área da consultoria (`/consultoria`)

**Files:**
- Create: `src/pages/Consultoria.tsx`, `src/components/consultoria/CarteiraTabela.tsx`, `src/components/consultoria/NovoEspacoDialog.tsx`, `src/components/consultoria/EquipaDoEspacoDialog.tsx`, `src/components/consultoria/ArquivarEspacoDialog.tsx`, `src/hooks/useCarteira.ts`
- Modify: `src/App.tsx` (rota `/consultoria`, protegida: só `eConsultoria` na casa), navegação lateral (entrada "Carteira de clientes" só para consultorias), traduções
- Test: `src/components/consultoria/__tests__/carteira.test.tsx`

**Interfaces:**
- Consumes: RPCs da Task 7, `entrarEmpresa`.
- `useCarteira()` — React Query sobre `consultoria_carteira()`, chave `['consultoria-carteira', casaId]`; mutações para criar/arquivar/reativar/definir e remover acesso que invalidam essa chave.
- `CarteiraTabela` — `DataTable` partilhado (Export CSV/PDF incluído), colunas na ordem: Cliente, Aderência, Riscos acima do apetite, Incidentes abertos, Tarefas atrasadas, Créditos de IA gastos, Última atividade, ações (Entrar, Equipa, Arquivar/Reativar); cabeçalho "x de y espaços usados"; valores `NULL` mostram "—".
- `NovoEspacoDialog` — nome, jurisdição, moeda; `Button loading`; erro `LIMITE_DE_ESPACOS` → mensagem clara com o limite.
- `EquipaDoEspacoDialog` — lista consultores da casa; por espaço: sem acesso / papel + perfil de permissão do espaço.
- `ArquivarEspacoDialog` — botão "Exportar dados (JSON)" (`consultoria_exportar_espaco` → download `<slug>-<AAAA-MM-DD>.json`), aviso de que anexos não vão no ficheiro, confirmação.
- [ ] **Step 1: Teste que falha** — com RPCs simuladas: tabela mostra 2 linhas e "2 de 2 espaços usados"; "Novo cliente" com limite atingido mostra a mensagem; "Entrar" chama `entrarEmpresa`; consultor não-admin não vê "Novo cliente", "Equipa" nem "Arquivar".
- [ ] **Step 2–5:** ver falhar, implementar, ver passar, commit — `feat(consultoria): carteira de clientes, novo espaço, equipa e arquivo`

### Task 14: `/admin-akuris` — consultorias e virada

**Files:**
- Create: `src/components/configuracoes/GerenciamentoConsultorias.tsx`, `src/components/configuracoes/VirarEspacoDialog.tsx`
- Modify: `src/pages/AdminAkuris.tsx` (aba `consultorias` em `ADMIN_AKURIS_TABS`), `src/components/configuracoes/GerenciamentoPlanos.tsx` (editar `permite_espacos_cliente`; Partner aparece sem preço definido), traduções
- Modify: landing/preços públicos — garantir que planos com `permite_espacos_cliente` não aparecem (o teste `public-pricing-removal` continua verde)
- Test: `src/components/configuracoes/__tests__/virar-espaco.test.tsx`

**Interfaces:**
- `GerenciamentoConsultorias` — DataTable de empresas Partner: nome, espaços ativos/limite (editar limite via update de `empresas.limite_espacos_cliente` — permitido a super-admin pelo trigger da Task 2), lista de espaços (ativos e arquivados), ações "Virar conta própria" e "Excluir" (só arquivados; reutiliza o fluxo `delete-empresa-safe` existente).
- `VirarEspacoDialog` — escolher plano (sem Partner) e licença (`ativa`/`trial`), nome + e-mail do primeiro admin; confirma → `rpc('akuris_virar_espaco')` → `functions.invoke('create-user', …)` com `empresa_id` do espaço e papel `admin`. Se o `create-user` falhar, a virada fica feita e a UI mostra o erro com "Tentar convite de novo".
- [ ] **Step 1: Teste que falha** — o diálogo não lista o plano Partner; confirmar chama a RPC e depois `create-user` com o e-mail; erro no convite mostra "Tentar convite de novo".
- [ ] **Step 2–5:** ver falhar, implementar, ver passar, commit — `feat(admin-akuris): consultorias Partner e virada de espaço`

---

## Etapa 3 — Verificação e prévia

### Task 15: Verificação completa e branch de prévia

- [ ] **Step 1:** `bash supabase/tests/harness/aplicar.sh && bash supabase/tests/harness/testar.sh supabase/tests/consultoria/*.test.sql` → todos `OK`; `.saida/com-erro.txt` só com as migrations antigas da linha de base.
- [ ] **Step 2:** `npm run typecheck` → exit 0.
- [ ] **Step 3:** `CI=1 npx vitest run --reporter=dot` → falhas ⊆ `/tmp/base-falhas.txt` (nenhuma nova).
- [ ] **Step 4:** `npx eslint` só nos ficheiros novos/alterados → 0 erros.
- [ ] **Step 5:** `deno test supabase/functions/_shared/destinatarios_test.ts` → ok.
- [ ] **Step 6:** `npm run build` → ok.
- [ ] **Step 7:** confirmar `package.json`/`package-lock.json` iguais a `main`; `git push -u origin previa/consultoria-multicliente`.
