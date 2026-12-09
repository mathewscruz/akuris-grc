-- Quem gere as pessoas: dentro de um cliente ninguém mexe nas contas dos consultores;
-- em casa, o admin da consultoria vê e traz de volta quem está num cliente.

-- Regressão: um admin B2B continua a conseguir editar as pessoas da empresa dele.
SELECT pg_temp.como('b0000000-0000-4000-8000-0000000000a1');
UPDATE public.profiles SET nome = 'User B editado' WHERE user_id = 'b0000000-0000-4000-8000-0000000000a2';
RESET ROLE;
SELECT pg_temp.verifica(
  (SELECT nome = 'User B editado' FROM public.profiles WHERE user_id = 'b0000000-0000-4000-8000-0000000000a2'),
  'admin B2B edita o perfil de um usuário da empresa');

-- consC passa a admin no E1 e entra; o dono (adminC) também entra no E1.
SELECT pg_temp.como('c0000000-0000-4000-8000-0000000000a1');
SELECT public.consultoria_definir_acesso('c0000000-0000-4000-8000-0000000000a2', 'c0000000-0000-4000-8000-000000000011', 'admin', NULL);
RESET ROLE;
SELECT pg_temp.como('c0000000-0000-4000-8000-0000000000a2');
SELECT public.entrar_empresa('c0000000-0000-4000-8000-000000000011');
RESET ROLE;
SELECT pg_temp.como('c0000000-0000-4000-8000-0000000000a1');
SELECT public.entrar_empresa('c0000000-0000-4000-8000-000000000011');
RESET ROLE;

-- consC (admin dentro do E1) tenta desativar a conta do dono.
SELECT pg_temp.como('c0000000-0000-4000-8000-0000000000a2');
UPDATE public.profiles SET ativo = false WHERE user_id = 'c0000000-0000-4000-8000-0000000000a1';
RESET ROLE;
SELECT pg_temp.verifica(
  (SELECT ativo FROM public.profiles WHERE user_id = 'c0000000-0000-4000-8000-0000000000a1'),
  'admin dentro de um cliente não mexe na conta de outro consultor de visita');

-- O dono volta a casa; consC continua no E1.
SELECT pg_temp.como('c0000000-0000-4000-8000-0000000000a1');
SELECT public.entrar_empresa('c0000000-0000-4000-8000-000000000001');
SELECT pg_temp.verifica(
  (SELECT count(*) = 1 FROM public.profiles WHERE user_id = 'c0000000-0000-4000-8000-0000000000a2'),
  'em casa, o admin vê o consultor que está num cliente');
SELECT public.consultoria_trazer_de_volta('c0000000-0000-4000-8000-0000000000a2');
RESET ROLE;
SELECT pg_temp.verifica(
  (SELECT empresa_id = 'c0000000-0000-4000-8000-000000000001' AND empresa_origem_id IS NULL
     FROM public.profiles WHERE user_id = 'c0000000-0000-4000-8000-0000000000a2'),
  'trazer de volta devolve o consultor à consultoria');

-- Só o admin da própria consultoria, a partir de casa.
SELECT pg_temp.como('d0000000-0000-4000-8000-0000000000a1');
SELECT pg_temp.deve_falhar(
  $$SELECT public.consultoria_trazer_de_volta('c0000000-0000-4000-8000-0000000000a2')$$,
  'admin de outra consultoria');
RESET ROLE;
SELECT pg_temp.como('c0000000-0000-4000-8000-0000000000a2');
SELECT pg_temp.deve_falhar(
  $$SELECT public.consultoria_trazer_de_volta('c0000000-0000-4000-8000-0000000000a1')$$,
  'consultor que não é admin em casa');
RESET ROLE;
