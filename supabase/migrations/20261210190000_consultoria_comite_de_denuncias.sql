-- Modo Consultoria: a comissão do canal de denúncias de um cliente.
--
-- Um espaço de cliente não tem utilizadores próprios, por isso semear a comissão
-- com "os admins da empresa" deixava o canal (já público) sem ninguém para ler as
-- denúncias. Num espaço, a comissão nasce com os admins da consultoria.
-- Corpo de base: produção em 09/12/2026; só se acrescenta o ramo do espaço.

CREATE OR REPLACE FUNCTION public.semear_comite_denuncias(p_empresa_id uuid)
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public', 'pg_temp'
AS $function$
DECLARE
  v_inseridos integer := 0;
  v_consultoria uuid;
BEGIN
  /*
    Só semeia quando está vazio. Um comité com uma pessoa a menos é decisão de
    quem o gere; um comité vazio é uma denúncia que ninguém pode ler.
  */
  IF EXISTS (SELECT 1 FROM public.denuncias_comite c WHERE c.empresa_id = p_empresa_id) THEN
    RETURN 0;
  END IF;

  SELECT e.consultoria_id INTO v_consultoria FROM public.empresas e WHERE e.id = p_empresa_id;

  IF v_consultoria IS NOT NULL THEN
    -- Espaço de cliente: os admins da consultoria (estejam em casa ou noutro cliente).
    INSERT INTO public.denuncias_comite (empresa_id, user_id, papel)
    SELECT p_empresa_id, p.user_id, 'gestor'
    FROM public.profiles p
    WHERE coalesce(p.empresa_origem_id, p.empresa_id) = v_consultoria AND p.ativo
      AND (CASE WHEN p.empresa_origem_id IS NULL THEN p.role ELSE p.role_origem END) IN ('admin', 'super_admin')
    ON CONFLICT DO NOTHING;
  ELSE
    INSERT INTO public.denuncias_comite (empresa_id, user_id, papel)
    SELECT p_empresa_id, p.user_id, 'gestor'
    FROM public.profiles p
    WHERE p.empresa_id = p_empresa_id
      AND p.empresa_origem_id IS NULL
      AND p.role IN ('admin', 'super_admin')
    ON CONFLICT DO NOTHING;
  END IF;

  GET DIAGNOSTICS v_inseridos = ROW_COUNT;
  RETURN v_inseridos;
END $function$;

REVOKE EXECUTE ON FUNCTION public.semear_comite_denuncias(uuid) FROM PUBLIC, anon, authenticated;
