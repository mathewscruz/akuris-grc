-- Plano, créditos e licença são decididos pela Akuris, não pelo cliente.
--
-- ## O problema
--
-- A política "Admins can update their empresa" deixa o admin de cada cliente
-- fazer UPDATE à linha da sua empresa, e o papel `authenticated` tem UPDATE em
-- todas as colunas. Pela API (sem passar pelas telas) um admin podia:
--   · trocar `plano_id` por um plano superior;
--   · zerar `creditos_consumidos` e ter créditos de IA sem fim;
--   · mudar `status_licenca`, `data_inicio_trial`, `data_*_assinatura`;
--   · desligar `plano_restringe_modulos` e abrir todos os módulos.
-- Nenhuma tela de cliente escreve nestas colunas — só as do /admin-akuris.
--
-- ## A regra
--
-- Um UPDATE vindo diretamente do cliente (`current_user` = authenticated/anon)
-- só pode mexer nestas colunas se quem pede for super-admin. Funções do
-- servidor (`SECURITY DEFINER`, como o débito de crédito) e a service role
-- correm com outro `current_user` e continuam a funcionar. Por isso a função do
-- trigger NÃO é SECURITY DEFINER: se fosse, `current_user` deixava de distinguir.

CREATE OR REPLACE FUNCTION public.empresas_campos_comerciais_so_akuris()
RETURNS trigger
LANGUAGE plpgsql
SET search_path TO 'public', 'pg_temp'
AS $function$
BEGIN
  IF current_user NOT IN ('authenticated', 'anon') OR public.is_super_admin() THEN
    RETURN NEW;
  END IF;

  IF NEW.plano_id                IS DISTINCT FROM OLD.plano_id
  OR NEW.plano_restringe_modulos IS DISTINCT FROM OLD.plano_restringe_modulos
  OR NEW.status_licenca          IS DISTINCT FROM OLD.status_licenca
  OR NEW.data_inicio_trial       IS DISTINCT FROM OLD.data_inicio_trial
  OR NEW.data_inicio_assinatura  IS DISTINCT FROM OLD.data_inicio_assinatura
  OR NEW.data_fim_assinatura     IS DISTINCT FROM OLD.data_fim_assinatura
  OR NEW.data_inicio_ciclo       IS DISTINCT FROM OLD.data_inicio_ciclo
  OR NEW.creditos_consumidos     IS DISTINCT FROM OLD.creditos_consumidos
  THEN
    RAISE EXCEPTION 'Plano, créditos e licença só podem ser alterados pela equipa Akuris.'
      USING ERRCODE = '42501';
  END IF;

  RETURN NEW;
END;
$function$;

REVOKE EXECUTE ON FUNCTION public.empresas_campos_comerciais_so_akuris() FROM PUBLIC, anon;

DROP TRIGGER IF EXISTS trg_empresas_campos_comerciais ON public.empresas;
CREATE TRIGGER trg_empresas_campos_comerciais
  BEFORE UPDATE ON public.empresas
  FOR EACH ROW EXECUTE FUNCTION public.empresas_campos_comerciais_so_akuris();

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_trigger
    WHERE tgrelid = 'public.empresas'::regclass AND tgname = 'trg_empresas_campos_comerciais'
  ) THEN
    RAISE EXCEPTION 'empresas: trigger dos campos comerciais em falta';
  END IF;

  IF (SELECT prosecdef FROM pg_proc
      WHERE oid = 'public.empresas_campos_comerciais_so_akuris()'::regprocedure) THEN
    RAISE EXCEPTION 'empresas: a guarda não pode ser SECURITY DEFINER (current_user deixaria de distinguir)';
  END IF;

  RAISE NOTICE 'empresas: plano, créditos e licença só pela equipa Akuris';
END $$;
