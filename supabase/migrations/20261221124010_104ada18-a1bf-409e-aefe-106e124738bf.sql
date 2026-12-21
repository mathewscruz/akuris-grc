-- =====================================================================
-- Canal de denúncias: papéis e etapas decidem quem vê e quem trata.
-- =====================================================================

-- 1. O papel de uma pessoa num caso -----------------------------------
CREATE OR REPLACE FUNCTION public.papel_no_caso_de(p_denuncia_id uuid, p_user_id uuid)
RETURNS text
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public', 'pg_temp'
AS $$
  SELECT CASE
    WHEN p_user_id IS NULL THEN NULL
    WHEN NOT EXISTS (
      SELECT 1 FROM public.profiles p WHERE p.user_id = p_user_id AND p.ativo = true
    ) THEN NULL
    -- O impedimento ganha sempre: é o conflito de interesse.
    WHEN EXISTS (
      SELECT 1 FROM public.denuncias_impedimentos i
      WHERE i.denuncia_id = d.id AND i.user_id = p_user_id
    ) THEN NULL
    WHEN EXISTS (
      SELECT 1 FROM public.denuncias_comite c
      JOIN public.profiles p ON p.user_id = c.user_id AND p.empresa_id = c.empresa_id AND p.ativo = true
      WHERE c.empresa_id = d.empresa_id AND c.user_id = p_user_id AND c.papel = 'gestor'
    ) THEN 'gestor'
    WHEN EXISTS (
      SELECT 1 FROM public.denuncias_consultoria k
      WHERE k.empresa_id = d.empresa_id AND k.user_id = p_user_id AND k.papel = 'gestor'
    ) THEN 'consultor'
    -- O investigador só entra nos casos que lhe foram atribuídos.
    WHEN d.responsavel_id = p_user_id AND EXISTS (
      SELECT 1 FROM public.denuncias_comite c
      JOIN public.profiles p ON p.user_id = c.user_id AND p.empresa_id = c.empresa_id AND p.ativo = true
      WHERE c.empresa_id = d.empresa_id AND c.user_id = p_user_id AND c.papel = 'investigador'
    ) THEN 'investigador'
    WHEN EXISTS (
      SELECT 1 FROM public.denuncias_consultoria k
      WHERE k.empresa_id = d.empresa_id AND k.user_id = p_user_id AND k.papel = 'leitor'
    ) THEN 'leitor'
    ELSE NULL
  END
  FROM public.denuncias d
  WHERE d.id = p_denuncia_id;
$$;

CREATE OR REPLACE FUNCTION public.papel_no_caso(p_denuncia_id uuid)
RETURNS text
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public', 'pg_temp'
AS $$
  SELECT public.papel_no_caso_de(p_denuncia_id, auth.uid());
$$;

