-- Espaços usam o plano, os créditos, os assentos e a licença da consultoria.

UPDATE public.planos SET creditos_franquia = 2 WHERE codigo = 'partner';

-- Auxiliar: debitar um crédito como o servidor faz (service role, com a sessão do utilizador).
CREATE FUNCTION pg_temp.debitar(p_user uuid, p_empresa uuid, p_chave text) RETURNS jsonb LANGUAGE plpgsql AS $$
DECLARE r jsonb;
BEGIN
  PERFORM set_config('request.jwt.claims',
    json_build_object('sub', p_user, 'role', 'service_role', 'session_id', 'sessao-' || p_user)::text, true);
  PERFORM set_config('role', 'service_role', true);
  r := public.consume_ai_credit_idempotente(p_empresa, p_user, 'teste', p_chave, 'teste');
  PERFORM set_config('role', 'none', true);
  RETURN r;
END $$;

-- ── Créditos de IA ─────────────────────────────────────────────────────────
SELECT pg_temp.como('c0000000-0000-4000-8000-0000000000a1');
SELECT public.entrar_empresa('c0000000-0000-4000-8000-000000000011');
RESET ROLE;
SELECT pg_temp.verifica((pg_temp.debitar('c0000000-0000-4000-8000-0000000000a1', 'c0000000-0000-4000-8000-000000000011', 'k1') ->> 'charged')::boolean,
  'adminC gasta 1 crédito no E1');
RESET ROLE;
SELECT pg_temp.como('c0000000-0000-4000-8000-0000000000a1');
SELECT public.entrar_empresa('c0000000-0000-4000-8000-000000000012');
RESET ROLE;
SELECT pg_temp.verifica((pg_temp.debitar('c0000000-0000-4000-8000-0000000000a1', 'c0000000-0000-4000-8000-000000000012', 'k2') ->> 'charged')::boolean,
  'adminC gasta 1 crédito no E2');
RESET ROLE;
SELECT pg_temp.verifica((pg_temp.debitar('c0000000-0000-4000-8000-0000000000a1', 'c0000000-0000-4000-8000-000000000012', 'k3') ->> 'reason') = 'CREDITS_EXHAUSTED',
  'a franquia (2) é da consultoria inteira: o terceiro crédito é recusado');
RESET ROLE;
SELECT pg_temp.verifica(
  (SELECT creditos_consumidos FROM public.empresas WHERE id = 'c0000000-0000-4000-8000-000000000001') = 2
  AND (SELECT sum(creditos_consumidos) FROM public.empresas
       WHERE id IN ('c0000000-0000-4000-8000-000000000011', 'c0000000-0000-4000-8000-000000000012')) = 0,
  'o consumo é contado na consultoria, não nos espaços');
SELECT pg_temp.verifica(
  (SELECT count(DISTINCT empresa_id) FROM public.creditos_consumo
   WHERE empresa_id IN ('c0000000-0000-4000-8000-000000000011', 'c0000000-0000-4000-8000-000000000012')) = 2,
  'o registo de consumo guarda em que cliente foi gasto');

-- Estorno devolve à consultoria.
SELECT set_config('request.jwt.claims', json_build_object('sub', 'c0000000-0000-4000-8000-0000000000a1', 'role', 'service_role')::text, true);
SET LOCAL ROLE service_role;
SELECT pg_temp.verifica(public.estornar_ai_credit('c0000000-0000-4000-8000-000000000012', 'k2'), 'estorno no E2');
RESET ROLE;
SELECT pg_temp.verifica(
  (SELECT creditos_consumidos FROM public.empresas WHERE id = 'c0000000-0000-4000-8000-000000000001') = 1,
  'o estorno devolve o crédito à consultoria');

-- B2B sem mudança.
SELECT pg_temp.verifica((pg_temp.debitar('b0000000-0000-4000-8000-0000000000a1', 'b0000000-0000-4000-8000-000000000001', 'kb') ->> 'charged')::boolean,
  'empresa B2B continua a debitar');
RESET ROLE;
SELECT pg_temp.verifica(
  (SELECT creditos_consumidos FROM public.empresas WHERE id = 'b0000000-0000-4000-8000-000000000001') = 6,
  'o débito B2B fica na própria empresa');

-- ── Assentos ───────────────────────────────────────────────────────────────
SELECT set_config('request.jwt.claims', '{"role":"service_role"}', true);
SET LOCAL ROLE service_role;
SELECT pg_temp.verifica((public.check_company_user_limit('c0000000-0000-4000-8000-000000000001') ->> 'atual')::int = 2,
  'os 2 consultores contam na consultoria, mesmo com o adminC dentro do E2');
SELECT pg_temp.verifica(NOT (public.check_company_user_limit('c0000000-0000-4000-8000-000000000012') ->> 'pode_criar')::boolean,
  'num espaço não se criam utilizadores');
SELECT pg_temp.verifica((public.check_company_user_limit('b0000000-0000-4000-8000-000000000001') ->> 'atual')::int = 3,
  'contagem B2B igual à de hoje');
