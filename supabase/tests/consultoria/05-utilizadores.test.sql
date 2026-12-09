-- Dentro de um espaço, a equipa da consultoria aparece nas listas de pessoas.

-- adminC entra no E1; consC fica em casa (tem acesso ao E1, papel user).
SELECT pg_temp.como('c0000000-0000-4000-8000-0000000000a1');
SELECT public.entrar_empresa('c0000000-0000-4000-8000-000000000011');
SELECT pg_temp.verifica(
  (SELECT count(*) FROM public.usuarios_da_empresa()
   WHERE user_id IN ('c0000000-0000-4000-8000-0000000000a1', 'c0000000-0000-4000-8000-0000000000a2')) = 2,
  'no E1, a lista tem o adminC e o consC (que está em casa)');
SELECT pg_temp.verifica(
  (SELECT role FROM public.usuarios_da_empresa() WHERE user_id = 'c0000000-0000-4000-8000-0000000000a2') = 'user',
  'o consC aparece com o papel que tem no espaço');
SELECT pg_temp.verifica(
  (SELECT count(*) FROM public.profiles WHERE user_id = 'c0000000-0000-4000-8000-0000000000a2') = 1,
  'no E1, o nome do consC resolve-se pela leitura normal de profiles');
SELECT pg_temp.verifica(
  (SELECT count(*) FROM public.usuarios_da_empresa() WHERE user_id = 'd0000000-0000-4000-8000-0000000000a1') = 0,
  'ninguém de outra consultoria aparece');
RESET ROLE;

-- adminC entra no E2 (onde o consC não tem acesso): o consC não aparece.
SELECT pg_temp.como('c0000000-0000-4000-8000-0000000000a1');
SELECT public.entrar_empresa('c0000000-0000-4000-8000-000000000012');
SELECT pg_temp.verifica(
  (SELECT count(*) FROM public.usuarios_da_empresa() WHERE user_id = 'c0000000-0000-4000-8000-0000000000a2') = 0,
  'no E2, o consC (sem acesso) não aparece');
SELECT public.entrar_empresa('c0000000-0000-4000-8000-000000000001');
RESET ROLE;

-- Empresa B2B: só a sua gente; consultores invisíveis.
SELECT pg_temp.como('b0000000-0000-4000-8000-0000000000a1');
SELECT pg_temp.verifica(
  (SELECT count(*) FROM public.usuarios_da_empresa()) = 3
  AND (SELECT count(*) FROM public.usuarios_da_empresa() WHERE user_id::text LIKE 'c0%') = 0,
  'adminB vê só as 3 pessoas da B');
SELECT pg_temp.verifica(
  (SELECT count(*) FROM public.profiles WHERE user_id = 'c0000000-0000-4000-8000-0000000000a2') = 0,
  'adminB não lê o perfil de um consultor');
RESET ROLE;

-- Outra consultoria dentro do seu espaço não vê ninguém de C.
SELECT pg_temp.como('d0000000-0000-4000-8000-0000000000a1');
SELECT public.entrar_empresa('d0000000-0000-4000-8000-000000000011');
SELECT pg_temp.verifica(
  (SELECT count(*) FROM public.profiles WHERE user_id::text LIKE 'c0%') = 0,
  'adminD no F1 não lê perfis da consultoria C');
SELECT public.entrar_empresa('d0000000-0000-4000-8000-000000000001');
RESET ROLE;

-- A função de membros não serve para espreitar espaços alheios.
SELECT pg_temp.como('b0000000-0000-4000-8000-0000000000a1');
SELECT pg_temp.verifica(
  (SELECT count(*) FROM public.membros_do_espaco('c0000000-0000-4000-8000-000000000011')) = 0,
  'adminB não lista a equipa de um espaço onde não está');
RESET ROLE;
