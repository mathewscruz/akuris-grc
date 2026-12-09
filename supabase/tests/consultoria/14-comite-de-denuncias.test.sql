-- A comissão do canal de denúncias de um cliente: quem a consultoria é, e quem deixa de ser.

-- 1) Cliente novo: o canal nasce com comissão (os admins da consultoria), não vazio.
UPDATE public.empresas SET limite_espacos_cliente = 5 WHERE id = 'c0000000-0000-4000-8000-000000000001';
SELECT pg_temp.como('c0000000-0000-4000-8000-0000000000a1');
CREATE TEMP TABLE novo AS SELECT public.consultoria_criar_espaco('Cliente Novo', 'BR', 'BRL') AS id;
RESET ROLE;
SELECT pg_temp.verifica(
  EXISTS (SELECT 1 FROM public.denuncias_comite k JOIN novo n ON k.empresa_id = n.id
          WHERE k.user_id = 'c0000000-0000-4000-8000-0000000000a1'),
  'o admin da consultoria está na comissão do cliente novo');

-- 2) Tirar o acesso a um consultor tira-o também da comissão desse cliente.
INSERT INTO public.denuncias_comite (empresa_id, user_id, papel)
VALUES ('c0000000-0000-4000-8000-000000000011', 'c0000000-0000-4000-8000-0000000000a2', 'gestor');
SELECT pg_temp.como('c0000000-0000-4000-8000-0000000000a1');
SELECT public.consultoria_remover_acesso('c0000000-0000-4000-8000-0000000000a2', 'c0000000-0000-4000-8000-000000000011');
RESET ROLE;
SELECT pg_temp.verifica(
  NOT EXISTS (SELECT 1 FROM public.denuncias_comite WHERE empresa_id = 'c0000000-0000-4000-8000-000000000011'
              AND user_id = 'c0000000-0000-4000-8000-0000000000a2'),
  'sem acesso ao cliente, fora da comissão');

-- 3) Virada: ninguém da consultoria fica na comissão do antigo cliente.
INSERT INTO public.denuncias_comite (empresa_id, user_id, papel)
VALUES ('c0000000-0000-4000-8000-000000000011', 'c0000000-0000-4000-8000-0000000000a1', 'gestor')
ON CONFLICT DO NOTHING;
SELECT pg_temp.como('f0000000-0000-4000-8000-0000000000a1');
SELECT public.akuris_virar_espaco('c0000000-0000-4000-8000-000000000011',
  (SELECT id FROM public.planos WHERE codigo = 'grc_manager'), 'trial');
RESET ROLE;
SELECT pg_temp.verifica(
  NOT EXISTS (SELECT 1 FROM public.denuncias_comite WHERE empresa_id = 'c0000000-0000-4000-8000-000000000011'),
  'depois da virada a comissão fica para o cliente formar (o primeiro admin entra ao ser criado)');
