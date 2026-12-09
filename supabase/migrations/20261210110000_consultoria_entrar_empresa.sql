-- Modo Consultoria (2/7) — entrar e sair de um espaço de cliente.
--
-- O consultor "entra no cliente": o seu perfil passa a ter a empresa, o papel e
-- o perfil de permissão do espaço. Como TODA a RLS (via get_user_empresa_id())
-- e todas as edge functions leem a empresa do perfil, o produto inteiro passa a
-- tratá-lo como utilizador daquele cliente, sem tocar em nenhuma política
-- existente. Ao voltar, tudo o que era da casa é reposto.
--
-- Esta RPC é o ÚNICO caminho para um perfil mudar de empresa sem ser pela equipa
-- Akuris: os triggers de perfil só a deixam passar quando ela própria o sinaliza
-- (`app.troca_de_empresa`, uma GUC local à transação que o cliente não consegue
-- definir pela API).

-- ── Onde o consultor "mora" e o que tinha lá ───────────────────────────────
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS empresa_origem_id uuid REFERENCES public.empresas(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS role_origem public.user_role,
  ADD COLUMN IF NOT EXISTS permission_profile_origem_id uuid,
  ADD COLUMN IF NOT EXISTS acessos_origem jsonb;

COMMENT ON COLUMN public.profiles.empresa_origem_id IS
  'Preenchido enquanto um consultor está dentro de um espaço de cliente: a sua empresa (consultoria).';
COMMENT ON COLUMN public.profiles.acessos_origem IS
  'Cópia das permissões de módulo e de user_roles de casa, reposta ao voltar.';

-- A empresa "casa" de uma pessoa: a consultoria, se estiver dentro de um espaço.
CREATE OR REPLACE FUNCTION public.empresa_casa(p_user uuid)
RETURNS uuid
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public', 'pg_temp'
AS $function$
  SELECT coalesce(p.empresa_origem_id, p.empresa_id) FROM public.profiles p WHERE p.user_id = p_user;
$function$;

-- O papel que a pessoa tem em casa.
CREATE OR REPLACE FUNCTION public.papel_em_casa(p_user uuid)
RETURNS public.user_role
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public', 'pg_temp'
AS $function$
  SELECT CASE WHEN p.empresa_origem_id IS NULL THEN p.role ELSE p.role_origem END
  FROM public.profiles p WHERE p.user_id = p_user;
$function$;

-- Pode esta pessoa estar nesta empresa?
CREATE OR REPLACE FUNCTION public.pode_entrar_empresa(p_user uuid, p_empresa uuid)
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public', 'pg_temp'
AS $function$
  SELECT p_empresa IS NOT NULL AND (
    p_empresa = public.empresa_casa(p_user)
    OR EXISTS (
      SELECT 1
      FROM public.empresas e
      JOIN public.empresas c ON c.id = e.consultoria_id
      WHERE e.id = p_empresa
        AND e.consultoria_id = public.empresa_casa(p_user)
        AND e.espaco_arquivado_em IS NULL
        AND c.ativo
        AND (
          public.papel_em_casa(p_user) IN ('admin', 'super_admin')
          OR EXISTS (SELECT 1 FROM public.consultoria_acessos a
                     WHERE a.user_id = p_user AND a.empresa_id = e.id)
        )
    )
  );
$function$;

-- Troca efetiva (interna). Não valida quem pede: quem chama já validou.
CREATE OR REPLACE FUNCTION public.consultoria_aplicar_empresa(p_user uuid, p_empresa uuid, p_acao text)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public', 'pg_temp'
AS $function$
DECLARE
  v_prof public.profiles%ROWTYPE;
  v_casa uuid;
  v_role public.user_role;
  v_pp uuid;
  v_snapshot jsonb;
  v_nome text;
BEGIN
  SELECT * INTO v_prof FROM public.profiles WHERE user_id = p_user FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Utilizador inexistente' USING ERRCODE = '42501'; END IF;

  v_casa := coalesce(v_prof.empresa_origem_id, v_prof.empresa_id);
  SELECT nome INTO v_nome FROM public.empresas WHERE id = p_empresa;

  IF p_empresa = v_prof.empresa_id THEN
    RETURN jsonb_build_object('empresa_id', p_empresa, 'nome', v_nome, 'e_espaco', p_empresa <> v_casa);
  END IF;

  PERFORM set_config('app.troca_de_empresa', 'on', true);

  IF p_empresa = v_casa THEN
    -- ── Voltar para casa ──
    v_snapshot := v_prof.acessos_origem;
    UPDATE public.profiles
       SET empresa_id = v_casa,
           role = coalesce(v_prof.role_origem, v_prof.role),
           permission_profile_id = v_prof.permission_profile_origem_id,
           empresa_origem_id = NULL, role_origem = NULL,
           permission_profile_origem_id = NULL, acessos_origem = NULL
     WHERE user_id = p_user;

    IF v_snapshot IS NOT NULL THEN
      DELETE FROM public.user_module_permissions WHERE user_id = p_user;
      INSERT INTO public.user_module_permissions
        (user_id, module_id, can_access, can_create, can_read, can_update, can_delete, granted_by, granted_at)
      SELECT p_user, (m->>'module_id')::uuid, (m->>'can_access')::boolean, (m->>'can_create')::boolean,
             (m->>'can_read')::boolean, (m->>'can_update')::boolean, (m->>'can_delete')::boolean,
             nullif(m->>'granted_by', '')::uuid, coalesce((m->>'granted_at')::timestamptz, now())
      FROM jsonb_array_elements(coalesce(v_snapshot->'modulos', '[]'::jsonb)) m;

      DELETE FROM public.user_roles WHERE user_id = p_user AND role <> 'super_admin';
      INSERT INTO public.user_roles (user_id, role)
      SELECT p_user, (r #>> '{}')::public.app_role
      FROM jsonb_array_elements(coalesce(v_snapshot->'papeis', '[]'::jsonb)) r
      WHERE (r #>> '{}') <> 'super_admin'
      ON CONFLICT DO NOTHING;
    END IF;
  ELSE
    -- ── Entrar num espaço ──
    -- O papel vem do acesso; as permissões de módulo vêm do perfil de permissão
    -- da CONSULTORIA escolhido para esse acesso (os perfis definem-se uma vez, na
    -- consultoria). Admin da consultoria sem acesso explícito leva os direitos
    -- que tem em casa.
    SELECT a.role, a.permission_profile_id INTO v_role, v_pp
    FROM public.consultoria_acessos a WHERE a.user_id = p_user AND a.empresa_id = p_empresa;
    IF NOT FOUND THEN
      v_role := 'admin';
      v_pp := NULL;
    END IF;

    IF v_prof.empresa_origem_id IS NULL THEN
      v_snapshot := jsonb_build_object(
        'modulos', coalesce((SELECT jsonb_agg(to_jsonb(u) - 'id' - 'user_id' - 'created_at' - 'updated_at')
                             FROM public.user_module_permissions u WHERE u.user_id = p_user), '[]'::jsonb),
        'papeis',  coalesce((SELECT jsonb_agg(r.role) FROM public.user_roles r WHERE r.user_id = p_user), '[]'::jsonb));
    ELSE
      v_snapshot := v_prof.acessos_origem;
    END IF;

    UPDATE public.profiles
       SET empresa_origem_id = coalesce(v_prof.empresa_origem_id, v_prof.empresa_id),
           role_origem = CASE WHEN v_prof.empresa_origem_id IS NULL THEN v_prof.role ELSE v_prof.role_origem END,
           permission_profile_origem_id = CASE WHEN v_prof.empresa_origem_id IS NULL
                                               THEN v_prof.permission_profile_id
                                               ELSE v_prof.permission_profile_origem_id END,
           acessos_origem = v_snapshot,
           empresa_id = p_empresa,
           role = v_role,
           permission_profile_id = NULL   -- o espaço não tem perfis próprios
     WHERE user_id = p_user;

    DELETE FROM public.user_module_permissions WHERE user_id = p_user;
    IF v_pp IS NOT NULL THEN
      INSERT INTO public.user_module_permissions
        (user_id, module_id, can_access, can_create, can_read, can_update, can_delete, granted_by, granted_at)
      SELECT p_user, ppm.module_id, ppm.can_access, ppm.can_create, ppm.can_read, ppm.can_update,
             ppm.can_delete, p_user, now()
      FROM public.permission_profile_modules ppm WHERE ppm.profile_id = v_pp;
    ELSE
      -- Sem perfil no espaço: o admin leva as permissões de módulo que tem em casa.
      INSERT INTO public.user_module_permissions
        (user_id, module_id, can_access, can_create, can_read, can_update, can_delete, granted_by, granted_at)
      SELECT p_user, (m->>'module_id')::uuid, (m->>'can_access')::boolean, (m->>'can_create')::boolean,
             (m->>'can_read')::boolean, (m->>'can_update')::boolean, (m->>'can_delete')::boolean, p_user, now()
      FROM jsonb_array_elements(coalesce(v_snapshot->'modulos', '[]'::jsonb)) m;
    END IF;

    DELETE FROM public.user_roles WHERE user_id = p_user AND role <> 'super_admin';
    INSERT INTO public.user_roles (user_id, role)
    VALUES (p_user, CASE WHEN v_role = 'admin' THEN 'admin'::public.app_role ELSE 'user'::public.app_role END)
    ON CONFLICT DO NOTHING;
  END IF;

  INSERT INTO public.audit_logs (user_id, empresa_id, table_name, record_id, action, old_values, new_values)
  VALUES (p_user, p_empresa, 'profiles', v_prof.id, p_acao,
          jsonb_build_object('empresa_id', v_prof.empresa_id),
          jsonb_build_object('empresa_id', p_empresa));

  PERFORM set_config('app.troca_de_empresa', 'off', true);
  RETURN jsonb_build_object('empresa_id', p_empresa, 'nome', v_nome, 'e_espaco', p_empresa <> v_casa);
END;
$function$;

-- A RPC que o frontend chama.
CREATE OR REPLACE FUNCTION public.entrar_empresa(p_empresa_id uuid)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public', 'pg_temp'
AS $function$
BEGIN
  IF auth.uid() IS NULL OR NOT public.has_valid_mfa_session() THEN
    RAISE EXCEPTION 'Sessão inválida' USING ERRCODE = '42501';
  END IF;
  IF NOT public.pode_entrar_empresa(auth.uid(), p_empresa_id) THEN
    RAISE EXCEPTION 'Sem acesso a esta empresa' USING ERRCODE = '42501';
  END IF;
  RETURN public.consultoria_aplicar_empresa(auth.uid(), p_empresa_id, 'entrar_empresa');
END;
$function$;

-- Devolver alguém à casa (quando perde o acesso). Interna: só outras funções a chamam.
CREATE OR REPLACE FUNCTION public.devolver_a_casa(p_user uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public', 'pg_temp'
AS $function$
DECLARE v_casa uuid;
BEGIN
  SELECT empresa_origem_id INTO v_casa FROM public.profiles WHERE user_id = p_user;
  IF v_casa IS NOT NULL THEN
    PERFORM public.consultoria_aplicar_empresa(p_user, v_casa, 'devolvido_a_casa');
  END IF;
END;
$function$;

REVOKE EXECUTE ON FUNCTION public.empresa_casa(uuid), public.papel_em_casa(uuid),
  public.pode_entrar_empresa(uuid, uuid), public.consultoria_aplicar_empresa(uuid, uuid, text),
  public.devolver_a_casa(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.empresa_casa(uuid), public.papel_em_casa(uuid),
  public.pode_entrar_empresa(uuid, uuid), public.devolver_a_casa(uuid) TO service_role;
REVOKE EXECUTE ON FUNCTION public.entrar_empresa(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.entrar_empresa(uuid) TO authenticated;

-- ── Os triggers de perfil reconhecem a troca, e só ela ─────────────────────
-- Corpos iguais aos de produção (09/12/2026); só se acrescenta a exceção da troca
-- e a proteção das colunas de origem.
CREATE OR REPLACE FUNCTION public.prevent_profile_self_escalation()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public', 'pg_temp'
AS $function$
BEGIN
  IF coalesce(current_setting('app.troca_de_empresa', true), '') = 'on' THEN
    RETURN NEW;
  END IF;

  -- Se quem está atualizando é o próprio dono do registro E não é admin/super_admin,
  -- impedir alteração de campos sensíveis.
  IF auth.uid() = OLD.user_id
     AND NOT public.is_admin()
     AND NOT public.is_super_admin() THEN

    IF NEW.role IS DISTINCT FROM OLD.role THEN
      RAISE EXCEPTION 'Não é permitido alterar a própria função (role).'
        USING ERRCODE = '42501';
    END IF;

    IF NEW.empresa_id IS DISTINCT FROM OLD.empresa_id THEN
      RAISE EXCEPTION 'Não é permitido alterar a própria empresa.'
        USING ERRCODE = '42501';
    END IF;

    IF NEW.permission_profile_id IS DISTINCT FROM OLD.permission_profile_id THEN
      RAISE EXCEPTION 'Não é permitido alterar o próprio perfil de permissão.'
        USING ERRCODE = '42501';
    END IF;
  END IF;

  -- As colunas de origem do consultor só a troca de empresa escreve.
  IF auth.uid() IS NOT NULL AND NOT public.is_super_admin() AND (
       NEW.empresa_origem_id IS DISTINCT FROM OLD.empresa_origem_id
    OR NEW.role_origem IS DISTINCT FROM OLD.role_origem
    OR NEW.permission_profile_origem_id IS DISTINCT FROM OLD.permission_profile_origem_id
    OR NEW.acessos_origem IS DISTINCT FROM OLD.acessos_origem) THEN
    RAISE EXCEPTION 'A origem do consultor só muda pela troca de empresa.' USING ERRCODE = '42501';
  END IF;

  RETURN NEW;
END;
$function$;

CREATE OR REPLACE FUNCTION public.prevent_role_self_modification()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public', 'pg_temp'
AS $function$
BEGIN
  IF auth.role() = 'service_role' THEN
    RETURN NEW;
  END IF;

  IF TG_OP = 'UPDATE' AND NEW.user_id IS DISTINCT FROM OLD.user_id THEN
    RAISE EXCEPTION 'Não é permitido alterar o identificador do usuário.'
      USING ERRCODE = '42501';
  END IF;

  IF NOT public.is_super_admin() THEN
    IF NEW.role = 'super_admin'::public.user_role
       OR (TG_OP = 'UPDATE' AND OLD.role = 'super_admin'::public.user_role) THEN
      RAISE EXCEPTION 'Apenas super administradores podem gerir super administradores.'
        USING ERRCODE = '42501';
    END IF;

    -- Exceção única: a troca de empresa da consultoria (entrar_empresa), que já
    -- validou o acesso e sinaliza a transação.
    IF TG_OP = 'UPDATE'
       AND auth.uid() IS NOT NULL
       AND NEW.empresa_id IS DISTINCT FROM OLD.empresa_id
       AND coalesce(current_setting('app.troca_de_empresa', true), '') <> 'on' THEN
      RAISE EXCEPTION 'Apenas super administradores podem transferir usuários entre empresas.'
        USING ERRCODE = '42501';
    END IF;

    -- Preferências e foto pertencem ao próprio utilizador; estado de acesso,
    -- identidade e metadados de convite não. Sem esta lista um utilizador
    -- suspenso conseguia simplesmente voltar a marcar o próprio perfil ativo.
    IF TG_OP = 'UPDATE' AND OLD.user_id = auth.uid() AND (
      NEW.ativo IS DISTINCT FROM OLD.ativo
      OR NEW.email IS DISTINCT FROM OLD.email
      OR NEW.invitation_sent_at IS DISTINCT FROM OLD.invitation_sent_at
      OR NEW.invitation_link IS DISTINCT FROM OLD.invitation_link
      OR NEW.email_unsubscribe_token IS DISTINCT FROM OLD.email_unsubscribe_token
    ) THEN
      RAISE EXCEPTION 'Estes atributos de acesso só podem ser alterados por outro administrador.'
        USING ERRCODE = '42501';
    END IF;
  END IF;

  RETURN NEW;
END;
$function$;

-- ── Guardas ────────────────────────────────────────────────────────────────
DO $$
BEGIN
  IF has_function_privilege('authenticated', 'public.consultoria_aplicar_empresa(uuid, uuid, text)', 'EXECUTE')
     OR has_function_privilege('authenticated', 'public.devolver_a_casa(uuid)', 'EXECUTE') THEN
    RAISE EXCEPTION 'consultoria: funções internas de troca expostas ao cliente';
  END IF;
  RAISE NOTICE 'consultoria: entrar e sair de espaços de cliente';
END $$;
