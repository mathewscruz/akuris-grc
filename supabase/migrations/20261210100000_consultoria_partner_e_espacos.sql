-- Modo Consultoria (1/7) — plano Partner, consultorias e espaços de cliente.
--
-- Uma consultoria é uma empresa num plano que permite espaços de cliente (o
-- plano Partner). Cada espaço de cliente é uma empresa completa, pendurada na
-- consultoria por `consultoria_id`, para que todos os módulos, regras RLS e
-- relatórios funcionem nele sem adaptação. Quem da consultoria entra em que
-- espaço fica em `consultoria_acessos`; só as RPCs desta feature escrevem lá.
--
-- Desenho: docs/superpowers/specs/2026-12-09-consultoria-multicliente-design.md

-- ── Plano Partner ──────────────────────────────────────────────────────────
ALTER TABLE public.planos
  ADD COLUMN IF NOT EXISTS permite_espacos_cliente boolean NOT NULL DEFAULT false;

COMMENT ON COLUMN public.planos.permite_espacos_cliente IS
  'Empresas neste plano são consultorias: podem ter espaços de cliente (empresas.consultoria_id).';

-- Valor e franquia ainda por definir: ficam a 0 e editáveis no /admin-akuris.
INSERT INTO public.planos (nome, codigo, creditos_franquia, descricao, icone, preco_mensal, preco_anual,
                           publico_alvo, permite_espacos_cliente, ordem)
VALUES ('Partner', 'partner', 0, 'Para consultorias que usam o Akuris nos seus clientes.', 'Handshake',
        0, 0, 'Consultorias', true, 99)
ON CONFLICT (codigo) DO NOTHING;

-- ── Empresas: consultoria, espaços e limite ────────────────────────────────
ALTER TABLE public.empresas
  ADD COLUMN IF NOT EXISTS consultoria_id uuid REFERENCES public.empresas(id),
  ADD COLUMN IF NOT EXISTS limite_espacos_cliente integer NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS espaco_arquivado_em timestamptz;

CREATE INDEX IF NOT EXISTS idx_empresas_consultoria_id ON public.empresas(consultoria_id)
  WHERE consultoria_id IS NOT NULL;

COMMENT ON COLUMN public.empresas.consultoria_id IS
  'Preenchido = esta empresa é um espaço de cliente da consultoria indicada.';
COMMENT ON COLUMN public.empresas.limite_espacos_cliente IS
  'Quantos espaços de cliente ativos (não arquivados) a consultoria pode ter. Definido pela Akuris.';
COMMENT ON COLUMN public.empresas.espaco_arquivado_em IS
  'Espaço de cliente arquivado: só leitura pela carteira, fora do seletor, liberta a vaga.';

-- Uma consultoria é uma empresa de topo num plano que permite espaços.
-- (Um espaço herda o plano Partner da consultoria, mas não é consultoria.)
CREATE OR REPLACE FUNCTION public.e_consultoria(p_empresa uuid)
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public', 'pg_temp'
AS $function$
  SELECT EXISTS (
    SELECT 1 FROM public.empresas e JOIN public.planos p ON p.id = e.plano_id
    WHERE e.id = p_empresa AND e.consultoria_id IS NULL AND p.permite_espacos_cliente
  );
$function$;

-- Quem paga: a consultoria, para um espaço; a própria empresa, nos outros casos.
CREATE OR REPLACE FUNCTION public.empresa_pagadora(p_empresa uuid)
RETURNS uuid
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public', 'pg_temp'
AS $function$
  SELECT coalesce(e.consultoria_id, e.id) FROM public.empresas e WHERE e.id = p_empresa;
$function$;

