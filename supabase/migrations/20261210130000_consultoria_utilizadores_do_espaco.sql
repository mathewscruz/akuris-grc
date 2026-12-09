-- Modo Consultoria (4/7) — dentro de um espaço, a equipa da consultoria aparece
-- nas listas de pessoas (responsável, dono do risco, aprovador…).
--
-- Na troca de empresa, só quem está "dentro" do espaço tem profiles.empresa_id =
-- espaço. Sem isto, um consultor que está em casa desaparecia das listas do
-- cliente e o nome dele sumia dos registos que já tinha assumido.

-- Quem da consultoria pode trabalhar neste espaço (vazio se não é espaço ativo).
CREATE OR REPLACE FUNCTION public.membros_do_espaco(p_empresa uuid)
RETURNS SETOF uuid
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public', 'pg_temp'
AS $function$
  WITH espaco AS (
    SELECT e.id, e.consultoria_id FROM public.empresas e
    WHERE e.id = p_empresa AND e.consultoria_id IS NOT NULL
      -- Um utilizador só pergunta pelo espaço onde está; o servidor pergunta por qualquer.
      AND (auth.role() IS DISTINCT FROM 'authenticated' OR p_empresa = public.get_user_empresa_id())
  )
  SELECT p.user_id
  FROM espaco s
  JOIN public.profiles p ON coalesce(p.empresa_origem_id, p.empresa_id) = s.consultoria_id
  WHERE p.ativo
    AND (CASE WHEN p.empresa_origem_id IS NULL THEN p.role ELSE p.role_origem END) IN ('admin', 'super_admin')
  UNION
  SELECT a.user_id FROM espaco s JOIN public.consultoria_acessos a ON a.empresa_id = s.id;
$function$;

REVOKE EXECUTE ON FUNCTION public.membros_do_espaco(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.membros_do_espaco(uuid) TO authenticated, service_role;

-- Ler o perfil (nome, foto) de quem trabalha no espaço onde estou.
-- A política chama uma função plpgsql (e não a função SQL diretamente): com a
-- subconsulta SQL na política, o próprio profiles_update_policy (que relê profiles
-- no WITH CHECK) passava a dar "infinite recursion detected in policy".
CREATE OR REPLACE FUNCTION public.consultor_visivel_no_espaco(p_user uuid)
RETURNS boolean
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path TO 'public', 'pg_temp'
AS $function$
BEGIN
  RETURN p_user IN (SELECT public.membros_do_espaco(public.get_user_empresa_id()));
END;
$function$;

REVOKE EXECUTE ON FUNCTION public.consultor_visivel_no_espaco(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.consultor_visivel_no_espaco(uuid) TO authenticated;

DROP POLICY IF EXISTS "Consultores do espaco visiveis no espaco" ON public.profiles;
CREATE POLICY "Consultores do espaco visiveis no espaco" ON public.profiles
  FOR SELECT TO authenticated
  USING (public.consultor_visivel_no_espaco(user_id));

-- A lista de pessoas da empresa atual, com o papel que cada uma tem nela.
CREATE OR REPLACE FUNCTION public.usuarios_da_empresa()
RETURNS TABLE(user_id uuid, nome text, email text, role public.user_role, foto_url text)
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public', 'pg_temp'
AS $function$
  WITH alvo AS (SELECT public.get_user_empresa_id() AS empresa
                WHERE auth.uid() IS NOT NULL AND public.has_valid_mfa_session()),
  membros AS (
    SELECT p.user_id, p.nome, p.email, coalesce(a.role, 'admin'::public.user_role) AS role, p.foto_url
    FROM alvo
    CROSS JOIN LATERAL public.membros_do_espaco(alvo.empresa) m(user_id)
    JOIN public.profiles p ON p.user_id = m.user_id AND p.ativo
    LEFT JOIN public.consultoria_acessos a ON a.user_id = p.user_id AND a.empresa_id = alvo.empresa
  ),
  proprios AS (
    SELECT p.user_id, p.nome, p.email, p.role, p.foto_url
    FROM alvo JOIN public.profiles p ON p.empresa_id = alvo.empresa AND p.ativo
    WHERE p.user_id NOT IN (SELECT membros.user_id FROM membros)
  )
  SELECT * FROM membros
  UNION ALL
  SELECT * FROM proprios
  ORDER BY 2;
$function$;

REVOKE EXECUTE ON FUNCTION public.usuarios_da_empresa() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.usuarios_da_empresa() TO authenticated;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'profiles'
                 AND policyname = 'Consultores do espaco visiveis no espaco' AND cmd = 'SELECT') THEN
    RAISE EXCEPTION 'consultoria: política de leitura dos consultores em falta';
  END IF;
  RAISE NOTICE 'consultoria: consultores visíveis dentro do espaço';
END $$;
