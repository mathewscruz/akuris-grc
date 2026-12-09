-- A equipa de um espaço: quem da consultoria lá trabalha, com que papel e perfil.

-- consC está dentro do E1 (empresa_id = E1): mesmo assim aparece na equipa da casa.
SELECT pg_temp.como('c0000000-0000-4000-8000-0000000000a2');
SELECT public.entrar_empresa('c0000000-0000-4000-8000-000000000011');
RESET ROLE;

SELECT pg_temp.como('c0000000-0000-4000-8000-0000000000a1');  -- adminC, em casa
SELECT pg_temp.verifica(
  (SELECT count(*) = 2 FROM public.consultoria_equipa('c0000000-0000-4000-8000-000000000011')),
  'a equipa lista os dois da consultoria C (adminC e consC), mesmo com consC dentro do E1');
SELECT pg_temp.verifica(
  (SELECT acesso_role = 'user' AND acesso_perfil_id = 'c0000000-0000-4000-8000-0000000001c1' AND NOT e_admin_da_casa
     FROM public.consultoria_equipa('c0000000-0000-4000-8000-000000000011')
    WHERE user_id = 'c0000000-0000-4000-8000-0000000000a2'),
  'consC tem acesso ao E1 como user com o perfil Consultor');
SELECT pg_temp.verifica(
  (SELECT acesso_role IS NULL FROM public.consultoria_equipa('c0000000-0000-4000-8000-000000000012')
    WHERE user_id = 'c0000000-0000-4000-8000-0000000000a2'),
  'consC não tem acesso ao E2');
SELECT pg_temp.verifica(
  (SELECT e_admin_da_casa FROM public.consultoria_equipa('c0000000-0000-4000-8000-000000000012')
    WHERE user_id = 'c0000000-0000-4000-8000-0000000000a1'),
  'adminC é admin da casa (acesso implícito a todos os espaços)');
SELECT pg_temp.deve_falhar(
  $$SELECT * FROM public.consultoria_equipa('d0000000-0000-4000-8000-000000000011')$$,
  'espaço de outra consultoria');
RESET ROLE;

SELECT pg_temp.como('c0000000-0000-4000-8000-0000000000a2');  -- consC não gere
SELECT pg_temp.deve_falhar(
  $$SELECT * FROM public.consultoria_equipa('c0000000-0000-4000-8000-000000000011')$$,
  'só o admin da consultoria vê a equipa');
RESET ROLE;
