-- Modo Consultoria (3/7) — espaços usam o plano, os créditos, os assentos e a
-- licença da consultoria.
--
-- Cada função abaixo é a de produção (09/12/2026) com uma só mudança: onde lia o
-- plano/contador da empresa, passa a ler o da "empresa pagadora"
-- (empresa_pagadora(x) = coalesce(consultoria_id, id)). Para empresas que não são
-- espaço, pagadora = a própria empresa — o resultado é exatamente o de hoje.

-- ── Módulos: os do plano de quem paga ──────────────────────────────────────
CREATE OR REPLACE FUNCTION public.modulos_da_empresa()
 RETURNS text[]
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
  SELECT CASE
    WHEN NOT e.plano_restringe_modulos THEN NULL
    WHEN p.modulos_habilitados IS NULL OR jsonb_array_length(p.modulos_habilitados) = 0
      THEN NULL
    ELSE ARRAY(SELECT jsonb_array_elements_text(p.modulos_habilitados))
  END
  FROM public.empresas e
  JOIN public.planos p ON p.id = e.plano_id
  WHERE e.id = public.empresa_pagadora(public.get_user_empresa_id())
  LIMIT 1;
$function$;

-- ── Créditos de IA: franquia e contador de quem paga; o registo guarda o cliente ──

CREATE OR REPLACE FUNCTION public.consume_ai_credit(p_empresa_id uuid, p_user_id uuid, p_funcionalidade text, p_descricao text DEFAULT NULL::text)
 RETURNS boolean
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
DECLARE v_franquia integer; v_consumidos integer;
BEGIN
 -- Edge Functions use a server-side service-role JWT with no end-user sub.
 -- User JWTs must still be constrained to their own company.
 IF auth.role() IS DISTINCT FROM 'service_role' THEN
  PERFORM public.exige_empresa_da_sessao(p_empresa_id);
 END IF;
 SELECT p.creditos_franquia,e.creditos_consumidos INTO v_franquia,v_consumidos
 FROM public.empresas e LEFT JOIN public.planos p ON p.id=e.plano_id
 WHERE e.id=public.empresa_pagadora(p_empresa_id) FOR UPDATE OF e;
 IF v_franquia IS NULL OR v_consumidos IS NULL OR v_consumidos>=v_franquia THEN RETURN false; END IF;
 INSERT INTO public.creditos_consumo(empresa_id,user_id,funcionalidade,descricao)
 VALUES(p_empresa_id,COALESCE(auth.uid(),p_user_id),p_funcionalidade,p_descricao);
 UPDATE public.empresas SET creditos_consumidos=creditos_consumidos+1 WHERE id=public.empresa_pagadora(p_empresa_id);
 RETURN true;
END $function$;

