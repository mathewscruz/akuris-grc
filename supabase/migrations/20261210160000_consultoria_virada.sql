-- Modo Consultoria (7/7) — a virada: um espaço de cliente vira conta B2B.
--
-- Só a equipa Akuris (super-admin) a faz. O cliente leva todos os dados; a
-- consultoria deixa de o ver na hora (acessos apagados, quem lá estiver volta à
-- casa, avisos deixam de lhe ir). Os nomes dos consultores ficam nos registos
-- como histórico. O primeiro admin do cliente é criado a seguir, pela UI, com o
-- fluxo de criação de utilizador que já existe.

CREATE OR REPLACE FUNCTION public.akuris_virar_espaco(p_espaco uuid, p_plano_id uuid, p_status_licenca text)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public', 'pg_temp'
AS $function$
DECLARE
  v_consultoria uuid;
  v_user uuid;
BEGIN
  IF auth.uid() IS NULL OR NOT public.has_valid_mfa_session() OR NOT public.is_super_admin() THEN
    RAISE EXCEPTION 'Só a equipa Akuris faz a virada de um cliente.' USING ERRCODE = '42501';
  END IF;

  SELECT consultoria_id INTO v_consultoria FROM public.empresas WHERE id = p_espaco FOR UPDATE;
  IF v_consultoria IS NULL THEN
    RAISE EXCEPTION 'Esta empresa não é um espaço de cliente.' USING ERRCODE = '22023';
  END IF;
  IF p_status_licenca NOT IN ('trial', 'em_operacao') THEN
    RAISE EXCEPTION 'LICENCA_INVALIDA' USING ERRCODE = '22023';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM public.planos WHERE id = p_plano_id AND NOT permite_espacos_cliente) THEN
    RAISE EXCEPTION 'Escolha um plano de conta própria (não Partner).' USING ERRCODE = '22023';
  END IF;

  -- Quem da consultoria estiver lá dentro volta à casa, ANTES de perder o acesso.
  FOR v_user IN SELECT user_id FROM public.profiles WHERE empresa_id = p_espaco AND empresa_origem_id IS NOT NULL LOOP
    PERFORM public.devolver_a_casa(v_user);
  END LOOP;

  DELETE FROM public.consultoria_acessos WHERE empresa_id = p_espaco;
  -- A comissão de denúncias do espaço era gente da consultoria: sai toda. O primeiro
  -- admin do cliente entra nela ao ser criado (trigger de semear a comissão vazia).
  DELETE FROM public.denuncias_comite WHERE empresa_id = p_espaco;

  UPDATE public.empresas
     SET consultoria_id = NULL,
         espaco_arquivado_em = NULL,
         plano_id = p_plano_id,
         status_licenca = p_status_licenca,
         ativo = true,
         creditos_consumidos = 0,
         data_inicio_ciclo = now(),
         data_inicio_trial = CASE WHEN p_status_licenca = 'trial' THEN now() ELSE NULL END,
         data_inicio_assinatura = CASE WHEN p_status_licenca = 'em_operacao' THEN now() ELSE NULL END,
         data_fim_assinatura = NULL
   WHERE id = p_espaco;

  INSERT INTO public.audit_logs (user_id, empresa_id, table_name, record_id, action, old_values, new_values)
  VALUES (auth.uid(), p_espaco, 'empresas', p_espaco, 'akuris_virar_espaco',
          jsonb_build_object('consultoria_id', v_consultoria),
          jsonb_build_object('plano_id', p_plano_id, 'status_licenca', p_status_licenca));
END;
$function$;

REVOKE EXECUTE ON FUNCTION public.akuris_virar_espaco(uuid, uuid, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.akuris_virar_espaco(uuid, uuid, text) TO authenticated;

DO $$
BEGIN
  IF to_regprocedure('public.akuris_virar_espaco(uuid, uuid, text)') IS NULL THEN
    RAISE EXCEPTION 'consultoria: virada em falta';
  END IF;
  RAISE NOTICE 'consultoria: virada de espaço para conta própria';
END $$;
