-- Modo Consultoria (6/7) — a carteira da consultoria.
--
-- Tudo o que a consultoria faz sobre os seus clientes passa por estas RPCs: criar
-- espaço (dentro do limite), definir quem da equipa trabalha em cada cliente,
-- arquivar/reativar, exportar os dados de um cliente e ver a carteira com
-- indicadores medidos. Só o admin da consultoria, a partir de casa, gere; os
-- consultores veem a carteira dos clientes a que têm acesso.

-- ── Canal de denúncia: separar o "fazer" do "quem pode pedir" ───────────────
-- A criação de um espaço pela consultoria tem de provisionar o canal do cliente,
-- mas quem cria não é super-admin nem admin do espaço (ainda). O corpo de
-- produção (09/12/2026) passa para uma função interna; a pública mantém a mesma
-- verificação e chama-a.

CREATE OR REPLACE FUNCTION public.provisionar_canal_denuncia_sistema(p_empresa_id uuid)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
BEGIN

  INSERT INTO public.denuncias_configuracoes (
    empresa_id, ativo, token_publico, permitir_anonimas, requerer_email,
    texto_apresentacao, politica_privacidade, notificar_administradores
  )
  VALUES (
    p_empresa_id, true, public.gerar_token_publico(), true, false,
    'Este canal permite comunicar, de forma segura e confidencial, situações que violem as normas internas ou a legislação aplicável.',
    /* Sem isto o canal nasce incapaz de receber uma denúncia: o formulário não
       tem política para mostrar, não pede consentimento, e a RPC recusa. */
    public.politica_privacidade_padrao(),
    true
  )
  ON CONFLICT (empresa_id) DO NOTHING;

  INSERT INTO public.denuncias_categorias (empresa_id, nome, descricao, cor, ativo)
  SELECT p_empresa_id, v.nome, v.descricao, v.cor, true
  FROM (VALUES
    ('Assédio', 'Assédio moral ou sexual', '#EF4444'),
    ('Fraude', 'Fraude, furto ou desvio de recursos', '#F59E0B'),
    ('Corrupção', 'Suborno, corrupção ou conflito de interesses', '#8B5CF6'),
    ('Discriminação', 'Discriminação ou preconceito', '#EC4899'),
    ('Segurança', 'Segurança da informação ou do trabalho', '#3B82F6'),
    ('Outros', 'Outras situações', '#64748B')
  ) AS v(nome, descricao, cor)
  WHERE NOT EXISTS (
    SELECT 1 FROM public.denuncias_categorias c
    WHERE c.empresa_id = p_empresa_id AND lower(c.nome) = lower(v.nome)
  );

  PERFORM public.semear_comite_denuncias(p_empresa_id);
END
$function$;

CREATE OR REPLACE FUNCTION public.provisionar_canal_denuncia(p_empresa_id uuid)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
BEGIN
  /*
    Quem provisiona é super_admin, OU admin da PRÓPRIA empresa.

    `is_admin_or_super_admin()` sozinho não chega: verifica o papel, não a
    empresa — e um admin da empresa B provisionaria canal na empresa A na
    mesma. Provado. O caso legítimo do fluxo de criação de empresa é sempre
    super_admin (só eles criam empresa), por isso o admin comum fica preso à
    sua própria empresa e o fluxo de onboarding continua a funcionar.
  */
  IF NOT (
    public.is_super_admin()
    OR (public.is_admin_or_super_admin() AND p_empresa_id = public.get_user_empresa_id())
  ) THEN
    RAISE EXCEPTION 'acesso negado: provisionar canal exige super_admin ou o admin da própria empresa'
      USING ERRCODE = '42501';
  END IF;

  PERFORM public.provisionar_canal_denuncia_sistema(p_empresa_id);
END
$function$;

REVOKE EXECUTE ON FUNCTION public.provisionar_canal_denuncia_sistema(uuid) FROM PUBLIC, anon, authenticated;