CREATE OR REPLACE FUNCTION public.consume_ai_credit_idempotente(p_empresa_id uuid, p_user_id uuid, p_funcionalidade text, p_idempotency_key text, p_descricao text DEFAULT NULL::text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
DECLARE
  v_franquia integer;
  v_consumidos integer;
  v_existing public.creditos_consumo%ROWTYPE;
  v_user uuid;
BEGIN
  IF auth.role() IS DISTINCT FROM 'service_role' THEN
    PERFORM public.exige_empresa_da_sessao(p_empresa_id);
    v_user := auth.uid();
  ELSE
    v_user := p_user_id;
  END IF;

  IF p_empresa_id IS NULL OR v_user IS NULL
     OR nullif(btrim(p_idempotency_key), '') IS NULL
     OR length(p_idempotency_key) > 200
     OR nullif(btrim(p_funcionalidade), '') IS NULL
     OR length(p_funcionalidade) > 120 THEN
    RETURN jsonb_build_object('charged', false, 'reason', 'INVALID_REQUEST');
  END IF;

  PERFORM pg_advisory_xact_lock(
    hashtextextended(p_empresa_id::text || ':' || p_idempotency_key, 941)
  );

  SELECT * INTO v_existing
  FROM public.creditos_consumo
  WHERE empresa_id = p_empresa_id AND idempotency_key = p_idempotency_key
  LIMIT 1;

  IF FOUND AND v_existing.estornado = false THEN
    RETURN jsonb_build_object('charged', true, 'duplicate', true);
  END IF;

  SELECT p.creditos_franquia, e.creditos_consumidos
    INTO v_franquia, v_consumidos
  FROM public.empresas e
  LEFT JOIN public.planos p ON p.id = e.plano_id
  WHERE e.id = public.empresa_pagadora(p_empresa_id)
  FOR UPDATE OF e;

  IF NOT FOUND OR v_franquia IS NULL OR v_consumidos >= v_franquia THEN
    RETURN jsonb_build_object('charged', false, 'reason', 'CREDITS_EXHAUSTED');
  END IF;

  IF v_existing.id IS NOT NULL THEN
    UPDATE public.creditos_consumo
       SET estornado = false,
           estornado_em = NULL,
           user_id = v_user,
           funcionalidade = p_funcionalidade,
           descricao = p_descricao
     WHERE id = v_existing.id;
  ELSE
    INSERT INTO public.creditos_consumo
      (empresa_id, user_id, funcionalidade, descricao, idempotency_key)
    VALUES
      (p_empresa_id, v_user, p_funcionalidade, p_descricao, p_idempotency_key);
  END IF;

  UPDATE public.empresas
     SET creditos_consumidos = creditos_consumidos + 1
   WHERE id = public.empresa_pagadora(p_empresa_id);

  RETURN jsonb_build_object('charged', true, 'duplicate', false);
END;
$function$;

CREATE OR REPLACE FUNCTION public.estornar_ai_credit(p_empresa_id uuid, p_idempotency_key text)
 RETURNS boolean
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
DECLARE
  v_id uuid;
BEGIN
  IF auth.role() IS DISTINCT FROM 'service_role' THEN
    PERFORM public.exige_empresa_da_sessao(p_empresa_id);
  END IF;
  IF p_empresa_id IS NULL OR nullif(btrim(p_idempotency_key), '') IS NULL
     OR length(p_idempotency_key) > 200 THEN
    RETURN false;
  END IF;

  PERFORM pg_advisory_xact_lock(
    hashtextextended(p_empresa_id::text || ':' || p_idempotency_key, 941)
  );

  SELECT id INTO v_id
  FROM public.creditos_consumo
  WHERE empresa_id = p_empresa_id
    AND idempotency_key = p_idempotency_key
    AND estornado = false
  LIMIT 1;

  IF v_id IS NULL THEN
    RETURN false;
  END IF;

  UPDATE public.creditos_consumo
     SET estornado = true, estornado_em = now()
   WHERE id = v_id;

  UPDATE public.empresas
     SET creditos_consumidos = GREATEST(creditos_consumidos - 1, 0)
   WHERE id = public.empresa_pagadora(p_empresa_id);

  RETURN true;
END;
$function$;

-- ── Assentos: consultores contam só na casa; espaços não têm utilizadores ──
CREATE OR REPLACE FUNCTION public.check_company_user_limit(_empresa_id uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
DECLARE
  v_limite integer;
  v_atual integer;
BEGIN
  IF auth.role() IS DISTINCT FROM 'service_role'
     AND NOT public.is_super_admin()
     AND NOT (public.is_admin() AND _empresa_id = public.get_user_empresa_id()) THEN
    RAISE EXCEPTION 'forbidden' USING ERRCODE = '42501';
  END IF;

  -- Espaço de cliente: não tem utilizadores próprios (a equipa é a da consultoria).
  IF EXISTS (SELECT 1 FROM public.empresas WHERE id = _empresa_id AND consultoria_id IS NOT NULL) THEN
    RETURN jsonb_build_object('limite', 0, 'atual', 0, 'pode_criar', false);
  END IF;

  SELECT p.limite_usuarios INTO v_limite
  FROM public.empresas e
  LEFT JOIN public.planos p ON p.id = e.plano_id
  WHERE e.id = _empresa_id;

  -- Conta pela casa: um consultor dentro de um espaço continua a ocupar o seu assento.
  SELECT count(*) INTO v_atual FROM public.profiles
  WHERE coalesce(empresa_origem_id, empresa_id) = _empresa_id;
  RETURN jsonb_build_object(
    'limite', v_limite,
    'atual', v_atual,
    'pode_criar', v_limite IS NULL OR v_atual < v_limite
  );
END;
$function$;

CREATE OR REPLACE FUNCTION public.provision_user_registration(p_actor_id uuid, p_session_id text, p_user_id uuid, p_email text, p_nome text, p_role user_role, p_empresa_id uuid, p_permission_profile_id uuid, p_new_auth boolean DEFAULT false)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
DECLARE
  v_actor public.profiles%ROWTYPE;
  v_existing public.profiles%ROWTYPE;
  v_previous public.removed_user_registrations%ROWTYPE;
  v_profile_empresa uuid;
  v_limit integer;
  v_count integer;
  v_has_profile boolean;
  v_auth_email text;
  v_banned_until timestamptz;
BEGIN
  IF auth.role() IS DISTINCT FROM 'service_role' THEN
    RAISE EXCEPTION 'FORBIDDEN' USING ERRCODE = '42501';
  END IF;
  SELECT * INTO v_actor FROM public.profiles WHERE user_id = p_actor_id AND ativo = true FOR SHARE;
  IF NOT FOUND OR v_actor.role NOT IN ('admin', 'super_admin') OR NOT EXISTS (
    SELECT 1 FROM public.mfa_sessions WHERE user_id = p_actor_id
      AND auth_session_id = p_session_id AND expires_at > now()
  ) THEN
    RAISE EXCEPTION 'FORBIDDEN' USING ERRCODE = '42501';
  END IF;
  IF p_user_id = p_actor_id OR p_role IS NULL
     OR nullif(btrim(p_nome), '') IS NULL OR length(p_nome) > 160
     OR nullif(btrim(p_email), '') IS NULL OR length(p_email) > 254
     OR (p_role <> 'super_admin' AND p_empresa_id IS NULL) THEN
    RAISE EXCEPTION 'INVALID_REGISTRATION';
  END IF;
  IF v_actor.role <> 'super_admin' AND (
    p_role = 'super_admin' OR p_empresa_id IS DISTINCT FROM v_actor.empresa_id
  ) THEN
    RAISE EXCEPTION 'FORBIDDEN' USING ERRCODE = '42501';
  END IF;
  -- Espaços de cliente não têm utilizadores próprios: quem trabalha lá é a consultoria.
  IF EXISTS (SELECT 1 FROM public.empresas WHERE id = p_empresa_id AND consultoria_id IS NOT NULL) THEN
    RAISE EXCEPTION 'ESPACO_SEM_UTILIZADORES' USING ERRCODE = '42501';
  END IF;

  PERFORM pg_advisory_xact_lock(hashtextextended(lower(btrim(p_email)), 208));
  SELECT email, banned_until INTO v_auth_email, v_banned_until FROM auth.users WHERE id = p_user_id FOR UPDATE;
  IF NOT FOUND OR lower(v_auth_email) IS DISTINCT FROM lower(btrim(p_email)) THEN
    RAISE EXCEPTION 'INVALID_REGISTRATION';
  END IF;
  IF v_banned_until > now() THEN RAISE EXCEPTION 'USER_ACCOUNT_REVIEW_REQUIRED'; END IF;
  SELECT * INTO v_existing FROM public.profiles WHERE user_id = p_user_id FOR UPDATE;
  v_has_profile := FOUND;
  IF EXISTS (SELECT 1 FROM public.profiles WHERE lower(email) = lower(btrim(p_email)) AND user_id <> p_user_id)
     OR (v_has_profile AND v_existing.ativo) THEN
    RAISE EXCEPTION 'DUPLICATE_USER';
  END IF;
  IF v_has_profile THEN
    -- Even a super admin must not silently transfer an existing account.
    IF v_existing.empresa_id IS DISTINCT FROM p_empresa_id
       OR (v_actor.role <> 'super_admin' AND v_existing.role = 'super_admin') THEN
      RAISE EXCEPTION 'USER_ACCOUNT_REVIEW_REQUIRED';
    END IF;
  ELSIF NOT p_new_auth THEN
    SELECT * INTO v_previous FROM public.removed_user_registrations WHERE user_id = p_user_id;
    IF v_actor.role <> 'super_admin' AND (
      NOT FOUND OR v_previous.empresa_id IS DISTINCT FROM p_empresa_id OR v_previous.previous_role = 'super_admin'
    ) THEN
      RAISE EXCEPTION 'USER_ACCOUNT_REVIEW_REQUIRED';
    END IF;
    IF FOUND AND v_previous.empresa_id IS DISTINCT FROM p_empresa_id THEN
      RAISE EXCEPTION 'USER_ACCOUNT_REVIEW_REQUIRED';
    END IF;
  END IF;

  IF p_empresa_id IS NOT NULL THEN
    -- Serialize seat allocation. Restoring an inactive profile uses its existing seat.
    PERFORM pg_advisory_xact_lock(hashtextextended(p_empresa_id::text, 209));
    SELECT pl.limite_usuarios INTO v_limit FROM public.empresas e
      LEFT JOIN public.planos pl ON pl.id = e.plano_id WHERE e.id = p_empresa_id;
    IF NOT FOUND THEN RAISE EXCEPTION 'INVALID_REGISTRATION'; END IF;
    SELECT count(*) INTO v_count FROM public.profiles WHERE coalesce(empresa_origem_id, empresa_id) = p_empresa_id;
    IF NOT v_has_profile AND v_limit > 0 AND v_count >= v_limit THEN
      RAISE EXCEPTION 'USER_LIMIT_REACHED';
    END IF;
  END IF;
  IF p_permission_profile_id IS NOT NULL THEN
    SELECT empresa_id INTO v_profile_empresa FROM public.permission_profiles WHERE id = p_permission_profile_id;
    IF NOT FOUND OR (v_profile_empresa IS NOT NULL AND v_profile_empresa IS DISTINCT FROM p_empresa_id) THEN
      RAISE EXCEPTION 'INVALID_PERMISSION_PROFILE';
    END IF;
  END IF;

  IF v_has_profile THEN
    UPDATE public.profiles SET nome = btrim(p_nome), email = lower(btrim(p_email)), role = p_role,
      ativo = true, permission_profile_id = p_permission_profile_id, invitation_link = NULL
    WHERE user_id = p_user_id;
  ELSE
    INSERT INTO public.profiles(user_id, nome, email, role, empresa_id, ativo, permission_profile_id)
    VALUES (p_user_id, btrim(p_nome), lower(btrim(p_email)), p_role, p_empresa_id, true, p_permission_profile_id);
  END IF;
  DELETE FROM public.user_roles WHERE user_id = p_user_id;
  INSERT INTO public.user_roles(user_id, role)
    VALUES (p_user_id, (CASE WHEN p_role = 'readonly' THEN 'user' ELSE p_role::text END)::public.app_role);
  DELETE FROM public.user_module_permissions WHERE user_id = p_user_id;
  IF p_permission_profile_id IS NULL THEN
    PERFORM public.apply_default_permissions_for_user(p_user_id);
  ELSE
    PERFORM public.apply_permission_profile(p_user_id, p_permission_profile_id);
  END IF;
  -- Old application MFA sessions cannot authorize a restored account.
  -- Passwords, Auth factors and sessions are not reset or returned to the admin.
  DELETE FROM public.mfa_sessions WHERE user_id = p_user_id;
  DELETE FROM public.mfa_codes WHERE user_id = p_user_id;
  DELETE FROM public.temporary_passwords WHERE user_id = p_user_id;
  DELETE FROM public.removed_user_registrations WHERE user_id = p_user_id;
  RETURN jsonb_build_object('user_id', p_user_id, 'restored', NOT p_new_auth);
END;
$function$;

-- ── Licença: o trial expira na consultoria; os espaços seguem-na ─────────────
CREATE OR REPLACE FUNCTION public.check_trial_expiration()
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
BEGIN
  UPDATE empresas
  SET ativo = false
  WHERE status_licenca = 'trial'
    AND data_inicio_trial IS NOT NULL
    AND data_inicio_trial + INTERVAL '14 days' < NOW()
    AND ativo = true
    -- Espaços não expiram por si: herdam o estado da consultoria (trigger abaixo).
    AND consultoria_id IS NULL;
END;
$function$;

-- Mudou o plano ou a licença da consultoria: os espaços ativos acompanham, e se ela
-- ficar inativa ninguém continua dentro de um espaço dela.
CREATE OR REPLACE FUNCTION public.consultoria_propaga_licenca()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public', 'pg_temp'
AS $function$
DECLARE v_user uuid;
BEGIN
  IF NEW.consultoria_id IS NOT NULL
     OR NOT EXISTS (SELECT 1 FROM public.empresas WHERE consultoria_id = NEW.id) THEN
    RETURN NEW;
  END IF;

  IF NEW.plano_id               IS DISTINCT FROM OLD.plano_id
  OR NEW.ativo                  IS DISTINCT FROM OLD.ativo
  OR NEW.status_licenca         IS DISTINCT FROM OLD.status_licenca
  OR NEW.data_inicio_trial      IS DISTINCT FROM OLD.data_inicio_trial
  OR NEW.data_inicio_assinatura IS DISTINCT FROM OLD.data_inicio_assinatura
  OR NEW.data_fim_assinatura    IS DISTINCT FROM OLD.data_fim_assinatura THEN
    UPDATE public.empresas
       SET plano_id = NEW.plano_id, ativo = NEW.ativo, status_licenca = NEW.status_licenca,
           data_inicio_trial = NEW.data_inicio_trial, data_inicio_assinatura = NEW.data_inicio_assinatura,
           data_fim_assinatura = NEW.data_fim_assinatura
     WHERE consultoria_id = NEW.id AND espaco_arquivado_em IS NULL;
  END IF;

  IF NOT NEW.ativo AND OLD.ativo THEN
    FOR v_user IN
      SELECT p.user_id FROM public.profiles p
      JOIN public.empresas e ON e.id = p.empresa_id
      WHERE e.consultoria_id = NEW.id
    LOOP
      PERFORM public.devolver_a_casa(v_user);
    END LOOP;
  END IF;

  RETURN NEW;
END;
$function$;

REVOKE EXECUTE ON FUNCTION public.consultoria_propaga_licenca() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS trg_consultoria_propaga_licenca ON public.empresas;
CREATE TRIGGER trg_consultoria_propaga_licenca
  AFTER UPDATE ON public.empresas
  FOR EACH ROW EXECUTE FUNCTION public.consultoria_propaga_licenca();

DO $$
BEGIN
  IF position('empresa_pagadora' IN (SELECT prosrc FROM pg_proc WHERE oid = 'public.consume_ai_credit_idempotente(uuid,uuid,text,text,text)'::regprocedure)) = 0
  OR position('empresa_pagadora' IN (SELECT prosrc FROM pg_proc WHERE oid = 'public.modulos_da_empresa()'::regprocedure)) = 0 THEN
    RAISE EXCEPTION 'consultoria: créditos/módulos não leem a empresa pagadora';
  END IF;
  RAISE NOTICE 'consultoria: espaços usam plano, créditos, assentos e licença da consultoria';
END $$;
