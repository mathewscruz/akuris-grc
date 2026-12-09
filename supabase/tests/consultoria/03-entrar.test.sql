-- Entrar e sair de um espaço de cliente.

-- Dar ao perfil padrão de E1 um módulo, e ao consC (em casa) outro, para ver as permissões trocarem.
INSERT INTO public.permission_profile_modules (profile_id, module_id, can_access, can_read, can_create, can_update, can_delete)
SELECT 'c0000000-0000-4000-8000-0000000001e1', id, true, true, true, true, false
FROM public.system_modules ORDER BY name LIMIT 1;
INSERT INTO public.user_module_permissions (user_id, module_id, can_access, can_read, can_create, can_update, can_delete)
SELECT 'c0000000-0000-4000-8000-0000000000a2', id, true, true, false, false, false
FROM public.system_modules ORDER BY name DESC LIMIT 2;
INSERT INTO public.user_roles (user_id, role) VALUES ('c0000000-0000-4000-8000-0000000000a1', 'admin');

-- ── consC entra no E1 (tem acesso, papel user) ─────────────────────────────
SELECT pg_temp.como('c0000000-0000-4000-8000-0000000000a2');
SELECT pg_temp.verifica(
  (public.entrar_empresa('c0000000-0000-4000-8000-000000000011') ->> 'empresa_id') = 'c0000000-0000-4000-8000-000000000011',
  'entrar_empresa devolve a empresa em que se entrou');
SELECT pg_temp.verifica(public.get_user_empresa_id() = 'c0000000-0000-4000-8000-000000000011',
  'depois de entrar, a RLS vê o consC como utilizador do E1');
SELECT pg_temp.verifica((SELECT count(*) FROM public.empresas WHERE id = 'c0000000-0000-4000-8000-000000000001') = 0,
  'dentro do E1, o consC já não vê a consultoria');
SELECT pg_temp.verifica((SELECT count(*) FROM public.empresas WHERE id = 'c0000000-0000-4000-8000-000000000011') = 1,
  'dentro do E1, o consC vê o E1');
RESET ROLE;
SELECT pg_temp.verifica(
  (SELECT role = 'user' AND permission_profile_id = 'c0000000-0000-4000-8000-0000000001e1'
          AND empresa_origem_id = 'c0000000-0000-4000-8000-000000000001'
   FROM public.profiles WHERE user_id = 'c0000000-0000-4000-8000-0000000000a2'),
  'papel e perfil de permissão do espaço aplicados; origem guardada');
SELECT pg_temp.verifica(
  (SELECT count(*) FROM public.user_module_permissions WHERE user_id = 'c0000000-0000-4000-8000-0000000000a2') = 1,
  'permissões de módulo passam a ser as do perfil do espaço');

-- Sem acesso, noutra consultoria ou B2B: recusado.
SELECT pg_temp.como('c0000000-0000-4000-8000-0000000000a2');
SELECT pg_temp.deve_falhar($$SELECT public.entrar_empresa('c0000000-0000-4000-8000-000000000012')$$, 'consC entra no E2 sem acesso');
SELECT pg_temp.deve_falhar($$SELECT public.entrar_empresa('d0000000-0000-4000-8000-000000000011')$$, 'consC entra num espaço de outra consultoria');
SELECT pg_temp.deve_falhar($$SELECT public.entrar_empresa('b0000000-0000-4000-8000-000000000001')$$, 'consC entra numa empresa B2B');
SELECT pg_temp.deve_falhar($$SELECT public.entrar_empresa('d0000000-0000-4000-8000-000000000001')$$, 'consC entra noutra consultoria');

-- Volta à casa: tudo como estava.
SELECT public.entrar_empresa('c0000000-0000-4000-8000-000000000001');
RESET ROLE;
SELECT pg_temp.verifica(
  (SELECT empresa_id = 'c0000000-0000-4000-8000-000000000001' AND role = 'user' AND permission_profile_id IS NULL
          AND empresa_origem_id IS NULL AND role_origem IS NULL
   FROM public.profiles WHERE user_id = 'c0000000-0000-4000-8000-0000000000a2'),
  'ao voltar, empresa, papel e perfil originais repostos e origem limpa');
