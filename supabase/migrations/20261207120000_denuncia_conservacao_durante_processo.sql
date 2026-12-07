-- A denúncia não pode ser apagada enquanto houver processo sobre ela.
--
-- A Lei n.º 93/2021 (art. 20.º) manda conservar o registo das denúncias
-- durante pelo menos cinco anos E, independentemente desse prazo, durante a
-- pendência de processos judiciais ou administrativos referentes à denúncia.
--
-- O expurgo cumpria só a primeira metade: passados `retencao_meses` desde a
-- conclusão, a denúncia saía — com anexos, mensagens e trilha — mesmo que
-- houvesse um processo em tribunal a pedir exactamente essa prova. Apagar
-- nesse momento é destruir prova pendente.
--
-- Passa a haver uma suspensão por denúncia, decidida pelo comité, com motivo
-- e autor. Enquanto estiver ligada, nenhuma das três funções do expurgo
-- (a que apaga, a que lista os ficheiros, a que prevê) toca nesse caso.

ALTER TABLE public.denuncias
  ADD COLUMN IF NOT EXISTS conservacao_suspensa boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS conservacao_motivo text,
  ADD COLUMN IF NOT EXISTS conservacao_suspensa_em timestamptz,
  ADD COLUMN IF NOT EXISTS conservacao_suspensa_por uuid;

COMMENT ON COLUMN public.denuncias.conservacao_suspensa IS
  'Verdadeiro enquanto houver processo judicial ou administrativo sobre a '
  'denúncia (Lei n.º 93/2021, art. 20.º): o expurgo por retenção não a apaga.';

/* Quem suspende tem de dizer porquê — é o que a auditoria vai perguntar. */
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'denuncias_conservacao_motivo_check'
  ) THEN
    ALTER TABLE public.denuncias
      ADD CONSTRAINT denuncias_conservacao_motivo_check
      CHECK (NOT conservacao_suspensa OR nullif(btrim(conservacao_motivo), '') IS NOT NULL);
  END IF;
END $$;

CREATE OR REPLACE FUNCTION public.expurgar_denuncias_vencidas()
RETURNS TABLE(empresa_id uuid, apagadas integer)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public', 'pg_temp'
AS $function$
DECLARE
  r record;
  v_apagadas integer;
BEGIN
  FOR r IN
    SELECT c.empresa_id, c.retencao_meses
    FROM public.denuncias_configuracoes c
    WHERE c.retencao_meses IS NOT NULL AND c.retencao_meses > 0
  LOOP
    WITH alvo AS (
      SELECT d.id FROM public.denuncias d
      WHERE d.empresa_id = r.empresa_id
        AND d.status IN ('resolvida', 'arquivada')
        AND d.data_conclusao IS NOT NULL
        AND d.data_conclusao < now() - make_interval(months => r.retencao_meses)
        AND NOT d.conservacao_suspensa
    ), removidas AS (
      DELETE FROM public.denuncias d USING alvo
      WHERE d.id = alvo.id
      RETURNING d.id
    )
    SELECT count(*) INTO v_apagadas FROM removidas;

    IF v_apagadas > 0 THEN
      empresa_id := r.empresa_id;
      apagadas := v_apagadas;
      RETURN NEXT;
    END IF;
  END LOOP;
END $function$;

CREATE OR REPLACE FUNCTION public.denuncias_vencidas_com_ficheiros()
RETURNS TABLE(denuncia_id uuid, caminhos text[])
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public', 'pg_temp'
AS $function$
  SELECT d.id,
         COALESCE(array_agg(a.arquivo_url) FILTER (WHERE a.arquivo_url IS NOT NULL), '{}')
  FROM public.denuncias d
  JOIN public.denuncias_configuracoes c ON c.empresa_id = d.empresa_id
  LEFT JOIN public.denuncias_anexos a ON a.denuncia_id = d.id
  WHERE c.retencao_meses IS NOT NULL AND c.retencao_meses > 0
    AND d.status IN ('resolvida', 'arquivada')
    AND d.data_conclusao IS NOT NULL
    AND d.data_conclusao < now() - make_interval(months => c.retencao_meses)
    AND NOT d.conservacao_suspensa
  GROUP BY d.id;
$function$;

CREATE OR REPLACE FUNCTION public.prever_expurgo_denuncias()
RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER
SET search_path TO 'public', 'pg_temp' AS $$
  SELECT jsonb_build_object(
    'denuncias_elegiveis', (SELECT count(*) FROM public.denuncias d
      JOIN public.denuncias_configuracoes c ON c.empresa_id = d.empresa_id
      WHERE c.retencao_meses > 0 AND d.status IN ('resolvida', 'arquivada')
        AND d.data_conclusao IS NOT NULL
        AND d.data_conclusao < now() - make_interval(months => c.retencao_meses)
        AND NOT d.conservacao_suspensa),
    'denuncias_suspensas', (SELECT count(*) FROM public.denuncias d WHERE d.conservacao_suspensa),
    'ficheiros_pendentes', (SELECT count(*) FROM public.denuncias_ficheiros_por_apagar WHERE apagado_em IS NULL),
    'ficheiros_com_falhas', (SELECT count(*) FROM public.denuncias_ficheiros_por_apagar WHERE apagado_em IS NULL AND tentativas >= 5)
  );
$$;

REVOKE ALL ON FUNCTION public.expurgar_denuncias_vencidas() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.denuncias_vencidas_com_ficheiros() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.prever_expurgo_denuncias() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.expurgar_denuncias_vencidas() TO service_role;
GRANT EXECUTE ON FUNCTION public.denuncias_vencidas_com_ficheiros() TO service_role;
GRANT EXECUTE ON FUNCTION public.prever_expurgo_denuncias() TO service_role;

-- Guarda: nenhuma das três funções pode voltar a ignorar a suspensão.
DO $$
DECLARE
  v_sem integer;
BEGIN
  SELECT count(*) INTO v_sem
  FROM pg_proc p
  JOIN pg_namespace n ON n.oid = p.pronamespace
  WHERE n.nspname = 'public'
    AND p.proname IN ('expurgar_denuncias_vencidas', 'denuncias_vencidas_com_ficheiros', 'prever_expurgo_denuncias')
    AND pg_get_functiondef(p.oid) NOT LIKE '%conservacao_suspensa%';
  IF v_sem > 0 THEN
    RAISE EXCEPTION 'canal: % função(ões) do expurgo ignoram a suspensão de conservação', v_sem;
  END IF;
  RAISE NOTICE 'canal: conservação suspensa durante processo, respeitada pelo expurgo';
END $$;
