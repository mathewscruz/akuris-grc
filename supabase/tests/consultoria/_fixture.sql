-- Fixture partilhada dos testes de consultoria (corre como postgres, dentro de BEGIN … ROLLBACK).
--
-- Empresas e pessoas com ids fixos, para os testes se lerem como frases:
--   B  b0…01  empresa B2B (GRC Manager, 5 créditos gastos)        adminB  b0…a1   userB  b0…a2
--   S  —      super-admin Akuris (vive na empresa B)     super   f0…a1

-- ── Pessoas (auth) ──────────────────────────────────────────────────────────
INSERT INTO auth.users (id, email, raw_user_meta_data) VALUES
  ('b0000000-0000-4000-8000-0000000000a1', 'adminb@teste.invalid', '{"admin_created":"true"}'),
  ('b0000000-0000-4000-8000-0000000000a2', 'userb@teste.invalid',  '{"admin_created":"true"}'),
  ('f0000000-0000-4000-8000-0000000000a1', 'super@teste.invalid',  '{"admin_created":"true"}');

-- ── Empresas ───────────────────────────────────────────────────────────────
INSERT INTO public.empresas (id, nome, plano_id, status_licenca, ativo, creditos_consumidos)
SELECT 'b0000000-0000-4000-8000-000000000001', 'Empresa B', p.id, 'em_operacao', true, 5
FROM public.planos p WHERE p.codigo = 'grc_manager';

-- ── Perfis ─────────────────────────────────────────────────────────────────
INSERT INTO public.profiles (user_id, empresa_id, nome, email, role) VALUES
  ('b0000000-0000-4000-8000-0000000000a1', 'b0000000-0000-4000-8000-000000000001', 'Admin B', 'adminb@teste.invalid', 'admin'),
  ('b0000000-0000-4000-8000-0000000000a2', 'b0000000-0000-4000-8000-000000000001', 'User B',  'userb@teste.invalid',  'user'),
  ('f0000000-0000-4000-8000-0000000000a1', 'b0000000-0000-4000-8000-000000000001', 'Super',   'super@teste.invalid',  'super_admin');

-- ── Sessões MFA válidas (uma por pessoa; o session_id vai nas claims) ──────
INSERT INTO public.mfa_sessions (user_id, empresa_id, verified_at, expires_at, auth_session_id)
SELECT p.user_id, p.empresa_id, now(), now() + interval '1 day', 'sessao-' || p.user_id
FROM public.profiles p
WHERE p.user_id IN ('b0000000-0000-4000-8000-0000000000a1', 'b0000000-0000-4000-8000-0000000000a2',
                    'f0000000-0000-4000-8000-0000000000a1');

-- ── Ajudantes ──────────────────────────────────────────────────────────────
-- pg_temp.como(user): passa a agir como esse utilizador autenticado (com MFA).
-- Para voltar a postgres, o teste faz `RESET ROLE;`.
CREATE FUNCTION pg_temp.como(p_user uuid) RETURNS void LANGUAGE plpgsql AS $$
BEGIN
  PERFORM set_config('request.jwt.claims',
    json_build_object('sub', p_user, 'role', 'authenticated', 'session_id', 'sessao-' || p_user)::text, true);
  PERFORM set_config('role', 'authenticated', true);
END $$;

-- pg_temp.deve_falhar(sql, porque): o SQL tem de dar erro; se correr, o teste falha.
CREATE FUNCTION pg_temp.deve_falhar(p_sql text, p_porque text) RETURNS void LANGUAGE plpgsql AS $$
BEGIN
  BEGIN
    EXECUTE p_sql;
  EXCEPTION WHEN OTHERS THEN
    RETURN;
  END;
  RAISE EXCEPTION 'FALHOU: devia ter sido recusado — %', p_porque;
END $$;

-- pg_temp.verifica(condição, porque)
CREATE FUNCTION pg_temp.verifica(p_ok boolean, p_porque text) RETURNS void LANGUAGE plpgsql AS $$
BEGIN
  IF p_ok IS DISTINCT FROM true THEN RAISE EXCEPTION 'FALHOU: %', p_porque; END IF;
END $$;