-- ── Quem pode gerir a carteira ──────────────────────────────────────────────
-- Devolve a consultoria de quem chama, se for admin dela e estiver em casa.
CREATE OR REPLACE FUNCTION public.consultoria_exige_admin_em_casa()
RETURNS uuid
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path TO 'public', 'pg_temp'
AS $function$
DECLARE v_casa uuid;
BEGIN
  IF auth.uid() IS NULL OR NOT public.has_valid_mfa_session() THEN
    RAISE EXCEPTION 'Sessão inválida' USING ERRCODE = '42501';
  END IF;
  SELECT p.empresa_id INTO v_casa FROM public.profiles p
  WHERE p.user_id = auth.uid() AND p.ativo AND p.empresa_origem_id IS NULL
    AND p.role IN ('admin', 'super_admin');
  IF v_casa IS NULL OR NOT public.e_consultoria(v_casa) THEN
    RAISE EXCEPTION 'Só o admin da consultoria, a partir da consultoria, gere a carteira.' USING ERRCODE = '42501';
  END IF;
  RETURN v_casa;
END;
$function$;

CREATE OR REPLACE FUNCTION public.consultoria_espaco_da_casa(p_espaco uuid, p_casa uuid)
RETURNS void
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path TO 'public', 'pg_temp'
AS $function$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.empresas WHERE id = p_espaco AND consultoria_id = p_casa) THEN
    RAISE EXCEPTION 'Este cliente não é da sua consultoria.' USING ERRCODE = '42501';
  END IF;
END;
$function$;

-- ── Criar espaço ───────────────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION public.consultoria_criar_espaco(p_nome text, p_jurisdicao text, p_moeda text)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public', 'pg_temp'
AS $function$
DECLARE
  v_casa uuid := public.consultoria_exige_admin_em_casa();
  c public.empresas%ROWTYPE;
  v_id uuid;
BEGIN
  IF nullif(btrim(p_nome), '') IS NULL OR length(btrim(p_nome)) > 160 THEN
    RAISE EXCEPTION 'NOME_INVALIDO' USING ERRCODE = '22023';
  END IF;

  SELECT * INTO c FROM public.empresas WHERE id = v_casa FOR UPDATE;
  IF (SELECT count(*) FROM public.empresas
      WHERE consultoria_id = v_casa AND espaco_arquivado_em IS NULL) >= c.limite_espacos_cliente THEN
    RAISE EXCEPTION 'LIMITE_DE_ESPACOS' USING ERRCODE = '42501',
      DETAIL = format('limite=%s', c.limite_espacos_cliente);
  END IF;

  INSERT INTO public.empresas (nome, jurisdicao, moeda, consultoria_id, plano_id, plano_restringe_modulos,
                               status_licenca, ativo, data_inicio_trial, data_inicio_assinatura, data_fim_assinatura)
  VALUES (btrim(p_nome), nullif(btrim(p_jurisdicao), ''), coalesce(nullif(btrim(p_moeda), ''), c.moeda),
          v_casa, c.plano_id, c.plano_restringe_modulos,
          c.status_licenca, c.ativo, c.data_inicio_trial, c.data_inicio_assinatura, c.data_fim_assinatura)
  RETURNING id INTO v_id;

  PERFORM public.provisionar_canal_denuncia_sistema(v_id);

  INSERT INTO public.audit_logs (user_id, empresa_id, table_name, record_id, action, new_values)
  VALUES (auth.uid(), v_casa, 'empresas', v_id, 'consultoria_criar_espaco', jsonb_build_object('nome', btrim(p_nome)));
  RETURN v_id;
END;
$function$;