REVOKE EXECUTE ON FUNCTION public.e_consultoria(uuid), public.empresa_pagadora(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.e_consultoria(uuid), public.empresa_pagadora(uuid) TO authenticated, service_role;

-- Só se pendura um espaço numa consultoria; espaços não têm espaços.
CREATE OR REPLACE FUNCTION public.empresas_consultoria_valida()
RETURNS trigger
LANGUAGE plpgsql
SET search_path TO 'public', 'pg_temp'
AS $function$
BEGIN
  IF NEW.consultoria_id IS NULL
     OR (TG_OP = 'UPDATE' AND NEW.consultoria_id IS NOT DISTINCT FROM OLD.consultoria_id) THEN
    RETURN NEW;
  END IF;

  IF NEW.consultoria_id = NEW.id THEN
    RAISE EXCEPTION 'Uma empresa não pode ser espaço de si própria.' USING ERRCODE = '23514';
  END IF;

  IF NOT public.e_consultoria(NEW.consultoria_id) THEN
    RAISE EXCEPTION 'Espaços de cliente só podem pertencer a uma consultoria (plano Partner).'
      USING ERRCODE = '23514';
  END IF;

  IF EXISTS (SELECT 1 FROM public.empresas WHERE consultoria_id = NEW.id) THEN
    RAISE EXCEPTION 'Uma consultoria com espaços não pode virar espaço de outra.' USING ERRCODE = '23514';
  END IF;

  RETURN NEW;
END;
$function$;

DROP TRIGGER IF EXISTS trg_empresas_consultoria_valida ON public.empresas;
CREATE TRIGGER trg_empresas_consultoria_valida
  BEFORE INSERT OR UPDATE OF consultoria_id ON public.empresas
  FOR EACH ROW EXECUTE FUNCTION public.empresas_consultoria_valida();

-- A guarda dos campos comerciais passa a cobrir também a ligação à consultoria.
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
  OR NEW.consultoria_id          IS DISTINCT FROM OLD.consultoria_id
  OR NEW.limite_espacos_cliente  IS DISTINCT FROM OLD.limite_espacos_cliente
  OR NEW.espaco_arquivado_em     IS DISTINCT FROM OLD.espaco_arquivado_em
  -- Suspensão: é o que check_trial_expiration e a equipa Akuris mudam; o cliente não.
  OR NEW.ativo                   IS DISTINCT FROM OLD.ativo
  THEN
    RAISE EXCEPTION 'Plano, créditos, licença, suspensão e ligação à consultoria só podem ser alterados pela equipa Akuris.'
      USING ERRCODE = '42501';
  END IF;

  RETURN NEW;
END;
$function$;

-- ── Quem da consultoria entra em que espaço ────────────────────────────────
CREATE TABLE IF NOT EXISTS public.consultoria_acessos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  empresa_id uuid NOT NULL REFERENCES public.empresas(id) ON DELETE CASCADE,
  role public.user_role NOT NULL,
  permission_profile_id uuid REFERENCES public.permission_profiles(id) ON DELETE SET NULL,
  concedido_por uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT consultoria_acessos_unico UNIQUE (user_id, empresa_id),
  CONSTRAINT consultoria_acessos_sem_super_admin CHECK (role <> 'super_admin')
);

CREATE INDEX IF NOT EXISTS idx_consultoria_acessos_empresa ON public.consultoria_acessos(empresa_id);

COMMENT ON TABLE public.consultoria_acessos IS
  'Consultores com acesso a um espaço de cliente, com o papel e o perfil de permissão que têm lá dentro. '
  'Os admins da consultoria têm acesso implícito a todos os espaços. Só as RPCs da consultoria escrevem aqui.';

ALTER TABLE public.consultoria_acessos ENABLE ROW LEVEL SECURITY;
REVOKE INSERT, UPDATE, DELETE ON public.consultoria_acessos FROM authenticated, anon;

DROP POLICY IF EXISTS "Consultor ve os proprios acessos e o admin os da consultoria" ON public.consultoria_acessos;
CREATE POLICY "Consultor ve os proprios acessos e o admin os da consultoria" ON public.consultoria_acessos
  FOR SELECT TO authenticated
  USING (
    user_id = auth.uid()
    OR (public.is_admin() AND public.empresa_pagadora(empresa_id) = public.get_user_empresa_id())
  );

DROP POLICY IF EXISTS "Require valid MFA session" ON public.consultoria_acessos;
CREATE POLICY "Require valid MFA session" ON public.consultoria_acessos
  AS RESTRICTIVE FOR ALL TO authenticated
  USING (public.has_valid_mfa_session())
  WITH CHECK (public.has_valid_mfa_session());

-- ── Guardas ────────────────────────────────────────────────────────────────
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.planos WHERE codigo = 'partner' AND permite_espacos_cliente) THEN
    RAISE EXCEPTION 'consultoria: plano Partner em falta';
  END IF;
  IF EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'consultoria_acessos' AND cmd IN ('INSERT', 'UPDATE', 'DELETE')) THEN
    RAISE EXCEPTION 'consultoria: consultoria_acessos não pode ter políticas de escrita';
  END IF;
  IF (SELECT prosecdef FROM pg_proc WHERE oid = 'public.empresas_campos_comerciais_so_akuris()'::regprocedure) THEN
    RAISE EXCEPTION 'empresas: a guarda dos campos comerciais não pode ser SECURITY DEFINER';
  END IF;
  RAISE NOTICE 'consultoria: plano Partner, espaços de cliente e acessos';
END $$;
