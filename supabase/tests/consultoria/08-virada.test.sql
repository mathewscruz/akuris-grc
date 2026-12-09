-- A virada: o espaço vira conta B2B e a consultoria deixa de o ver. Só a equipa Akuris.

-- Estado antes: consC dentro do E1; o E1 tem dados.
SELECT pg_temp.como('c0000000-0000-4000-8000-0000000000a2');
SELECT public.entrar_empresa('c0000000-0000-4000-8000-000000000011');
RESET ROLE;
INSERT INTO public.ativos (empresa_id, nome, tipo) VALUES ('c0000000-0000-4000-8000-000000000011', 'Servidor do E1', 'servidor');
UPDATE public.empresas SET creditos_consumidos = 1 WHERE id = 'c0000000-0000-4000-8000-000000000001';

-- A consultoria não vira nada.
SELECT pg_temp.como('c0000000-0000-4000-8000-0000000000a1');
SELECT pg_temp.deve_falhar(
  $$SELECT public.akuris_virar_espaco('c0000000-0000-4000-8000-000000000011',
      (SELECT id FROM public.planos WHERE codigo = 'grc_manager'), 'em_operacao')$$,
  'admin da consultoria faz a virada');
RESET ROLE;

-- O plano Partner não é plano de conta própria.
SELECT pg_temp.como('f0000000-0000-4000-8000-0000000000a1');  -- super
SELECT pg_temp.deve_falhar(
  $$SELECT public.akuris_virar_espaco('c0000000-0000-4000-8000-000000000011',
      (SELECT id FROM public.planos WHERE codigo = 'partner'), 'em_operacao')$$,
  'virada para o plano Partner');
SELECT pg_temp.deve_falhar(
  $$SELECT public.akuris_virar_espaco('b0000000-0000-4000-8000-000000000001',
      (SELECT id FROM public.planos WHERE codigo = 'grc_manager'), 'em_operacao')$$,
  'virada de uma empresa que não é espaço');

-- A virada.
SELECT public.akuris_virar_espaco('c0000000-0000-4000-8000-000000000011',
  (SELECT id FROM public.planos WHERE codigo = 'grc_manager'), 'trial');
RESET ROLE;

SELECT pg_temp.verifica(
  (SELECT consultoria_id IS NULL AND plano_id = (SELECT id FROM public.planos WHERE codigo = 'grc_manager')
          AND status_licenca = 'trial' AND data_inicio_trial IS NOT NULL AND creditos_consumidos = 0 AND ativo
   FROM public.empresas WHERE id = 'c0000000-0000-4000-8000-000000000011'),
  'o E1 é agora uma conta própria, com o plano e a licença escolhidos');
SELECT pg_temp.verifica(
  (SELECT count(*) FROM public.consultoria_acessos WHERE empresa_id = 'c0000000-0000-4000-8000-000000000011') = 0,
  'os acessos da consultoria ao E1 foram apagados');
SELECT pg_temp.verifica(
  (SELECT empresa_id FROM public.profiles WHERE user_id = 'c0000000-0000-4000-8000-0000000000a2')
    = 'c0000000-0000-4000-8000-000000000001',
  'o consC, que estava dentro, voltou à casa');
SELECT pg_temp.verifica(
  (SELECT creditos_consumidos FROM public.empresas WHERE id = 'c0000000-0000-4000-8000-000000000001') = 1,
  'o histórico de créditos da consultoria não muda');
SELECT pg_temp.verifica(
  (SELECT count(*) FROM public.ativos WHERE empresa_id = 'c0000000-0000-4000-8000-000000000011') = 1,
  'os dados do cliente ficaram com ele');
SELECT pg_temp.verifica(
  EXISTS (SELECT 1 FROM public.audit_logs WHERE action = 'akuris_virar_espaco'
          AND record_id = 'c0000000-0000-4000-8000-000000000011'),
  'a virada fica na auditoria');

-- A consultoria deixa de ver o cliente.
SELECT pg_temp.como('c0000000-0000-4000-8000-0000000000a1');
SELECT pg_temp.deve_falhar($$SELECT public.entrar_empresa('c0000000-0000-4000-8000-000000000011')$$,
  'adminC entra no cliente que virou conta própria');
SELECT pg_temp.verifica(
  NOT EXISTS (SELECT 1 FROM public.consultoria_carteira() WHERE empresa_id = 'c0000000-0000-4000-8000-000000000011'),
  'o cliente saiu da carteira');
RESET ROLE;
SELECT set_config('request.jwt.claims', '{"role":"service_role"}', true);
SET LOCAL ROLE service_role;
SELECT pg_temp.verifica(
  NOT EXISTS (SELECT 1 FROM public.destinatarios_da_empresa('c0000000-0000-4000-8000-000000000011', false)
              WHERE user_id::text LIKE 'c0%'),
  'os avisos do cliente deixam de ir para a consultoria');
SELECT pg_temp.verifica(
  NOT public.pessoa_da_empresa('c0000000-0000-4000-8000-0000000000a2', 'c0000000-0000-4000-8000-000000000011'),
  'o consC deixou de ser da equipa do cliente');
RESET ROLE;
