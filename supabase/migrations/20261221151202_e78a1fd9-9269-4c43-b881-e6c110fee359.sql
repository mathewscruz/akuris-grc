-- 1. A regra do último gestor cede durante uma mudança de empresa: a limpeza
--    repõe os gestores logo a seguir, na mesma transação.
CREATE OR REPLACE FUNCTION public.tg_comite_mantem_gestor()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public', 'pg_temp'
AS $function$
BEGIN
  IF current_setting('akuris.troca_empresa', true) = 'on' THEN
    RETURN NULL;
  END IF;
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
$function$;

-- 2. Quem muda de empresa sai do comité da empresa anterior.
CREATE OR REPLACE FUNCTION public.tg_profile_limpa_comite_antigo()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public', 'pg_temp'
AS $function$
DECLARE
  v_emp uuid;
BEGIN
  -- A equipa Akuris circula entre empresas; a participação dela não segue o perfil.
  IF NEW.role::text = 'super_admin' THEN
    RETURN NEW;
  END IF;

  PERFORM set_config('akuris.troca_empresa', 'on', true);

  FOR v_emp IN
    DELETE FROM public.denuncias_comite c
     WHERE c.user_id = NEW.user_id
       AND c.empresa_id IS DISTINCT FROM NEW.empresa_id
    RETURNING c.empresa_id
  LOOP
    -- Um canal sem gestor ativo é um relato que ninguém pode ler.
    IF NOT EXISTS (
      SELECT 1
        FROM public.denuncias_comite c
        JOIN public.profiles p
          ON p.user_id = c.user_id AND p.empresa_id = c.empresa_id AND p.ativo = true
       WHERE c.empresa_id = v_emp AND c.papel = 'gestor'
    ) THEN
      INSERT INTO public.denuncias_comite (empresa_id, user_id, papel)
      SELECT v_emp, p.user_id, 'gestor'
        FROM public.profiles p
       WHERE p.empresa_id = v_emp AND p.ativo = true
         AND p.role::text IN ('admin', 'super_admin')
      ON CONFLICT (empresa_id, user_id) DO UPDATE SET papel = 'gestor';
    END IF;
  END LOOP;

  PERFORM set_config('akuris.troca_empresa', 'off', true);
  RETURN NEW;
END;
$function$;

REVOKE EXECUTE ON FUNCTION public.tg_profile_limpa_comite_antigo() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS trg_profile_limpa_comite_antigo ON public.profiles;
CREATE TRIGGER trg_profile_limpa_comite_antigo
  AFTER UPDATE OF empresa_id ON public.profiles
  FOR EACH ROW
  WHEN (OLD.empresa_id IS DISTINCT FROM NEW.empresa_id)
  EXECUTE FUNCTION public.tg_profile_limpa_comite_antigo();

-- 3. A lista de quem pode receber um relato só traz membros do comité que
--    pertencem à empresa (a consultoria é, por desenho, de outra empresa).
CREATE OR REPLACE FUNCTION public.membros_do_canal(p_empresa_id uuid)
RETURNS TABLE(user_id uuid, nome text, papel text, origem text)
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public', 'pg_temp'
AS $function$
  SELECT m.user_id, p.nome, m.papel, m.origem
  FROM (
    SELECT c.user_id, c.papel, 'comite'::text AS origem
      FROM public.denuncias_comite c WHERE c.empresa_id = p_empresa_id
    UNION ALL
    SELECT k.user_id, k.papel, 'consultoria'::text
      FROM public.denuncias_consultoria k WHERE k.empresa_id = p_empresa_id
  ) m
  JOIN public.profiles p ON p.user_id = m.user_id AND p.ativo = true
  WHERE (m.origem = 'consultoria' OR p.empresa_id = p_empresa_id)
    AND (
      (p_empresa_id = public.get_user_empresa_id()
        AND (public.is_admin_or_super_admin() OR EXISTS (
          SELECT 1 FROM public.denuncias_comite c
          WHERE c.empresa_id = p_empresa_id AND c.user_id = auth.uid())))
      OR EXISTS (
        SELECT 1 FROM public.denuncias_consultoria k
        WHERE k.empresa_id = p_empresa_id AND k.user_id = auth.uid())
    );
$function$;

-- 4. Verificação, desfeita no fim.
DO $verifica$
DECLARE
  v_origem uuid; v_destino uuid; v_a uuid; v_b uuid; v_super uuid; v_super_emp uuid;
  r1 boolean; r2 boolean; r3 boolean; r4 boolean; r5 boolean := true;
  v_correu boolean := false;