RESET ROLE;

INSERT INTO auth.users (id, email, raw_user_meta_data)
VALUES ('c0000000-0000-4000-8000-0000000000b9', 'cliente@teste.invalid', '{"admin_created":"true"}');
SELECT set_config('request.jwt.claims', '{"role":"service_role"}', true);
SET LOCAL ROLE service_role;
DO $$
BEGIN
  PERFORM public.provision_user_registration(
    'c0000000-0000-4000-8000-0000000000a1', 'sessao-c0000000-0000-4000-8000-0000000000a1',
    'c0000000-0000-4000-8000-0000000000b9', 'cliente@teste.invalid', 'Pessoa do cliente', 'user',
    'c0000000-0000-4000-8000-000000000012', NULL, true);
  RAISE EXCEPTION 'FALHOU: criou um utilizador dentro de um espaço de cliente';
EXCEPTION WHEN OTHERS THEN
  IF SQLERRM NOT LIKE '%ESPACO_SEM_UTILIZADORES%' THEN RAISE; END IF;
END $$;
RESET ROLE;

-- ── Módulos seguem o plano da consultoria ──────────────────────────────────
UPDATE public.planos SET modulos_habilitados = '["riscos"]' WHERE codigo = 'partner';
UPDATE public.empresas SET plano_restringe_modulos = true WHERE id = 'c0000000-0000-4000-8000-000000000001';
SELECT pg_temp.como('c0000000-0000-4000-8000-0000000000a1');  -- está no E2
SELECT pg_temp.verifica(public.modulos_da_empresa() = ARRAY['riscos'], 'dentro do E2, os módulos são os do plano da consultoria');
SELECT public.entrar_empresa('c0000000-0000-4000-8000-000000000001');
RESET ROLE;

-- ── Licença e plano propagam-se aos espaços ativos ─────────────────────────
UPDATE public.empresas SET espaco_arquivado_em = now() WHERE id = 'c0000000-0000-4000-8000-000000000012';
UPDATE public.empresas
   SET plano_id = (SELECT id FROM public.planos WHERE codigo = 'governaii_enterprise'),
       data_fim_assinatura = '2030-01-01'
 WHERE id = 'c0000000-0000-4000-8000-000000000001';
SELECT pg_temp.verifica(
  (SELECT plano_id = (SELECT id FROM public.planos WHERE codigo = 'governaii_enterprise')
          AND data_fim_assinatura = '2030-01-01'
   FROM public.empresas WHERE id = 'c0000000-0000-4000-8000-000000000011'),
  'espaço ativo acompanha plano e assinatura da consultoria');
SELECT pg_temp.verifica(
  (SELECT plano_id = (SELECT id FROM public.planos WHERE codigo = 'partner')
   FROM public.empresas WHERE id = 'c0000000-0000-4000-8000-000000000012'),
  'espaço arquivado não é tocado');
SELECT pg_temp.verifica(
  (SELECT plano_id = (SELECT id FROM public.planos WHERE codigo = 'grc_manager')
   FROM public.empresas WHERE id = 'b0000000-0000-4000-8000-000000000001'),
  'empresa B2B não é tocada');
UPDATE public.empresas
   SET plano_id = (SELECT id FROM public.planos WHERE codigo = 'partner'), espaco_arquivado_em = NULL
 WHERE id IN ('c0000000-0000-4000-8000-000000000001', 'c0000000-0000-4000-8000-000000000012');

-- Trial expirado da consultoria: tudo bloqueia, quem está dentro volta à casa.
SELECT pg_temp.como('c0000000-0000-4000-8000-0000000000a2');
SELECT public.entrar_empresa('c0000000-0000-4000-8000-000000000011');
RESET ROLE;
UPDATE public.empresas SET status_licenca = 'trial', data_inicio_trial = now() - interval '30 days'
 WHERE id = 'c0000000-0000-4000-8000-000000000001';
SELECT public.check_trial_expiration();
SELECT pg_temp.verifica(
  NOT (SELECT ativo FROM public.empresas WHERE id = 'c0000000-0000-4000-8000-000000000001'),
  'consultoria em trial expirado fica inativa');
SELECT pg_temp.verifica(
  (SELECT bool_and(NOT ativo AND status_licenca = 'trial') FROM public.empresas
   WHERE id IN ('c0000000-0000-4000-8000-000000000011', 'c0000000-0000-4000-8000-000000000012')),
  'os espaços ficam com o mesmo estado da consultoria');
SELECT pg_temp.verifica(
  (SELECT empresa_id FROM public.profiles WHERE user_id = 'c0000000-0000-4000-8000-0000000000a2')
    = 'c0000000-0000-4000-8000-000000000001',
  'quem estava dentro de um espaço voltou à casa');
SELECT pg_temp.como('c0000000-0000-4000-8000-0000000000a2');
SELECT pg_temp.deve_falhar($$SELECT public.entrar_empresa('c0000000-0000-4000-8000-000000000011')$$,
  'entrar num espaço de consultoria inativa');
RESET ROLE;
