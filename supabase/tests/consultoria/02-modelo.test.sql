-- O modelo: plano Partner, consultoria e espaços de cliente.

SELECT pg_temp.verifica(
  (SELECT permite_espacos_cliente FROM public.planos WHERE codigo = 'partner'),
  'existe o plano Partner e ele permite espaços de cliente');
SELECT pg_temp.verifica(
  NOT (SELECT permite_espacos_cliente FROM public.planos WHERE codigo = 'grc_manager'),
  'planos B2B não permitem espaços');

SELECT pg_temp.verifica(public.e_consultoria('c0000000-0000-4000-8000-000000000001'), 'C é consultoria');
SELECT pg_temp.verifica(NOT public.e_consultoria('b0000000-0000-4000-8000-000000000001'), 'B não é consultoria');
SELECT pg_temp.verifica(NOT public.e_consultoria('c0000000-0000-4000-8000-000000000011'),
  'um espaço (mesmo com o plano Partner herdado) não é consultoria');

SELECT pg_temp.verifica(
  public.empresa_pagadora('c0000000-0000-4000-8000-000000000011') = 'c0000000-0000-4000-8000-000000000001',
  'quem paga o espaço E1 é a consultoria C');
SELECT pg_temp.verifica(
  public.empresa_pagadora('b0000000-0000-4000-8000-000000000001') = 'b0000000-0000-4000-8000-000000000001',
  'empresa B2B paga por si');

-- Só se pendura um espaço numa consultoria de verdade, e espaços não têm espaços.
SELECT pg_temp.deve_falhar(
  $$INSERT INTO public.empresas (nome, consultoria_id) VALUES ('X', 'b0000000-0000-4000-8000-000000000001')$$,
  'espaço pendurado numa empresa B2B');
SELECT pg_temp.deve_falhar(
  $$INSERT INTO public.empresas (nome, consultoria_id) VALUES ('X', 'c0000000-0000-4000-8000-000000000011')$$,
  'espaço pendurado noutro espaço');
SELECT pg_temp.deve_falhar(
  $$UPDATE public.empresas SET consultoria_id = 'd0000000-0000-4000-8000-000000000001'
    WHERE id = 'c0000000-0000-4000-8000-000000000001'$$,
  'consultoria com espaços passa a ser espaço de outra');

-- O cliente não mexe na ligação à consultoria nem no limite.
SELECT pg_temp.como('b0000000-0000-4000-8000-0000000000a1');  -- adminB
SELECT pg_temp.deve_falhar(
  $$UPDATE public.empresas SET consultoria_id = 'c0000000-0000-4000-8000-000000000001'
    WHERE id = 'b0000000-0000-4000-8000-000000000001'$$,
  'admin B2B pendura a própria empresa numa consultoria');
RESET ROLE;
SELECT pg_temp.como('c0000000-0000-4000-8000-0000000000a1');  -- adminC
SELECT pg_temp.deve_falhar(
  $$UPDATE public.empresas SET limite_espacos_cliente = 99 WHERE id = 'c0000000-0000-4000-8000-000000000001'$$,
  'admin da consultoria aumenta o próprio limite');

-- Acessos: só se leem os próprios ou os dos espaços da sua consultoria; ninguém escreve diretamente.
SELECT pg_temp.verifica(
  (SELECT count(*) FROM public.consultoria_acessos) = 1, 'adminC vê o acesso do consC ao E1');
SELECT pg_temp.deve_falhar(
  $$INSERT INTO public.consultoria_acessos (user_id, empresa_id, role)
    VALUES ('c0000000-0000-4000-8000-0000000000a1', 'c0000000-0000-4000-8000-000000000012', 'admin')$$,
  'escrita direta em consultoria_acessos');
RESET ROLE;
SELECT pg_temp.como('d0000000-0000-4000-8000-0000000000a1');  -- adminD
SELECT pg_temp.verifica(
  (SELECT count(*) FROM public.consultoria_acessos) = 0, 'adminD não vê acessos da consultoria C');
RESET ROLE;
SELECT pg_temp.como('b0000000-0000-4000-8000-0000000000a1');  -- adminB
SELECT pg_temp.verifica(
  (SELECT count(*) FROM public.consultoria_acessos) = 0, 'adminB não vê acessos de consultorias');
RESET ROLE;
