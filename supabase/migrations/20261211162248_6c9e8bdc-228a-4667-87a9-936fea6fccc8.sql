CREATE OR REPLACE FUNCTION public.empresas_plano_restringe_ao_trocar()
RETURNS trigger LANGUAGE plpgsql SET search_path TO 'public','pg_temp' AS $$
BEGIN
  IF NEW.plano_id IS DISTINCT FROM OLD.plano_id THEN
    NEW.plano_restringe_modulos := true;
  END IF;
  RETURN NEW;
END $$;

DROP TRIGGER IF EXISTS trg_empresas_plano_restringe ON public.empresas;
CREATE TRIGGER trg_empresas_plano_restringe
  BEFORE UPDATE OF plano_id ON public.empresas
  FOR EACH ROW EXECUTE FUNCTION public.empresas_plano_restringe_ao_trocar();

DROP TRIGGER IF EXISTS trg_empresas_provisionar_denuncia_plano ON public.empresas;
CREATE TRIGGER trg_empresas_provisionar_denuncia_plano
  AFTER UPDATE OF plano_id ON public.empresas
  FOR EACH ROW WHEN (NEW.plano_id IS DISTINCT FROM OLD.plano_id)
  EXECUTE FUNCTION public.empresas_provisionar_denuncia();