CREATE OR REPLACE FUNCTION public.pode_ver_denuncia(p_denuncia_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public', 'pg_temp'
AS $$
  SELECT public.papel_no_caso_de(p_denuncia_id, auth.uid()) IS NOT NULL;
$$;

CREATE OR REPLACE FUNCTION public.pode_tratar_denuncia(p_denuncia_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public', 'pg_temp'
AS $$
  SELECT COALESCE((
    SELECT CASE public.papel_no_caso_de(d.id, auth.uid())
      WHEN 'gestor' THEN true
      WHEN 'consultor' THEN true
      -- Caso encerrado é só de leitura para o investigador.
      WHEN 'investigador' THEN d.status NOT IN ('resolvida', 'arquivada')
      ELSE false
    END
    FROM public.denuncias d WHERE d.id = p_denuncia_id
  ), false);
$$;

CREATE OR REPLACE FUNCTION public.pode_decidir_denuncia(p_denuncia_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public', 'pg_temp'
AS $$
  SELECT COALESCE(public.papel_no_caso_de(p_denuncia_id, auth.uid()) IN ('gestor', 'consultor'), false);
$$;

CREATE OR REPLACE FUNCTION public.e_gestor_do_caso(p_denuncia_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public', 'pg_temp'
AS $$
  SELECT COALESCE(public.papel_no_caso_de(p_denuncia_id, auth.uid()) = 'gestor', false);
$$;

-- O que as telas perguntam ao servidor antes de mostrar um botão.
CREATE OR REPLACE FUNCTION public.capacidades_no_caso(p_denuncia_id uuid)
RETURNS jsonb
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public', 'pg_temp'
AS $$
  SELECT jsonb_build_object(
    'papel', x.papel,
    'ver', x.papel IS NOT NULL,
    'tratar', public.pode_tratar_denuncia(p_denuncia_id),
    'decidir', COALESCE(x.papel IN ('gestor', 'consultor'), false),
    'identidade', COALESCE(x.papel = 'gestor', false),
    'conservacao', COALESCE(x.papel = 'gestor', false),
    'levantar_impedimento', COALESCE(x.papel = 'gestor', false)
  )
  FROM (SELECT public.papel_no_caso_de(p_denuncia_id, auth.uid()) AS papel) x;
$$;

-- A identidade de quem denunciou: só para gestores do comité.
CREATE OR REPLACE FUNCTION public.identidade_do_denunciante(p_denuncia_id uuid)
RETURNS jsonb
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public', 'pg_temp'
AS $$
  SELECT jsonb_build_object(
    'nome', d.nome_denunciante,
    'email', d.email_denunciante,
    'telefone', d.denunciante_telefone,
    'ip', host(d.ip_origem),
    'user_agent', d.user_agent
  )
  FROM public.denuncias d
  WHERE d.id = p_denuncia_id
    AND public.papel_no_caso_de(d.id, auth.uid()) = 'gestor';
$$;

-- Quem pode ser responsável e os nomes de quem trata o canal de uma empresa.
CREATE OR REPLACE FUNCTION public.membros_do_canal(p_empresa_id uuid)
RETURNS TABLE(user_id uuid, nome text, papel text, origem text)
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public', 'pg_temp'
AS $$
  SELECT m.user_id, p.nome, m.papel, m.origem
  FROM (
    SELECT c.user_id, c.papel, 'comite'::text AS origem
      FROM public.denuncias_comite c WHERE c.empresa_id = p_empresa_id
    UNION ALL
    SELECT k.user_id, k.papel, 'consultoria'::text
      FROM public.denuncias_consultoria k WHERE k.empresa_id = p_empresa_id
  ) m
  JOIN public.profiles p ON p.user_id = m.user_id AND p.ativo = true
  WHERE (
      (p_empresa_id = public.get_user_empresa_id()
        AND (public.is_admin_or_super_admin() OR EXISTS (
          SELECT 1 FROM public.denuncias_comite c
          WHERE c.empresa_id = p_empresa_id AND c.user_id = auth.uid())))
      OR EXISTS (
        SELECT 1 FROM public.denuncias_consultoria k
        WHERE k.empresa_id = p_empresa_id AND k.user_id = auth.uid())
  );
$$;

-- Quem é avisado sobre um caso: gestores e o responsável, nunca um impedido.
CREATE OR REPLACE FUNCTION public.destinatarios_do_caso(p_denuncia_id uuid)
RETURNS SETOF uuid
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public', 'pg_temp'
AS $$
  SELECT DISTINCT x.u
  FROM (
    SELECT c.user_id AS u
      FROM public.denuncias_comite c
      JOIN public.denuncias d ON d.empresa_id = c.empresa_id
     WHERE d.id = p_denuncia_id AND c.papel = 'gestor'
    UNION
    SELECT d.responsavel_id
      FROM public.denuncias d
     WHERE d.id = p_denuncia_id AND d.responsavel_id IS NOT NULL
  ) x
  WHERE public.papel_no_caso_de(p_denuncia_id, x.u) IS NOT NULL;
$$;

-- Anexos: a pasta é <empresa do caso>/<caso>/<ficheiro>.
CREATE OR REPLACE FUNCTION public.anexo_do_canal_permitido(p_nome text, p_escrita boolean)
RETURNS boolean
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path TO 'public', 'pg_temp'
AS $$
DECLARE
  v_partes text[] := string_to_array(p_nome, '/');
  v_id uuid;
  v_empresa uuid;
BEGIN
  IF COALESCE(array_length(v_partes, 1), 0) < 3 THEN
    RETURN false;
  END IF;
  BEGIN
    v_id := v_partes[2]::uuid;
  EXCEPTION WHEN others THEN
    RETURN false;
  END;
  SELECT d.empresa_id INTO v_empresa FROM public.denuncias d WHERE d.id = v_id;
  IF v_empresa IS NULL OR v_empresa::text <> v_partes[1] THEN
    RETURN false;
  END IF;
  IF p_escrita THEN
    RETURN public.pode_tratar_denuncia(v_id);
  END IF;
  RETURN public.pode_ver_denuncia(v_id);
END;
$$;

REVOKE EXECUTE ON FUNCTION public.papel_no_caso_de(uuid, uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.papel_no_caso_de(uuid, uuid) TO service_role;
REVOKE EXECUTE ON FUNCTION public.destinatarios_do_caso(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.destinatarios_do_caso(uuid) TO service_role;

REVOKE EXECUTE ON FUNCTION public.papel_no_caso(uuid) FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.pode_ver_denuncia(uuid) FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.pode_tratar_denuncia(uuid) FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.pode_decidir_denuncia(uuid) FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.e_gestor_do_caso(uuid) FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.capacidades_no_caso(uuid) FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.identidade_do_denunciante(uuid) FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.membros_do_canal(uuid) FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.anexo_do_canal_permitido(text, boolean) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.papel_no_caso(uuid) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.pode_ver_denuncia(uuid) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.pode_tratar_denuncia(uuid) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.pode_decidir_denuncia(uuid) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.e_gestor_do_caso(uuid) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.capacidades_no_caso(uuid) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.identidade_do_denunciante(uuid) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.membros_do_canal(uuid) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.anexo_do_canal_permitido(text, boolean) TO authenticated, service_role;

-- 2. Políticas: ver é uma coisa, tratar é outra ------------------------
DROP POLICY IF EXISTS "Comite ou responsavel altera denuncias" ON public.denuncias;
CREATE POLICY "Quem trata altera denuncias" ON public.denuncias
  FOR UPDATE TO authenticated
  USING (public.pode_tratar_denuncia(id))
  WITH CHECK (public.pode_tratar_denuncia(id));

DROP POLICY IF EXISTS "Comite remove anexos" ON public.denuncias_anexos;
DROP POLICY IF EXISTS "Comite anexa a denuncia" ON public.denuncias_anexos;
CREATE POLICY "Quem trata remove anexos" ON public.denuncias_anexos
  FOR DELETE TO authenticated USING (public.pode_tratar_denuncia(denuncia_id));
CREATE POLICY "Quem trata anexa a denuncia" ON public.denuncias_anexos
  FOR INSERT TO authenticated WITH CHECK (public.pode_tratar_denuncia(denuncia_id));

DROP POLICY IF EXISTS "Comite escreve mensagens" ON public.denuncias_mensagens;
DROP POLICY IF EXISTS "Comite marca lida" ON public.denuncias_mensagens;
CREATE POLICY "Quem trata escreve mensagens" ON public.denuncias_mensagens
  FOR INSERT TO authenticated
  WITH CHECK (public.pode_tratar_denuncia(denuncia_id) AND autor_tipo = 'comite');
CREATE POLICY "Quem trata marca lida" ON public.denuncias_mensagens
  FOR UPDATE TO authenticated
  USING (public.pode_tratar_denuncia(denuncia_id))
  WITH CHECK (public.pode_tratar_denuncia(denuncia_id));

DROP POLICY IF EXISTS "Comite regista movimentacoes" ON public.denuncias_movimentacoes;
CREATE POLICY "Quem trata regista movimentacoes" ON public.denuncias_movimentacoes
  FOR INSERT TO authenticated
  WITH CHECK (
    public.pode_tratar_denuncia(denuncia_id)
    -- Declarar-se impedido deixa rasto, mesmo para quem só lê.
    OR (public.pode_ver_denuncia(denuncia_id) AND acao = 'impedimento_declarado')
  );

DROP POLICY IF EXISTS "Comite marca reunioes" ON public.denuncias_reunioes;
DROP POLICY IF EXISTS "Comite atualiza reunioes" ON public.denuncias_reunioes;
CREATE POLICY "Quem trata marca reunioes" ON public.denuncias_reunioes
  FOR INSERT TO authenticated WITH CHECK (public.pode_tratar_denuncia(denuncia_id));
CREATE POLICY "Quem trata atualiza reunioes" ON public.denuncias_reunioes
  FOR UPDATE TO authenticated
  USING (public.pode_tratar_denuncia(denuncia_id))
  WITH CHECK (public.pode_tratar_denuncia(denuncia_id));

-- Impedimentos: cada um declara o seu; só um gestor levanta o de outro.
DROP POLICY IF EXISTS "Comite gere impedimentos" ON public.denuncias_impedimentos;
CREATE POLICY "Quem ve o caso ve os impedimentos" ON public.denuncias_impedimentos
  FOR SELECT TO authenticated USING (public.pode_ver_denuncia(denuncia_id));
CREATE POLICY "Cada um declara o seu impedimento" ON public.denuncias_impedimentos
  FOR INSERT TO authenticated
  WITH CHECK (
    public.pode_ver_denuncia(denuncia_id)
    AND (user_id = auth.uid() OR public.e_gestor_do_caso(denuncia_id))
  );
CREATE POLICY "Gestor levanta impedimento de outro" ON public.denuncias_impedimentos
  FOR DELETE TO authenticated
  USING (public.e_gestor_do_caso(denuncia_id) AND user_id <> auth.uid());

-- Categorias: a empresa lê, só administradores alteram.
DROP POLICY IF EXISTS "Users can manage categories from their empresa" ON public.denuncias_categorias;
CREATE POLICY "Empresa e consultoria leem categorias" ON public.denuncias_categorias
  FOR SELECT TO authenticated
  USING (
    empresa_id = public.get_user_empresa_id()
    OR EXISTS (
      SELECT 1 FROM public.denuncias_consultoria k
      WHERE k.empresa_id = denuncias_categorias.empresa_id AND k.user_id = auth.uid()
    )
  );
CREATE POLICY "Admin cria categorias" ON public.denuncias_categorias
  FOR INSERT TO authenticated
  WITH CHECK (empresa_id = public.get_user_empresa_id() AND public.is_admin_or_super_admin());
CREATE POLICY "Admin altera categorias" ON public.denuncias_categorias
  FOR UPDATE TO authenticated
  USING (empresa_id = public.get_user_empresa_id() AND public.is_admin_or_super_admin())
  WITH CHECK (empresa_id = public.get_user_empresa_id() AND public.is_admin_or_super_admin());
CREATE POLICY "Admin remove categorias" ON public.denuncias_categorias
  FOR DELETE TO authenticated
  USING (empresa_id = public.get_user_empresa_id() AND public.is_admin_or_super_admin());

-- 3. Etapas: o que cada papel pode mudar num caso ----------------------
CREATE OR REPLACE FUNCTION public.tg_denuncia_guarda_papeis()
RETURNS trigger
LANGUAGE plpgsql
SET search_path TO 'public', 'pg_temp'
AS $$
DECLARE
  v_papel text;
  v_ligacoes text[] := ARRAY['risco_id', 'plano_acao_id', 'incidente_id', 'updated_at', 'data_conclusao'];
  v_encerrados text[] := ARRAY['resolvida', 'arquivada'];
  v_identidade boolean;
  v_conservacao boolean;
  v_responsavel boolean;
  v_decisao boolean;
BEGIN
  -- Rotinas do sistema e o portal público não têm utilizador: passam.
  IF auth.uid() IS NULL THEN
    RETURN NEW;
  END IF;

  -- Só ligações a outros módulos mudaram (ex.: um risco ligado foi apagado).
  IF (to_jsonb(NEW) - v_ligacoes) = (to_jsonb(OLD) - v_ligacoes) THEN
    RETURN NEW;
  END IF;

  IF NEW.empresa_id IS DISTINCT FROM OLD.empresa_id
     OR NEW.protocolo IS DISTINCT FROM OLD.protocolo
     OR NEW.token_acompanhamento_hash IS DISTINCT FROM OLD.token_acompanhamento_hash THEN
    RAISE EXCEPTION 'Empresa, protocolo e código de acompanhamento não podem ser alterados'
      USING ERRCODE = '42501';
  END IF;

  v_papel := public.papel_no_caso(OLD.id);
  IF v_papel IS NULL OR v_papel = 'leitor' THEN
    RAISE EXCEPTION 'Sem permissão para alterar este relato' USING ERRCODE = '42501';
  END IF;

  v_identidade := NEW.nome_denunciante IS DISTINCT FROM OLD.nome_denunciante
    OR NEW.email_denunciante IS DISTINCT FROM OLD.email_denunciante
    OR NEW.denunciante_telefone IS DISTINCT FROM OLD.denunciante_telefone
    OR NEW.nivel_identificacao IS DISTINCT FROM OLD.nivel_identificacao
    OR NEW.anonima IS DISTINCT FROM OLD.anonima;
  v_conservacao := NEW.conservacao_suspensa IS DISTINCT FROM OLD.conservacao_suspensa
    OR NEW.conservacao_motivo IS DISTINCT FROM OLD.conservacao_motivo;
  v_responsavel := NEW.responsavel_id IS DISTINCT FROM OLD.responsavel_id;
  v_decisao := v_responsavel
    OR OLD.status = ANY (v_encerrados)
    OR NEW.status = ANY (v_encerrados);

  IF (v_identidade OR v_conservacao) AND v_papel <> 'gestor' THEN
    RAISE EXCEPTION 'Apenas um gestor do comité pode alterar a identificação ou a conservação do relato'
      USING ERRCODE = '42501';
  END IF;

  IF v_decisao AND v_papel NOT IN ('gestor', 'consultor') THEN
    RAISE EXCEPTION 'Apenas um gestor pode atribuir o responsável, concluir, arquivar ou reabrir o relato'
      USING ERRCODE = '42501';
  END IF;

  IF v_responsavel AND NEW.responsavel_id IS NOT NULL THEN
    IF EXISTS (
      SELECT 1 FROM public.denuncias_impedimentos i
      WHERE i.denuncia_id = NEW.id AND i.user_id = NEW.responsavel_id
    ) OR NOT (
      EXISTS (
        SELECT 1 FROM public.denuncias_comite c
        WHERE c.empresa_id = NEW.empresa_id AND c.user_id = NEW.responsavel_id)
      OR EXISTS (
        SELECT 1 FROM public.denuncias_consultoria k
        WHERE k.empresa_id = NEW.empresa_id AND k.user_id = NEW.responsavel_id AND k.papel = 'gestor')
    ) THEN
      RAISE EXCEPTION 'O responsável tem de pertencer ao comité e não pode estar impedido neste relato'
        USING ERRCODE = '23514';
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_denuncia_guarda_papeis ON public.denuncias;
CREATE TRIGGER trg_denuncia_guarda_papeis
  BEFORE UPDATE ON public.denuncias
  FOR EACH ROW EXECUTE FUNCTION public.tg_denuncia_guarda_papeis();

-- O comité não pode ficar sem gestor por acção de um utilizador.
CREATE OR REPLACE FUNCTION public.tg_comite_mantem_gestor()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public', 'pg_temp'
AS $$
BEGIN
  IF auth.uid() IS NULL OR OLD.papel <> 'gestor' THEN
    RETURN NULL;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM public.empresas e WHERE e.id = OLD.empresa_id) THEN
    RETURN NULL;
  END IF;
  IF NOT EXISTS (
    SELECT 1 FROM public.denuncias_comite c
    WHERE c.empresa_id = OLD.empresa_id AND c.papel = 'gestor'
  ) THEN
    RAISE EXCEPTION 'O comité precisa de pelo menos um gestor' USING ERRCODE = '23514';
  END IF;
  RETURN NULL;
END;
$$;

DROP TRIGGER IF EXISTS trg_comite_mantem_gestor ON public.denuncias_comite;
CREATE TRIGGER trg_comite_mantem_gestor
  AFTER DELETE OR UPDATE OF papel ON public.denuncias_comite
  FOR EACH ROW EXECUTE FUNCTION public.tg_comite_mantem_gestor();

-- 4. Ficheiros ----------------------------------------------------------
DROP POLICY IF EXISTS "Authorized users can delete denuncia attachments" ON storage.objects;
DROP POLICY IF EXISTS "Authorized users can update denuncia attachments" ON storage.objects;
DROP POLICY IF EXISTS "Authorized users can upload denuncia attachments" ON storage.objects;
DROP POLICY IF EXISTS "Authorized users can view denuncia attachments" ON storage.objects;
DROP POLICY IF EXISTS denuncias_anexos_select ON storage.objects;
DROP POLICY IF EXISTS denuncias_anexos_insert ON storage.objects;
DROP POLICY IF EXISTS denuncias_anexos_delete ON storage.objects;

CREATE POLICY denuncias_anexos_select ON storage.objects
  FOR SELECT TO authenticated
  USING (bucket_id = 'denuncias-anexos' AND public.anexo_do_canal_permitido(name, false));
CREATE POLICY denuncias_anexos_insert ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'denuncias-anexos' AND public.anexo_do_canal_permitido(name, true));
CREATE POLICY denuncias_anexos_delete ON storage.objects
  FOR DELETE TO authenticated
  USING (bucket_id = 'denuncias-anexos' AND public.anexo_do_canal_permitido(name, true));

-- 5. Avisos: gestores e responsável ------------------------------------
CREATE OR REPLACE FUNCTION public.avisar_o_comite(p_denuncia_id uuid, p_titulo text, p_mensagem text, p_tipo text, p_marco text)
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public', 'pg_temp'
AS $function$
DECLARE
  v_d record;
  m record;
  v_contados integer := 0;
BEGIN
  SELECT id, empresa_id, protocolo, responsavel_id
    INTO v_d
    FROM public.denuncias
   WHERE id = p_denuncia_id;
  IF NOT FOUND THEN
    RETURN 0;
  END IF;

  -- Gestores e responsável: o mesmo conjunto que pode abrir o caso.
  FOR m IN
    SELECT x AS user_id FROM public.destinatarios_do_caso(p_denuncia_id) AS x
  LOOP
    /*
       Sem dedupe por marco, ao contrário do vigia dos prazos: cada aviso é um
       FACTO novo. Engolir o segundo seria engolir uma mensagem.
    */
    PERFORM public.notificar_do_sistema(
      m.user_id, p_titulo, p_mensagem, p_tipo, '/denuncia',
      jsonb_build_object('denuncia_id', v_d.id, 'marco', p_marco, 'protocolo', v_d.protocolo)
    );
    v_contados := v_contados + 1;
  END LOOP;

  RETURN v_contados;
END;
$function$;

CREATE OR REPLACE FUNCTION public.vigiar_prazos_denuncias()
 RETURNS integer
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
DECLARE
  v_criadas integer := 0;
  r record;
  m record;
  v_titulo text;
  v_mensagem text;
  v_tipo text;
BEGIN
  /*
     Uma linha por (denúncia × marco a disparar hoje).

     Só denúncias ABERTAS: uma resolvida ou arquivada já não tem prazo a
     cumprir, e avisar sobre ela seria ruído sobre trabalho feito.
  */
  FOR r IN
    SELECT d.id, d.empresa_id, d.protocolo, d.titulo AS assunto,
           d.prazo_acusacao, d.prazo_retorno, d.data_acusacao_recebimento,
           marco.chave, marco.vencido
      FROM public.denuncias d
      CROSS JOIN LATERAL (
        VALUES
          -- Acusação: só enquanto não estiver acusada.
          ('acusacao_perto',  false, d.data_acusacao_recebimento IS NULL
                                     AND d.prazo_acusacao IS NOT NULL
                                     AND d.prazo_acusacao BETWEEN CURRENT_DATE AND CURRENT_DATE + 2),
          ('acusacao_vencida', true, d.data_acusacao_recebimento IS NULL
                                     AND d.prazo_acusacao IS NOT NULL
                                     AND d.prazo_acusacao < CURRENT_DATE),
          ('retorno_perto',   false, d.prazo_retorno IS NOT NULL
                                     AND d.prazo_retorno BETWEEN CURRENT_DATE AND CURRENT_DATE + 15),
          ('retorno_vencido',  true, d.prazo_retorno IS NOT NULL
                                     AND d.prazo_retorno < CURRENT_DATE)
      ) AS marco(chave, vencido, aplica)
     WHERE d.status IN ('nova', 'em_analise', 'em_investigacao')
       AND marco.aplica
  LOOP
    v_tipo := CASE WHEN r.vencido THEN 'error' ELSE 'warning' END;

    v_titulo := CASE r.chave
      WHEN 'acusacao_perto'   THEN 'Acusar recebimento em ' || (r.prazo_acusacao - CURRENT_DATE) || ' dia(s)'
      WHEN 'acusacao_vencida' THEN 'Prazo de acusação VENCIDO'
      WHEN 'retorno_perto'    THEN 'Retorno ao denunciante em ' || (r.prazo_retorno - CURRENT_DATE) || ' dia(s)'
      ELSE 'Prazo de retorno VENCIDO'
    END;

    v_mensagem := 'Denúncia ' || r.protocolo || ': ' || left(r.assunto, 80)
      || CASE r.chave
           WHEN 'acusacao_perto'   THEN '. A Diretiva (UE) 2019/1937 exige acusar o recebimento em 7 dias.'
           WHEN 'acusacao_vencida' THEN '. O recebimento devia ter sido acusado até ' || r.prazo_acusacao || '.'
           WHEN 'retorno_perto'    THEN '. O retorno ao denunciante vence a ' || r.prazo_retorno || '.'
           ELSE '. O retorno ao denunciante devia ter sido dado até ' || r.prazo_retorno || '.'
         END;

    /*
       Avisa os gestores e, se houver, quem ficou responsável. É o mesmo
       conjunto que a RLS deixa abrir a denúncia -- avisar quem não a pode ler
       seria mandar alguém a uma porta fechada.
    */
    FOR m IN
      SELECT x AS user_id FROM public.destinatarios_do_caso(r.id) AS x
    LOOP
      -- Uma vez por marco e por pessoa. A marca vive no metadata.
      IF EXISTS (
        SELECT 1 FROM public.notifications n
         WHERE n.user_id = m.user_id
           AND n.metadata->>'denuncia_id' = r.id::text
           AND n.metadata->>'marco' = r.chave
      ) THEN
        CONTINUE;
      END IF;

      PERFORM public.notificar_do_sistema(
        m.user_id, v_titulo, v_mensagem, v_tipo, '/denuncia',
        jsonb_build_object('denuncia_id', r.id, 'marco', r.chave, 'protocolo', r.protocolo)
      );
      v_criadas := v_criadas + 1;
    END LOOP;
  END LOOP;

  RETURN v_criadas;
END;
$function$;