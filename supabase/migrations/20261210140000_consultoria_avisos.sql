-- Modo Consultoria (5/7) — avisos e notificações.
--
-- Avisos de um espaço (incidente, denúncia, contrato, tarefa…) vão sempre para os
-- admins da consultoria e para os consultores atribuídos, onde quer que estejam no
-- momento; avisos da consultoria chegam aos admins dela mesmo dentro de um espaço.
-- As edge functions deixam de escolher destinatários por profiles.empresa_id e
-- passam a perguntar a destinatarios_da_empresa().

-- ── A notificação sabe de que empresa vem ──────────────────────────────────
ALTER TABLE public.notifications ADD COLUMN IF NOT EXISTS empresa_id uuid REFERENCES public.empresas(id) ON DELETE CASCADE;

COMMENT ON COLUMN public.notifications.empresa_id IS
  'Empresa onde o aviso nasceu. Para um consultor, clicar num aviso de outro espaço troca para esse espaço.';

CREATE OR REPLACE FUNCTION public.notifications_empresa_padrao()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public', 'pg_temp'
AS $function$
BEGIN
  IF NEW.empresa_id IS NULL AND auth.uid() IS NOT NULL THEN
    NEW.empresa_id := public.get_user_empresa_id();
  END IF;
  RETURN NEW;
END;
$function$;

REVOKE EXECUTE ON FUNCTION public.notifications_empresa_padrao() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS trg_notifications_empresa_padrao ON public.notifications;
CREATE TRIGGER trg_notifications_empresa_padrao
  BEFORE INSERT ON public.notifications
  FOR EACH ROW EXECUTE FUNCTION public.notifications_empresa_padrao();

-- ── Quem recebe os avisos de uma empresa ───────────────────────────────────
-- Para uma empresa que não é espaço, devolve exatamente quem as edge functions já
-- escolhiam (perfis ativos da empresa; só admins/super_admins quando p_so_admins),
-- contando também quem mora nela mas está dentro de um espaço de cliente.
CREATE OR REPLACE FUNCTION public.destinatarios_da_empresa(p_empresa uuid, p_so_admins boolean)
RETURNS TABLE(user_id uuid, nome text, email text, notificar_por_email boolean, notificar_na_aplicacao boolean)
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public', 'pg_temp'
AS $function$
  WITH espaco AS (
    SELECT e.id, e.consultoria_id FROM public.empresas e
    WHERE e.id = p_empresa AND e.consultoria_id IS NOT NULL
  ),
  candidatos AS (
    -- Quem mora na empresa.
    SELECT p.user_id
    FROM public.profiles p
    WHERE p.ativo
      AND coalesce(p.empresa_origem_id, p.empresa_id) = p_empresa
      AND (NOT p_so_admins
           OR (CASE WHEN p.empresa_origem_id IS NULL THEN p.role ELSE p.role_origem END) IN ('admin', 'super_admin'))
    UNION
    -- Espaço: admins da consultoria, sempre.
    SELECT p.user_id
    FROM espaco s
    JOIN public.profiles p ON coalesce(p.empresa_origem_id, p.empresa_id) = s.consultoria_id
    WHERE p.ativo
      AND (CASE WHEN p.empresa_origem_id IS NULL THEN p.role ELSE p.role_origem END) IN ('admin', 'super_admin')
    UNION
    -- Espaço: consultores atribuídos (todos, ou só os que lá são admin).
    SELECT a.user_id
    FROM espaco s
    JOIN public.consultoria_acessos a ON a.empresa_id = s.id
    WHERE NOT p_so_admins OR a.role = 'admin'
  )
  SELECT p.user_id, p.nome, p.email,
         coalesce(p.notificar_por_email, true), coalesce(p.notificar_na_aplicacao, true)
  FROM candidatos c
  JOIN public.profiles p ON p.user_id = c.user_id AND p.ativo
  ORDER BY p.nome;
$function$;

REVOKE EXECUTE ON FUNCTION public.destinatarios_da_empresa(uuid, boolean) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.destinatarios_da_empresa(uuid, boolean) TO service_role;

-- ── Notificação criada pela aplicação ──────────────────────────────────────
-- Corpo de produção (09/12/2026); muda só a regra de quem pode ser destinatário e
-- passa a gravar empresa_id.

-- "Esta pessoa é desta empresa?" — para as edge functions que validam o destinatário.
-- Verdade para quem está nela, quem mora nela, e a equipa da consultoria num espaço.
CREATE OR REPLACE FUNCTION public.pessoa_da_empresa(p_user uuid, p_empresa uuid)
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public', 'pg_temp'
AS $function$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles p
    WHERE p.user_id = p_user AND p.ativo
      AND (p.empresa_id = p_empresa OR coalesce(p.empresa_origem_id, p.empresa_id) = p_empresa)
  ) OR p_user IN (SELECT public.membros_do_espaco(p_empresa));
$function$;

REVOKE EXECUTE ON FUNCTION public.pessoa_da_empresa(uuid, uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.pessoa_da_empresa(uuid, uuid) TO service_role;

CREATE OR REPLACE FUNCTION public.criar_notificacao(p_user_id uuid, p_title text, p_message text, p_type text DEFAULT 'info'::text, p_link_to text DEFAULT NULL::text, p_metadata jsonb DEFAULT '{}'::jsonb)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_empresa_autor uuid;
  v_empresa_dest  uuid;
  v_quer_no_sino  boolean;
  v_id            uuid;
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Notificação exige utilizador autenticado';
  END IF;

  IF p_user_id IS NULL OR btrim(COALESCE(p_title, '')) = '' THEN
    RAISE EXCEPTION 'Notificação exige destinatário e título';
  END IF;

  SELECT empresa_id INTO v_empresa_autor FROM public.profiles WHERE user_id = auth.uid();
  SELECT empresa_id, notificar_na_aplicacao
    INTO v_empresa_dest, v_quer_no_sino
    FROM public.profiles WHERE user_id = p_user_id;

  -- O destinatário tem de ser da empresa de quem envia: alguém que está nela, que
  -- mora nela (consultor dentro de um espaço), ou da equipa da consultoria que
  -- trabalha no espaço onde quem envia está.
  -- Sem esta verificação, um utilizador podia notificar qualquer conta do SaaS.
  IF v_empresa_autor IS NULL OR v_empresa_dest IS NULL OR NOT (
       v_empresa_dest = v_empresa_autor
    OR public.empresa_casa(p_user_id) = v_empresa_autor
    OR p_user_id IN (SELECT public.membros_do_espaco(v_empresa_autor))
  ) THEN
    RAISE EXCEPTION 'Destinatário fora da empresa de quem envia';
  END IF;

  -- Quem desligou o sino não recebe. Devolve NULL, não erro: quem chama já
  -- concluiu o que interessava.
  IF v_quer_no_sino IS FALSE THEN
    RETURN NULL;
  END IF;

  INSERT INTO public.notifications (user_id, title, message, type, link_to, metadata, empresa_id)
  VALUES (p_user_id, p_title, p_message, COALESCE(p_type, 'info'), p_link_to,
          COALESCE(p_metadata, '{}'::jsonb), v_empresa_autor)
  RETURNING id INTO v_id;

  RETURN v_id;
END;
$function$;

DO $$
BEGIN
  IF has_function_privilege('authenticated', 'public.destinatarios_da_empresa(uuid, boolean)', 'EXECUTE') THEN
    RAISE EXCEPTION 'consultoria: destinatarios_da_empresa não pode ser chamada pelo cliente';
  END IF;
  RAISE NOTICE 'consultoria: avisos de espaços chegam à consultoria';
END $$;
