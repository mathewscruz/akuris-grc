-- Modo Consultoria: excluir um espaço de cliente não apaga quem lá estava de visita.
--
-- profiles.empresa_id → empresas tem ON DELETE CASCADE. Um consultor dentro do espaço
-- tem empresa_id = espaço; sem isto, a exclusão segura da equipa Akuris apagava o
-- perfil dele (e a conta ficava órfã). Antes de apagar, cada visitante volta à casa.

CREATE OR REPLACE FUNCTION public.empresas_devolver_visitantes_antes_de_excluir()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public', 'pg_temp'
AS $function$
DECLARE v_user uuid;
BEGIN
  FOR v_user IN SELECT user_id FROM public.profiles
                WHERE empresa_id = OLD.id AND empresa_origem_id IS NOT NULL LOOP
    PERFORM public.devolver_a_casa(v_user);
  END LOOP;
  RETURN OLD;
END;
$function$;

REVOKE EXECUTE ON FUNCTION public.empresas_devolver_visitantes_antes_de_excluir() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS trg_empresas_devolver_visitantes ON public.empresas;
CREATE TRIGGER trg_empresas_devolver_visitantes
  BEFORE DELETE ON public.empresas
  FOR EACH ROW EXECUTE FUNCTION public.empresas_devolver_visitantes_antes_de_excluir();
