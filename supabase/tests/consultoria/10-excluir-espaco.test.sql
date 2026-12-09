-- Excluir um espaço (exclusão segura da equipa Akuris) não leva consigo quem lá estava de visita.

SELECT pg_temp.como('c0000000-0000-4000-8000-0000000000a2');  -- consC entra no E1
SELECT public.entrar_empresa('c0000000-0000-4000-8000-000000000011');
RESET ROLE;

-- Como a função delete-empresa-safe faz (service role): apaga a empresa.
DELETE FROM public.empresas WHERE id = 'c0000000-0000-4000-8000-000000000011';

SELECT pg_temp.verifica(
  (SELECT empresa_id = 'c0000000-0000-4000-8000-000000000001' AND empresa_origem_id IS NULL
     FROM public.profiles WHERE user_id = 'c0000000-0000-4000-8000-0000000000a2'),
  'consC continua a existir e voltou à consultoria C');
