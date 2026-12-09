-- Plano, créditos e licença são da Akuris, não do cliente.
-- Antes desta correção, o admin de qualquer empresa podia, por UPDATE direto à API,
-- subir o próprio plano, zerar os créditos de IA e mudar a licença.

SELECT pg_temp.como('b0000000-0000-4000-8000-0000000000a1');  -- adminB

SELECT pg_temp.deve_falhar(
  $$UPDATE public.empresas SET plano_id = (SELECT id FROM public.planos WHERE codigo = 'governaii_enterprise')
    WHERE id = 'b0000000-0000-4000-8000-000000000001'$$,
  'admin de cliente sobe o próprio plano');
SELECT pg_temp.deve_falhar(
  $$UPDATE public.empresas SET creditos_consumidos = 0 WHERE id = 'b0000000-0000-4000-8000-000000000001'$$,
  'admin de cliente zera os créditos de IA');
SELECT pg_temp.deve_falhar(
  $$UPDATE public.empresas SET status_licenca = 'trial', data_fim_assinatura = now() + interval '10 years'
    WHERE id = 'b0000000-0000-4000-8000-000000000001'$$,
  'admin de cliente estende a licença');
SELECT pg_temp.deve_falhar(
  $$UPDATE public.empresas SET data_inicio_trial = now() WHERE id = 'b0000000-0000-4000-8000-000000000001'$$,
  'admin de cliente reinicia o trial');
SELECT pg_temp.deve_falhar(
  $$UPDATE public.empresas SET plano_restringe_modulos = false WHERE id = 'b0000000-0000-4000-8000-000000000001'$$,
  'admin de cliente liberta todos os módulos');

-- O que o cliente edita hoje continua a funcionar.
WITH u AS (
  UPDATE public.empresas SET nome = 'Empresa B (novo nome)'
  WHERE id = 'b0000000-0000-4000-8000-000000000001' RETURNING 1)
SELECT pg_temp.verifica((SELECT count(*) FROM u) = 1, 'admin de cliente continua a poder mudar o nome');

-- O débito de crédito (chamado pelo servidor, com a sessão do utilizador) continua a funcionar.
RESET ROLE;
SELECT set_config('role', 'service_role', true);
SELECT pg_temp.verifica(
  (public.consume_ai_credit_idempotente('b0000000-0000-4000-8000-000000000001',
     'b0000000-0000-4000-8000-0000000000a1', 'teste', 'chave-1', 'teste') ->> 'charged')::boolean,
  'consumo de crédito pelo servidor continua a debitar');

RESET ROLE;
SELECT pg_temp.verifica(
  (SELECT creditos_consumidos FROM public.empresas WHERE id = 'b0000000-0000-4000-8000-000000000001') = 6,
  'o débito ficou registado na empresa');

-- Empresa suspensa: o admin não se reativa sozinho (nem às empresas que dependem dela).
UPDATE public.empresas SET ativo = false WHERE id = 'b0000000-0000-4000-8000-000000000001';
SELECT pg_temp.como('b0000000-0000-4000-8000-0000000000a1');
SELECT pg_temp.deve_falhar(
  $$UPDATE public.empresas SET ativo = true WHERE id = 'b0000000-0000-4000-8000-000000000001'$$,
  'admin reativa a própria empresa suspensa');
RESET ROLE;
UPDATE public.empresas SET ativo = true WHERE id = 'b0000000-0000-4000-8000-000000000001';

-- A equipa Akuris (super-admin) continua a gerir planos e licenças.
SELECT pg_temp.como('f0000000-0000-4000-8000-0000000000a1');  -- super
WITH u AS (
  UPDATE public.empresas SET plano_id = (SELECT id FROM public.planos WHERE codigo = 'governaii_enterprise'),
                             creditos_consumidos = 0
  WHERE id = 'b0000000-0000-4000-8000-000000000001' RETURNING 1)
SELECT pg_temp.verifica((SELECT count(*) FROM u) = 1, 'super-admin muda plano e créditos');
RESET ROLE;
