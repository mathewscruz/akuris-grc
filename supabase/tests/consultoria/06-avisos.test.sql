-- Avisos de um espaço chegam à consultoria onde quer que ela esteja.

-- adminC está dentro do E2; consC (acesso ao E1) está em casa.
SELECT pg_temp.como('c0000000-0000-4000-8000-0000000000a1');
SELECT public.entrar_empresa('c0000000-0000-4000-8000-000000000012');
RESET ROLE;
SELECT set_config('request.jwt.claims', '', true);
UPDATE public.profiles SET notificar_por_email = true, notificar_na_aplicacao = true WHERE role <> 'super_admin';

SELECT set_config('request.jwt.claims', '{"role":"service_role"}', true);
SET LOCAL ROLE service_role;

SELECT pg_temp.verifica(
  EXISTS (SELECT 1 FROM public.destinatarios_da_empresa('c0000000-0000-4000-8000-000000000011', true)
          WHERE user_id = 'c0000000-0000-4000-8000-0000000000a1'),
  'aviso de admin do E1 chega ao adminC, mesmo ele estando no E2');
SELECT pg_temp.verifica(
  NOT EXISTS (SELECT 1 FROM public.destinatarios_da_empresa('c0000000-0000-4000-8000-000000000011', true)
              WHERE user_id = 'c0000000-0000-4000-8000-0000000000a2'),
  'aviso só para admins não vai ao consC (papel user no E1)');
SELECT pg_temp.verifica(
  EXISTS (SELECT 1 FROM public.destinatarios_da_empresa('c0000000-0000-4000-8000-000000000011', false)
          WHERE user_id = 'c0000000-0000-4000-8000-0000000000a2'),
  'aviso para todos do E1 chega ao consC');
SELECT pg_temp.verifica(
  NOT EXISTS (SELECT 1 FROM public.destinatarios_da_empresa('c0000000-0000-4000-8000-000000000012', false)
              WHERE user_id = 'c0000000-0000-4000-8000-0000000000a2'),
  'aviso do E2 não chega ao consC (sem acesso ao E2)');
SELECT pg_temp.verifica(
  EXISTS (SELECT 1 FROM public.destinatarios_da_empresa('c0000000-0000-4000-8000-000000000001', true)
          WHERE user_id = 'c0000000-0000-4000-8000-0000000000a1'),
  'aviso da própria consultoria chega ao adminC mesmo dentro de um espaço');
SELECT pg_temp.verifica(
  (SELECT array_agg(user_id ORDER BY user_id) FROM public.destinatarios_da_empresa('b0000000-0000-4000-8000-000000000001', true))
  = ARRAY['b0000000-0000-4000-8000-0000000000a1'::uuid, 'f0000000-0000-4000-8000-0000000000a1'::uuid],
  'na B2B, os admins são os mesmos de hoje (admin + super_admin da empresa)');
SELECT pg_temp.verifica(
  NOT EXISTS (SELECT 1 FROM public.destinatarios_da_empresa('d0000000-0000-4000-8000-000000000011', false)
              WHERE user_id::text LIKE 'c0%'),
  'avisos de um espaço de D não chegam a C');
RESET ROLE;

-- Notificação in-app criada dentro de um espaço.
SELECT pg_temp.como('c0000000-0000-4000-8000-0000000000a1');  -- no E2
SELECT pg_temp.verifica(
  public.criar_notificacao('c0000000-0000-4000-8000-0000000000a1', 'Teste', 'msg', 'info', '/riscos', '{}') IS NOT NULL,
  'adminC notifica-se a si próprio dentro do E2');
SELECT public.entrar_empresa('c0000000-0000-4000-8000-000000000011');
SELECT pg_temp.verifica(
  public.criar_notificacao('c0000000-0000-4000-8000-0000000000a2', 'Tarefa', 'msg', 'info', '/riscos', '{}') IS NOT NULL,
  'adminC no E1 notifica o consC, que está em casa');
SELECT public.entrar_empresa('c0000000-0000-4000-8000-000000000001');
RESET ROLE;
SELECT pg_temp.verifica(
  (SELECT empresa_id FROM public.notifications WHERE user_id = 'c0000000-0000-4000-8000-0000000000a2' AND title = 'Tarefa')
    = 'c0000000-0000-4000-8000-000000000011',
  'a notificação guarda o espaço de onde veio');
SELECT pg_temp.como('c0000000-0000-4000-8000-0000000000a1');
SELECT pg_temp.verifica(
  public.criar_notificacao('c0000000-0000-4000-8000-0000000000a2', 'Casa', 'msg', 'info', '/', '{}') IS NOT NULL,
  'em casa, adminC notifica o consC');
RESET ROLE;

SELECT pg_temp.como('b0000000-0000-4000-8000-0000000000a1');
SELECT pg_temp.deve_falhar(
  $$SELECT public.criar_notificacao('c0000000-0000-4000-8000-0000000000a2', 'x', 'x', 'info', '/', '{}')$$,
  'adminB notifica um consultor de C');
RESET ROLE;

-- Checagem "esta pessoa é desta empresa?" usada pelas edge functions.
SELECT set_config('request.jwt.claims', '{"role":"service_role"}', true);
SET LOCAL ROLE service_role;
SELECT pg_temp.verifica(public.pessoa_da_empresa('c0000000-0000-4000-8000-0000000000a2', 'c0000000-0000-4000-8000-000000000011'),
  'consC (em casa) é da equipa do E1');
SELECT pg_temp.verifica(NOT public.pessoa_da_empresa('c0000000-0000-4000-8000-0000000000a2', 'c0000000-0000-4000-8000-000000000012'),
  'consC não é do E2');
SELECT pg_temp.verifica(public.pessoa_da_empresa('c0000000-0000-4000-8000-0000000000a1', 'c0000000-0000-4000-8000-000000000012'),
  'adminC é do E2');
SELECT pg_temp.verifica(public.pessoa_da_empresa('c0000000-0000-4000-8000-0000000000a2', 'c0000000-0000-4000-8000-000000000001'),
  'consC é da consultoria');
SELECT pg_temp.verifica(NOT public.pessoa_da_empresa('b0000000-0000-4000-8000-0000000000a1', 'c0000000-0000-4000-8000-000000000011'),
  'adminB não é do E1');
SELECT pg_temp.verifica(public.pessoa_da_empresa('b0000000-0000-4000-8000-0000000000a2', 'b0000000-0000-4000-8000-000000000001'),
  'userB é da B');
RESET ROLE;
