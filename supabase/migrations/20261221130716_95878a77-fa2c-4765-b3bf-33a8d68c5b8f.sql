REVOKE SELECT ON public.denuncias FROM authenticated;
REVOKE SELECT ON public.denuncias FROM PUBLIC, anon;

GRANT SELECT (
  id, empresa_id, protocolo, anonima, nivel_identificacao, categoria_id,
  titulo, descricao, gravidade, status, responsavel_id,
  data_atribuicao, data_inicio_investigacao, data_conclusao,
  parecer_final, resultado, medidas_adotadas, data_parecer,
  politica_aceita, created_at, updated_at,
  local_ocorrencia, data_ocorrencia, testemunhas, evidencias_descricao,
  data_acusacao_recebimento, prazo_acusacao, prazo_retorno,
  risco_id, plano_acao_id, incidente_id,
  conservacao_suspensa, conservacao_motivo, conservacao_suspensa_em, conservacao_suspensa_por
) ON public.denuncias TO authenticated;

DO $verifica$
DECLARE
  c text;
BEGIN
  FOREACH c IN ARRAY ARRAY['nome_denunciante', 'email_denunciante', 'denunciante_telefone', 'ip_origem', 'user_agent',
                           'token_publico', 'token_acompanhamento_hash', 'token_acompanhamento_revoked_at'] LOOP
    IF has_column_privilege('authenticated', 'public.denuncias', c, 'SELECT') THEN
      RAISE EXCEPTION 'A coluna % continua legível por utilizadores com sessão', c;
    END IF;
  END LOOP;
  FOREACH c IN ARRAY ARRAY['id', 'empresa_id', 'protocolo', 'titulo', 'descricao', 'status', 'responsavel_id',
                           'nivel_identificacao', 'prazo_retorno', 'conservacao_suspensa', 'updated_at'] LOOP
    IF NOT has_column_privilege('authenticated', 'public.denuncias', c, 'SELECT') THEN
      RAISE EXCEPTION 'A coluna % deixou de ser legível', c;
    END IF;
  END LOOP;
  IF NOT has_table_privilege('service_role', 'public.denuncias', 'SELECT') THEN
    RAISE EXCEPTION 'O serviço perdeu a leitura de denuncias';
  END IF;
  IF NOT has_table_privilege('authenticated', 'public.denuncias', 'UPDATE') THEN
    RAISE EXCEPTION 'Quem trata perdeu a possibilidade de atualizar';
  END IF;
END
$verifica$;