-- O saldo de IA que o utilizador vê é o de quem paga: dentro de um cliente, o da consultoria.
UPDATE public.empresas SET creditos_consumidos = 7 WHERE id = 'c0000000-0000-4000-8000-000000000001';

SELECT pg_temp.como('c0000000-0000-4000-8000-0000000000a2');
SELECT public.entrar_empresa('c0000000-0000-4000-8000-000000000011');
SELECT pg_temp.verifica(
  (SELECT (s->>'consumidos')::int = 7 AND s->>'franquia' IS NOT NULL FROM (SELECT public.saldo_creditos_ia() AS s) x),
  'dentro do E1, o saldo é o da consultoria C');
RESET ROLE;

SELECT pg_temp.como('b0000000-0000-4000-8000-0000000000a2');
SELECT pg_temp.verifica(
  (SELECT (s->>'consumidos')::int = 5 FROM (SELECT public.saldo_creditos_ia() AS s) x),
  'na empresa B2B, o saldo é o da própria empresa');
RESET ROLE;
