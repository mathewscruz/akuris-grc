-- A exportação ao arquivar não leva o que é sigiloso: denúncias (só a comissão vê,
-- e o denunciante pode estar identificado) e segredos de integração.
SELECT pg_temp.verifica(
  NOT EXISTS (SELECT 1 FROM public.consultoria_tabelas_exportaveis() t(n)
              WHERE n LIKE 'denuncia%' OR n IN ('integracoes_config', 'endpoint_enrollment_tokens',
                                                'due_diligence_integrations', 'api_keys', 'email_acao_tokens')
                 OR n LIKE 'integration\_%'),
  'nada de denúncias nem segredos na exportação');
SELECT pg_temp.verifica(
  EXISTS (SELECT 1 FROM public.consultoria_tabelas_exportaveis() t(n) WHERE n = 'riscos'),
  'os dados de trabalho (ex.: riscos) vão na exportação');
SELECT pg_temp.verifica(
  NOT has_function_privilege('authenticated', 'public.consultoria_tabelas_exportaveis()', 'EXECUTE'),
  'a lista é interna');
SELECT pg_temp.verifica(
  EXISTS (SELECT 1 FROM public.consultoria_tabelas_exportaveis() t(n) WHERE n = 'access_reviews')
  AND 'link_token' = ANY (public.consultoria_colunas_sigilosas('access_reviews')),
  'tabela de trabalho com link público vai, mas sem o token');
-- Uma linha exportada de verdade não leva a coluna de segredo.
SELECT pg_temp.verifica(
  (SELECT NOT (('{"a":1,"link_token":"x"}'::jsonb - public.consultoria_colunas_sigilosas('access_reviews')) ? 'link_token')),
  'o operador de retirada tira a coluna');