SELECT pg_temp.verifica(
  (SELECT count(*) FROM public.user_module_permissions WHERE user_id = 'c0000000-0000-4000-8000-0000000000a2') = 2,
  'ao voltar, as permissões de módulo de casa são repostas');

-- ── adminC entra no E2 sem linha de acesso (acesso implícito de admin) ─────
SELECT pg_temp.como('c0000000-0000-4000-8000-0000000000a1');
SELECT public.entrar_empresa('c0000000-0000-4000-8000-000000000012');
RESET ROLE;
SELECT pg_temp.verifica(
  (SELECT role = 'admin' AND permission_profile_id = 'c0000000-0000-4000-8000-0000000001e2'
   FROM public.profiles WHERE user_id = 'c0000000-0000-4000-8000-0000000000a1'),
  'admin da consultoria entra como admin com o perfil padrão do espaço');
SELECT pg_temp.verifica(
  public.has_role('c0000000-0000-4000-8000-0000000000a1', 'admin'),
  'user_roles acompanha o papel no espaço');
-- Passa diretamente de E2 para E1 e volta: a origem continua a ser a casa.
SELECT pg_temp.como('c0000000-0000-4000-8000-0000000000a1');
SELECT public.entrar_empresa('c0000000-0000-4000-8000-000000000011');
SELECT public.entrar_empresa('c0000000-0000-4000-8000-000000000001');
RESET ROLE;
SELECT pg_temp.verifica(
  (SELECT empresa_id = 'c0000000-0000-4000-8000-000000000001' AND role = 'admin' AND empresa_origem_id IS NULL
   FROM public.profiles WHERE user_id = 'c0000000-0000-4000-8000-0000000000a1'),
  'E2 → E1 → casa repõe a casa original');

-- ── Espaço arquivado: ninguém entra ────────────────────────────────────────
UPDATE public.empresas SET espaco_arquivado_em = now() WHERE id = 'c0000000-0000-4000-8000-000000000011';
SELECT pg_temp.como('c0000000-0000-4000-8000-0000000000a2');
SELECT pg_temp.deve_falhar($$SELECT public.entrar_empresa('c0000000-0000-4000-8000-000000000011')$$, 'entrar num espaço arquivado');
RESET ROLE;
UPDATE public.empresas SET espaco_arquivado_em = NULL WHERE id = 'c0000000-0000-4000-8000-000000000011';

-- ── Ninguém muda de empresa por UPDATE direto ──────────────────────────────
SELECT pg_temp.como('c0000000-0000-4000-8000-0000000000a2');
SELECT pg_temp.deve_falhar(
  $$UPDATE public.profiles SET empresa_id = 'c0000000-0000-4000-8000-000000000011'
    WHERE user_id = 'c0000000-0000-4000-8000-0000000000a2'$$, 'consC muda de empresa sem a RPC');
RESET ROLE;
SELECT pg_temp.como('b0000000-0000-4000-8000-0000000000a1');  -- adminB tenta mover o userB para C
DO $$ BEGIN
  UPDATE public.profiles SET empresa_id = 'c0000000-0000-4000-8000-000000000001'
  WHERE user_id = 'b0000000-0000-4000-8000-0000000000a2';
EXCEPTION WHEN OTHERS THEN NULL;
END $$;
RESET ROLE;
SELECT pg_temp.verifica(
  (SELECT empresa_id FROM public.profiles WHERE user_id = 'b0000000-0000-4000-8000-0000000000a2')
    = 'b0000000-0000-4000-8000-000000000001',
  'admin de cliente não move um utilizador para outra empresa');

-- ── Auditoria: cada troca deixa rasto ──────────────────────────────────────
SELECT pg_temp.verifica(
  (SELECT count(*) FROM public.audit_logs WHERE action = 'entrar_empresa'
     AND user_id IN ('c0000000-0000-4000-8000-0000000000a1', 'c0000000-0000-4000-8000-0000000000a2')) = 5,
  'cada troca bem-sucedida fica em audit_logs');
