-- Modo Consultoria: quem gere as contas dos consultores.
--
-- 1) Dentro de um cliente, ninguém mexe nas contas de quem lá está de visita
--    (perfil com empresa_origem_id). Um admin de um espaço não desativa, não
--    promove nem apaga a conta do dono da consultoria que entrou no mesmo cliente.
-- 2) Em casa, o admin da consultoria vê os seus consultores mesmo quando estão num
--    cliente, e pode trazê-los de volta (para depois editar, desativar ou excluir).
-- Corpos de base: produção em 09/12/2026 (pg_policies), só se acrescenta a condição.

DROP POLICY IF EXISTS profiles_update_policy ON public.profiles;
CREATE POLICY profiles_update_policy ON public.profiles
  FOR UPDATE TO authenticated
  USING (
    public.is_super_admin()
    OR (public.is_admin() AND empresa_id = public.get_user_empresa_id() AND role <> 'super_admin'
        AND empresa_origem_id IS NULL)
    OR (user_id = auth.uid())
  )
  WITH CHECK (
    public.is_super_admin()
    OR (public.is_admin() AND empresa_id = public.get_user_empresa_id() AND role <> 'super_admin'
        AND empresa_origem_id IS NULL)
    OR (
      user_id = auth.uid()
      AND role = (SELECT p.role FROM public.profiles p WHERE p.user_id = auth.uid())
      AND NOT (empresa_id IS DISTINCT FROM (SELECT p.empresa_id FROM public.profiles p WHERE p.user_id = auth.uid()))
      AND NOT (permission_profile_id IS DISTINCT FROM (SELECT p.permission_profile_id FROM public.profiles p WHERE p.user_id = auth.uid()))
    )
  );

DROP POLICY IF EXISTS profiles_delete_policy ON public.profiles;
CREATE POLICY profiles_delete_policy ON public.profiles
  FOR DELETE
  USING (
    public.is_super_admin()
    OR (public.is_admin() AND empresa_id = public.get_user_empresa_id()
        AND role <> 'super_admin' AND role <> 'admin' AND empresa_origem_id IS NULL)
  );

-- O admin da consultoria, em casa, vê os seus consultores que estão agora num cliente.
CREATE OR REPLACE FUNCTION public.consultor_da_minha_casa_fora(p_origem uuid)
RETURNS boolean
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path TO 'public', 'pg_temp'
AS $function$
BEGIN
  RETURN p_origem IS NOT NULL AND public.is_admin() AND p_origem = public.get_user_empresa_id();
END;
$function$;

REVOKE EXECUTE ON FUNCTION public.consultor_da_minha_casa_fora(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.consultor_da_minha_casa_fora(uuid) TO authenticated;

DROP POLICY IF EXISTS "Admin da consultoria ve os seus consultores nos clientes" ON public.profiles;
CREATE POLICY "Admin da consultoria ve os seus consultores nos clientes" ON public.profiles
  FOR SELECT TO authenticated
  USING (public.consultor_da_minha_casa_fora(empresa_origem_id));

-- Trazer de volta: o admin da consultoria, em casa, devolve um consultor seu à casa.
CREATE OR REPLACE FUNCTION public.consultoria_trazer_de_volta(p_user uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public', 'pg_temp'
AS $function$
DECLARE v_casa uuid := public.consultoria_exige_admin_em_casa();
BEGIN
  IF public.empresa_casa(p_user) IS DISTINCT FROM v_casa THEN
    RAISE EXCEPTION 'Esta pessoa não é da sua consultoria.' USING ERRCODE = '42501';
  END IF;
  PERFORM public.devolver_a_casa(p_user);
END;
$function$;

REVOKE EXECUTE ON FUNCTION public.consultoria_trazer_de_volta(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.consultoria_trazer_de_volta(uuid) TO authenticated;

-- ── Saldo de IA visto pelo utilizador ──────────────────────────────────────
-- Dentro de um cliente, a franquia e o consumo são os da consultoria que paga
-- (a linha dela não é legível a partir do cliente, daí a função).
CREATE OR REPLACE FUNCTION public.saldo_creditos_ia()
RETURNS jsonb
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path TO 'public', 'pg_temp'
AS $function$
DECLARE v_pagadora uuid; r record;
BEGIN
  IF auth.uid() IS NULL OR NOT public.has_valid_mfa_session() THEN
    RETURN NULL;
  END IF;
  v_pagadora := public.empresa_pagadora(public.get_user_empresa_id());
  IF v_pagadora IS NULL THEN RETURN NULL; END IF;
  SELECT e.creditos_consumidos, p.creditos_franquia INTO r
  FROM public.empresas e LEFT JOIN public.planos p ON p.id = e.plano_id
  WHERE e.id = v_pagadora;
  RETURN jsonb_build_object('franquia', r.creditos_franquia, 'consumidos', coalesce(r.creditos_consumidos, 0));
END;
$function$;

REVOKE EXECUTE ON FUNCTION public.saldo_creditos_ia() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.saldo_creditos_ia() TO authenticated;
