-- O harness em si: funções-base existem e auth.uid() lê as claims do pedido.
DO $$
BEGIN
  IF (SELECT count(*) FROM pg_policies WHERE schemaname = 'public') < 800 THEN
    RAISE EXCEPTION 'FALHOU: esperava >= 800 políticas RLS';
  END IF;
  IF to_regprocedure('public.get_user_empresa_id()') IS NULL
     OR to_regprocedure('public.has_valid_mfa_session()') IS NULL THEN
    RAISE EXCEPTION 'FALHOU: funções-base em falta';
  END IF;
  PERFORM set_config('request.jwt.claims', '{"sub":"00000000-0000-4000-8000-0000000000aa","role":"authenticated"}', true);
  IF auth.uid() <> '00000000-0000-4000-8000-0000000000aa'::uuid THEN
    RAISE EXCEPTION 'FALHOU: auth.uid() não lê request.jwt.claims';
  END IF;
END $$;