BEGIN
  SELECT c.empresa_id INTO v_origem
    FROM public.denuncias_comite c
    JOIN public.profiles p ON p.user_id = c.user_id AND p.empresa_id = c.empresa_id
     AND p.ativo = true AND p.role::text = 'admin'
   WHERE c.papel = 'gestor'
   GROUP BY c.empresa_id HAVING count(*) >= 2
   LIMIT 1;
  SELECT e.id INTO v_destino FROM public.empresas e WHERE e.id <> v_origem
     AND EXISTS (SELECT 1 FROM public.denuncias_comite c WHERE c.empresa_id = e.id) LIMIT 1;

  IF v_origem IS NULL OR v_destino IS NULL THEN
    RAISE NOTICE 'Verificação do comité saltada: sem dados para simular';
    RETURN;
  END IF;

  SELECT (array_agg(c.user_id ORDER BY c.user_id))[1], (array_agg(c.user_id ORDER BY c.user_id))[2]
    INTO v_a, v_b
    FROM public.denuncias_comite c
    JOIN public.profiles p ON p.user_id = c.user_id AND p.empresa_id = c.empresa_id
     AND p.ativo = true AND p.role::text = 'admin'
   WHERE c.empresa_id = v_origem AND c.papel = 'gestor';

  SELECT p.user_id, p.empresa_id INTO v_super, v_super_emp
    FROM public.profiles p
   WHERE p.role::text = 'super_admin' AND p.ativo = true
     AND EXISTS (SELECT 1 FROM public.denuncias_comite c WHERE c.user_id = p.user_id AND c.empresa_id = p.empresa_id)
   LIMIT 1;

  BEGIN
    -- Sessão simulada de quem faz a mudança, para a regra do último gestor estar ativa.
    IF v_super IS NOT NULL THEN
      PERFORM set_config('request.jwt.claims', json_build_object('sub', v_super, 'role', 'authenticated')::text, true);
    END IF;

    UPDATE public.profiles SET empresa_id = v_destino WHERE user_id = v_a;
    r1 := NOT EXISTS (SELECT 1 FROM public.denuncias_comite WHERE user_id = v_a AND empresa_id = v_origem);
    r2 := NOT EXISTS (SELECT 1 FROM public.denuncias_comite WHERE user_id = v_a AND empresa_id = v_destino);
    r3 := EXISTS (SELECT 1 FROM public.denuncias_comite WHERE user_id = v_b AND empresa_id = v_origem AND papel = 'gestor');

    -- O último gestor também sai; se a empresa tiver administradores ativos, entram.
    UPDATE public.profiles SET empresa_id = v_destino WHERE user_id = v_b;
    r4 := NOT EXISTS (SELECT 1 FROM public.denuncias_comite WHERE user_id = v_b AND empresa_id = v_origem)
      AND (
        NOT EXISTS (SELECT 1 FROM public.profiles p WHERE p.empresa_id = v_origem AND p.ativo = true AND p.role::text IN ('admin','super_admin'))
        OR EXISTS (
          SELECT 1 FROM public.denuncias_comite c
          JOIN public.profiles p ON p.user_id = c.user_id AND p.empresa_id = c.empresa_id AND p.ativo = true
          WHERE c.empresa_id = v_origem AND c.papel = 'gestor')
      );

    -- A equipa Akuris mantém a participação ao mudar de empresa.
    IF v_super IS NOT NULL THEN
      UPDATE public.profiles SET empresa_id = v_destino WHERE user_id = v_super AND v_super_emp <> v_destino;
      r5 := EXISTS (SELECT 1 FROM public.denuncias_comite WHERE user_id = v_super AND empresa_id = v_super_emp);
    END IF;

    v_correu := true;
    RAISE EXCEPTION 'desfazer' USING ERRCODE = 'ZZ001';
  EXCEPTION WHEN SQLSTATE 'ZZ001' THEN
    NULL;
  END;

  IF NOT v_correu THEN
    RAISE EXCEPTION 'Verificação do comité não chegou ao fim';
  END IF;
  IF NOT (r1 AND r2 AND r3 AND r4 AND r5) THEN
    RAISE EXCEPTION 'Verificação do comité falhou: sai do antigo=%, não entra no novo=%, colega mantém=%, último gestor reposto=%, equipa Akuris mantém=%', r1, r2, r3, r4, r5;
  END IF;
  RAISE NOTICE 'Verificação do comité: 5/5';
END
$verifica$;