-- ── Equipa por cliente ─────────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION public.consultoria_definir_acesso(p_user uuid, p_espaco uuid, p_role public.user_role,
                                                             p_permission_profile_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public', 'pg_temp'
AS $function$
DECLARE v_casa uuid := public.consultoria_exige_admin_em_casa();
BEGIN
  PERFORM public.consultoria_espaco_da_casa(p_espaco, v_casa);
  IF public.empresa_casa(p_user) IS DISTINCT FROM v_casa THEN
    RAISE EXCEPTION 'Esta pessoa não é da sua consultoria.' USING ERRCODE = '42501';
  END IF;
  IF p_role IS NULL OR p_role = 'super_admin' THEN
    RAISE EXCEPTION 'PAPEL_INVALIDO' USING ERRCODE = '22023';
  END IF;
  IF p_role <> 'admin' AND p_permission_profile_id IS NULL THEN
    RAISE EXCEPTION 'PERFIL_OBRIGATORIO' USING ERRCODE = '22023';
  END IF;
  IF p_permission_profile_id IS NOT NULL AND NOT EXISTS (
       SELECT 1 FROM public.permission_profiles WHERE id = p_permission_profile_id AND empresa_id = v_casa) THEN
    RAISE EXCEPTION 'O perfil de permissão tem de ser da consultoria.' USING ERRCODE = '42501';
  END IF;

  INSERT INTO public.consultoria_acessos (user_id, empresa_id, role, permission_profile_id, concedido_por)
  VALUES (p_user, p_espaco, p_role, p_permission_profile_id, auth.uid())
  ON CONFLICT (user_id, empresa_id) DO UPDATE
    SET role = EXCLUDED.role, permission_profile_id = EXCLUDED.permission_profile_id,
        concedido_por = EXCLUDED.concedido_por;

  -- Se a pessoa está lá dentro, volta à casa: entra de novo já com os direitos novos.
  IF (SELECT empresa_id FROM public.profiles WHERE user_id = p_user) = p_espaco THEN
    PERFORM public.devolver_a_casa(p_user);
  END IF;

  INSERT INTO public.audit_logs (user_id, empresa_id, table_name, record_id, action, new_values)
  VALUES (auth.uid(), v_casa, 'consultoria_acessos', p_espaco, 'consultoria_definir_acesso',
          jsonb_build_object('user_id', p_user, 'espaco', p_espaco, 'role', p_role,
                             'permission_profile_id', p_permission_profile_id));
END;
$function$;

CREATE OR REPLACE FUNCTION public.consultoria_remover_acesso(p_user uuid, p_espaco uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public', 'pg_temp'
AS $function$
DECLARE v_casa uuid := public.consultoria_exige_admin_em_casa();
BEGIN
  PERFORM public.consultoria_espaco_da_casa(p_espaco, v_casa);
  DELETE FROM public.consultoria_acessos WHERE user_id = p_user AND empresa_id = p_espaco;
  IF NOT public.pode_entrar_empresa(p_user, p_espaco) THEN
    IF (SELECT empresa_id FROM public.profiles WHERE user_id = p_user) = p_espaco THEN
      PERFORM public.devolver_a_casa(p_user);
    END IF;
    -- Quem deixa de trabalhar no cliente deixa de receber as denúncias dele.
    DELETE FROM public.denuncias_comite WHERE empresa_id = p_espaco AND user_id = p_user;
  END IF;
  INSERT INTO public.audit_logs (user_id, empresa_id, table_name, record_id, action, old_values)
  VALUES (auth.uid(), v_casa, 'consultoria_acessos', p_espaco, 'consultoria_remover_acesso',
          jsonb_build_object('user_id', p_user, 'espaco', p_espaco));
END;
$function$;

-- ── Arquivar / reativar ────────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION public.consultoria_arquivar_espaco(p_espaco uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public', 'pg_temp'
AS $function$
DECLARE v_casa uuid := public.consultoria_exige_admin_em_casa(); v_user uuid;
BEGIN
  PERFORM public.consultoria_espaco_da_casa(p_espaco, v_casa);
  UPDATE public.empresas SET espaco_arquivado_em = now() WHERE id = p_espaco AND espaco_arquivado_em IS NULL;
  FOR v_user IN SELECT user_id FROM public.profiles WHERE empresa_id = p_espaco LOOP
    PERFORM public.devolver_a_casa(v_user);
  END LOOP;
  INSERT INTO public.audit_logs (user_id, empresa_id, table_name, record_id, action)
  VALUES (auth.uid(), v_casa, 'empresas', p_espaco, 'consultoria_arquivar_espaco');
END;
$function$;

CREATE OR REPLACE FUNCTION public.consultoria_reativar_espaco(p_espaco uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public', 'pg_temp'
AS $function$
DECLARE v_casa uuid := public.consultoria_exige_admin_em_casa(); c public.empresas%ROWTYPE;
BEGIN
  PERFORM public.consultoria_espaco_da_casa(p_espaco, v_casa);
  SELECT * INTO c FROM public.empresas WHERE id = v_casa FOR UPDATE;
  IF (SELECT count(*) FROM public.empresas
      WHERE consultoria_id = v_casa AND espaco_arquivado_em IS NULL) >= c.limite_espacos_cliente THEN
    RAISE EXCEPTION 'LIMITE_DE_ESPACOS' USING ERRCODE = '42501',
      DETAIL = format('limite=%s', c.limite_espacos_cliente);
  END IF;
  -- Volta com o plano e a licença atuais da consultoria.
  UPDATE public.empresas
     SET espaco_arquivado_em = NULL, plano_id = c.plano_id, ativo = c.ativo, status_licenca = c.status_licenca,
         data_inicio_trial = c.data_inicio_trial, data_inicio_assinatura = c.data_inicio_assinatura,
         data_fim_assinatura = c.data_fim_assinatura
   WHERE id = p_espaco;
  INSERT INTO public.audit_logs (user_id, empresa_id, table_name, record_id, action)
  VALUES (auth.uid(), v_casa, 'empresas', p_espaco, 'consultoria_reativar_espaco');
END;
$function$;

-- ── Carteira ───────────────────────────────────────────────────────────────
-- Indicadores medidos; NULL quando não há medição (nada estimado):
--   aderencia_media     média do último score registado de cada framework
--   riscos_altos        riscos ativos com severidade (residual, senão inicial) alto/crítico
--   incidentes_abertos  incidentes que não estão resolvidos/fechados/cancelados
--   tarefas_atrasadas   tarefas de projeto por concluir com prazo passado
--   creditos_gastos     créditos de IA gastos neste cliente (não estornados)
--   ultima_atividade    último registo de auditoria do cliente
CREATE OR REPLACE FUNCTION public.consultoria_carteira()
RETURNS TABLE(empresa_id uuid, nome text, arquivado boolean, aderencia_media numeric, riscos_altos integer,
              incidentes_abertos integer, tarefas_atrasadas integer, creditos_gastos integer,
              ultima_atividade timestamptz)
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public', 'pg_temp'
AS $function$
  WITH eu AS (
    SELECT auth.uid() AS uid, public.empresa_casa(auth.uid()) AS casa,
           public.papel_em_casa(auth.uid()) IN ('admin', 'super_admin') AS admin
    WHERE auth.uid() IS NOT NULL AND public.has_valid_mfa_session()
  ),
  espacos AS (
    SELECT e.id, e.nome, e.espaco_arquivado_em IS NOT NULL AS arquivado
    FROM eu JOIN public.empresas e ON e.consultoria_id = eu.casa
    WHERE public.e_consultoria(eu.casa)
      AND (eu.admin OR EXISTS (SELECT 1 FROM public.consultoria_acessos a
                               WHERE a.user_id = eu.uid AND a.empresa_id = e.id))
  )
  SELECT s.id, s.nome, s.arquivado,
    (SELECT round(avg(h.score), 1) FROM (
       SELECT DISTINCT ON (framework_id) score FROM public.gap_analysis_score_history
       WHERE gap_analysis_score_history.empresa_id = s.id ORDER BY framework_id, recorded_at DESC) h),
    (SELECT count(*)::int FROM public.riscos r WHERE r.empresa_id = s.id AND r.arquivado_em IS NULL
       AND r.status NOT IN ('arquivado', 'rascunho')
       AND coalesce(r.severidade_residual, r.severidade_inicial) IN ('alto', 'critico')),
    (SELECT count(*)::int FROM public.incidentes i WHERE i.empresa_id = s.id
       AND coalesce(i.status, '') NOT IN ('resolvido', 'fechado', 'encerrado', 'cancelado', 'concluido')),
    (SELECT count(*)::int FROM public.projeto_tarefas t JOIN public.projetos p ON p.id = t.projeto_id
       WHERE p.empresa_id = s.id AND t.concluida_em IS NULL
         AND coalesce(t.prazo, t.data_fim::date) < current_date),
    (SELECT count(*)::int FROM public.creditos_consumo c WHERE c.empresa_id = s.id AND NOT c.estornado),
    (SELECT max(l.created_at) FROM public.audit_logs l WHERE l.empresa_id = s.id)
  FROM espacos s
  ORDER BY s.arquivado, s.nome;
$function$;

-- ── Exportar os dados de um cliente ─────────────────────────────────────────
-- {tabela: [linhas]} de todas as tabelas públicas com empresa_id, filtradas pelo
-- espaço. Ficheiros do storage não vão (a UI di-lo). Tabelas de segredos e de
-- sessão ficam de fora.
-- Tabelas do cliente que a exportação leva. Fica de fora o que é sigiloso ou não é
-- dado de trabalho: denúncias (só a comissão as vê, com o denunciante às vezes
-- identificado), credenciais e segredos de integração, sessões e tokens, avisos,
-- pessoas e a própria empresa. Nas tabelas que vão, as colunas de segredo (tokens de
-- links públicos, chaves) são retiradas linha a linha — ver consultoria_colunas_sigilosas.
CREATE OR REPLACE FUNCTION public.consultoria_tabelas_exportaveis()
RETURNS SETOF text
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public', 'pg_temp'
AS $function$
  SELECT c.table_name::text FROM information_schema.columns c
  JOIN information_schema.tables t ON t.table_schema = c.table_schema AND t.table_name = c.table_name
  WHERE c.table_schema = 'public' AND c.column_name = 'empresa_id' AND t.table_type = 'BASE TABLE'
    AND c.table_name NOT IN ('mfa_codes', 'mfa_sessions', 'api_keys', 'api_inbound_webhooks',
                             'integracoes_config', 'due_diligence_integrations', 'endpoint_enrollment_tokens',
                             'email_acao_tokens', 'notifications', 'consultoria_acessos', 'profiles', 'empresas')
    AND c.table_name NOT LIKE 'denuncia%'
    AND c.table_name NOT LIKE 'integration\_%'
    AND c.table_name NOT LIKE '%token%'
    AND c.table_name NOT LIKE '%credential%'
    AND c.table_name NOT LIKE '%secret%'
  ORDER BY 1;
$function$;

-- Colunas que nunca saem, mesmo numa tabela exportada (links públicos, segredos).
CREATE OR REPLACE FUNCTION public.consultoria_colunas_sigilosas(p_tabela text)
RETURNS text[]
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public', 'pg_temp'
AS $function$
  SELECT coalesce(array_agg(column_name::text), '{}') FROM information_schema.columns
  WHERE table_schema = 'public' AND table_name = p_tabela
    AND column_name ~* '(token|secret|senha|password|api_key|chave_api|credencia)';
$function$;

REVOKE EXECUTE ON FUNCTION public.consultoria_tabelas_exportaveis(), public.consultoria_colunas_sigilosas(text)
  FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.consultoria_exportar_espaco(p_espaco uuid)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public', 'pg_temp'
AS $function$
DECLARE
  v_casa uuid := public.consultoria_exige_admin_em_casa();
  v_tabela text;
  v_linhas jsonb;
  v_saida jsonb := '{}'::jsonb;
BEGIN
  PERFORM public.consultoria_espaco_da_casa(p_espaco, v_casa);
  FOR v_tabela IN SELECT n FROM public.consultoria_tabelas_exportaveis() t(n)
  LOOP
    EXECUTE format('SELECT coalesce(jsonb_agg(to_jsonb(t) - $2), ''[]''::jsonb) FROM public.%I t WHERE t.empresa_id = $1',
                   v_tabela)
      INTO v_linhas USING p_espaco, public.consultoria_colunas_sigilosas(v_tabela);
    IF jsonb_array_length(v_linhas) > 0 THEN
      v_saida := v_saida || jsonb_build_object(v_tabela, v_linhas);
    END IF;
  END LOOP;

  INSERT INTO public.audit_logs (user_id, empresa_id, table_name, record_id, action)
  VALUES (auth.uid(), v_casa, 'empresas', p_espaco, 'consultoria_exportar_espaco');
  RETURN v_saida;
END;
$function$;


-- ── Contexto do utilizador (para o seletor de cliente e a faixa) ────────────
-- De dentro de um espaço a RLS não deixa ler a linha da consultoria; esta função
-- devolve só o necessário: nomes e ids da casa e do espaço atual.
CREATE OR REPLACE FUNCTION public.consultoria_contexto()
RETURNS jsonb
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public', 'pg_temp'
AS $function$
  SELECT jsonb_build_object(
    'casa_id', casa.id,
    'casa_nome', casa.nome,
    'e_consultoria', public.e_consultoria(casa.id),
    'pode_gerir', p.empresa_origem_id IS NULL AND p.role IN ('admin', 'super_admin') AND public.e_consultoria(casa.id),
    'em_espaco', p.empresa_origem_id IS NOT NULL,
    'espaco_id', CASE WHEN p.empresa_origem_id IS NOT NULL THEN atual.id END,
    'espaco_nome', CASE WHEN p.empresa_origem_id IS NOT NULL THEN atual.nome END,
    'limite_espacos', casa.limite_espacos_cliente,
    'espacos_ativos', (SELECT count(*) FROM public.empresas s
                       WHERE s.consultoria_id = casa.id AND s.espaco_arquivado_em IS NULL))
  FROM public.profiles p
  JOIN public.empresas casa ON casa.id = coalesce(p.empresa_origem_id, p.empresa_id)
  JOIN public.empresas atual ON atual.id = p.empresa_id
  WHERE p.user_id = auth.uid() AND public.has_valid_mfa_session();
$function$;

-- ── Equipa de um espaço ────────────────────────────────────────────────────
-- Quem é da consultoria (mesmo se agora estiver dentro de um cliente), o papel que
-- tem na casa e o acesso que tem a este espaço. Admins da casa: acesso implícito.
CREATE OR REPLACE FUNCTION public.consultoria_equipa(p_espaco uuid)
RETURNS TABLE(user_id uuid, nome text, email text, e_admin_da_casa boolean,
              acesso_role public.user_role, acesso_perfil_id uuid)
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path TO 'public', 'pg_temp'
AS $function$
DECLARE v_casa uuid := public.consultoria_exige_admin_em_casa();
BEGIN
  PERFORM public.consultoria_espaco_da_casa(p_espaco, v_casa);
  RETURN QUERY
  SELECT p.user_id, p.nome, p.email,
         (CASE WHEN p.empresa_origem_id IS NULL THEN p.role ELSE p.role_origem END) IN ('admin', 'super_admin'),
         a.role, a.permission_profile_id
  FROM public.profiles p
  LEFT JOIN public.consultoria_acessos a ON a.user_id = p.user_id AND a.empresa_id = p_espaco
  WHERE coalesce(p.empresa_origem_id, p.empresa_id) = v_casa AND p.ativo
  ORDER BY p.nome;
END;
$function$;

REVOKE EXECUTE ON FUNCTION public.consultoria_exige_admin_em_casa(), public.consultoria_espaco_da_casa(uuid, uuid)
  FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.consultoria_criar_espaco(text, text, text),
  public.consultoria_definir_acesso(uuid, uuid, public.user_role, uuid), public.consultoria_remover_acesso(uuid, uuid),
  public.consultoria_arquivar_espaco(uuid), public.consultoria_reativar_espaco(uuid), public.consultoria_carteira(),
  public.consultoria_exportar_espaco(uuid), public.consultoria_contexto(), public.consultoria_equipa(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.consultoria_criar_espaco(text, text, text),
  public.consultoria_definir_acesso(uuid, uuid, public.user_role, uuid), public.consultoria_remover_acesso(uuid, uuid),
  public.consultoria_arquivar_espaco(uuid), public.consultoria_reativar_espaco(uuid), public.consultoria_carteira(),
  public.consultoria_exportar_espaco(uuid), public.consultoria_contexto(), public.consultoria_equipa(uuid) TO authenticated;

DO $$
BEGIN
  IF has_function_privilege('authenticated', 'public.provisionar_canal_denuncia_sistema(uuid)', 'EXECUTE') THEN
    RAISE EXCEPTION 'consultoria: provisionamento interno do canal exposto ao cliente';
  END IF;
  RAISE NOTICE 'consultoria: carteira, equipa, arquivo e exportação';
END $$;
