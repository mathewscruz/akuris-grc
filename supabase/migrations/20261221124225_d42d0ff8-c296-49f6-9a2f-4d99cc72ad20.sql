REVOKE EXECUTE ON FUNCTION public.tg_comite_mantem_gestor() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.tg_denuncia_guarda_papeis() FROM PUBLIC, anon, authenticated;

DO $teste$
DECLARE
  E constant uuid := 'ca3aa4c2-78cf-4886-9868-362f58e5c34c';
  T constant uuid := '822ad9c5-a58b-45e6-ba38-53d94333d2e9';
  P constant uuid := 'f855746d-7612-43e1-af80-6ddec49c232b';
  F constant uuid := '23e9a4d6-9a82-490a-8eac-a6da9703677c';
  X constant uuid := '2a73d281-1221-4508-a907-d6d5636b6ed8';
  v_emp_x uuid;
  v_n integer;
  v_j jsonb;
  falhas text := '';
  feitos integer := 0;
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.denuncias WHERE id = T AND empresa_id = E)
     OR NOT EXISTS (SELECT 1 FROM public.profiles WHERE user_id = X AND ativo) THEN
    RETURN;
  END IF;
  SELECT empresa_id INTO v_emp_x FROM public.profiles WHERE user_id = X;

  BEGIN
    -- Preparação (sem utilizador): F passa a investigador, caso aberto e sem responsável.
    INSERT INTO public.mfa_sessions (user_id, empresa_id, auth_session_id)
    VALUES (P, E, 'teste-papeis'), (F, E, 'teste-papeis'), (X, v_emp_x, 'teste-papeis');
    UPDATE public.denuncias_comite SET papel = 'investigador' WHERE empresa_id = E AND user_id = F;
    UPDATE public.denuncias SET status = 'em_analise', responsavel_id = NULL WHERE id = T;

    IF (SELECT array_agg(d ORDER BY d) FROM public.destinatarios_do_caso(T) d) IS DISTINCT FROM ARRAY[P] THEN
      falhas := falhas || 'avisos sem responsável deviam ir só ao gestor; ';
    END IF;
    feitos := feitos + 1;

    -- 1. Gestor
    PERFORM set_config('request.jwt.claims', json_build_object('sub', P, 'role', 'authenticated', 'session_id', 'teste-papeis')::text, true);
    PERFORM set_config('request.jwt.claim.sub', P::text, true);
    EXECUTE 'SET LOCAL ROLE authenticated';
    SELECT count(*) INTO v_n FROM public.denuncias WHERE id = T;
    IF v_n <> 1 THEN falhas := falhas || 'gestor não vê o caso; '; END IF;
    v_j := public.capacidades_no_caso(T);
    IF NOT ((v_j->>'papel') = 'gestor' AND (v_j->>'decidir')::boolean AND (v_j->>'identidade')::boolean) THEN
      falhas := falhas || 'capacidades do gestor erradas; ';
    END IF;
    IF public.identidade_do_denunciante(T) IS NULL THEN falhas := falhas || 'gestor sem identidade; '; END IF;
    SELECT count(*) INTO v_n FROM storage.objects WHERE bucket_id = 'denuncias-anexos' AND name LIKE E::text || '/' || T::text || '/%';
    IF v_n < 1 THEN falhas := falhas || 'gestor não vê anexos; '; END IF;
    BEGIN
      UPDATE public.denuncias SET responsavel_id = X WHERE id = T;
      falhas := falhas || 'responsável fora do comité foi aceite; ';
    EXCEPTION WHEN check_violation OR insufficient_privilege THEN NULL;
    END;
    feitos := feitos + 5;

    -- 2. Investigador sem atribuição: não vê nada
    PERFORM set_config('request.jwt.claims', json_build_object('sub', F, 'role', 'authenticated', 'session_id', 'teste-papeis')::text, true);
    PERFORM set_config('request.jwt.claim.sub', F::text, true);
    SELECT count(*) INTO v_n FROM public.denuncias WHERE id = T;
    IF v_n <> 0 THEN falhas := falhas || 'investigador não atribuído vê o caso; '; END IF;
    SELECT count(*) INTO v_n FROM public.denuncias_mensagens WHERE denuncia_id = T;
    IF v_n <> 0 THEN falhas := falhas || 'investigador não atribuído vê mensagens; '; END IF;
    SELECT count(*) INTO v_n FROM public.denuncias_anexos WHERE denuncia_id = T;
    IF v_n <> 0 THEN falhas := falhas || 'investigador não atribuído vê anexos; '; END IF;
    SELECT count(*) INTO v_n FROM storage.objects WHERE bucket_id = 'denuncias-anexos' AND name LIKE E::text || '/' || T::text || '/%';
    IF v_n <> 0 THEN falhas := falhas || 'investigador não atribuído vê ficheiros; '; END IF;
    IF public.identidade_do_denunciante(T) IS NOT NULL THEN falhas := falhas || 'investigador vê identidade; '; END IF;
    feitos := feitos + 5;

    -- 3. Outra empresa: nada
    PERFORM set_config('request.jwt.claims', json_build_object('sub', X, 'role', 'authenticated', 'session_id', 'teste-papeis')::text, true);
    PERFORM set_config('request.jwt.claim.sub', X::text, true);
    SELECT count(*) INTO v_n FROM public.denuncias WHERE empresa_id = E;
    IF v_n <> 0 THEN falhas := falhas || 'outra empresa vê casos; '; END IF;
    SELECT count(*) INTO v_n FROM public.denuncias_mensagens WHERE denuncia_id = T;
    IF v_n <> 0 THEN falhas := falhas || 'outra empresa vê mensagens; '; END IF;
    IF (public.capacidades_no_caso(T)->>'ver')::boolean THEN falhas := falhas || 'outra empresa com capacidade de ver; '; END IF;
    feitos := feitos + 3;

    -- 4. Gestor atribui o investigador
    PERFORM set_config('request.jwt.claims', json_build_object('sub', P, 'role', 'authenticated', 'session_id', 'teste-papeis')::text, true);
    PERFORM set_config('request.jwt.claim.sub', P::text, true);
    UPDATE public.denuncias SET responsavel_id = F WHERE id = T;
    GET DIAGNOSTICS v_n = ROW_COUNT;
    IF v_n <> 1 THEN falhas := falhas || 'gestor não conseguiu atribuir; '; END IF;
    feitos := feitos + 1;

    -- 5. Investigador atribuído: vê e trata, não decide
    PERFORM set_config('request.jwt.claims', json_build_object('sub', F, 'role', 'authenticated', 'session_id', 'teste-papeis')::text, true);
    PERFORM set_config('request.jwt.claim.sub', F::text, true);
    SELECT count(*) INTO v_n FROM public.denuncias WHERE id = T;
    IF v_n <> 1 THEN falhas := falhas || 'investigador atribuído não vê o caso; '; END IF;
    SELECT count(*) INTO v_n FROM public.denuncias_mensagens WHERE denuncia_id = T;
    IF v_n < 1 THEN falhas := falhas || 'investigador atribuído não vê mensagens; '; END IF;
    SELECT count(*) INTO v_n FROM storage.objects WHERE bucket_id = 'denuncias-anexos' AND name LIKE E::text || '/' || T::text || '/%';
    IF v_n < 1 THEN falhas := falhas || 'investigador atribuído não vê ficheiros; '; END IF;
    IF public.identidade_do_denunciante(T) IS NOT NULL THEN falhas := falhas || 'investigador atribuído vê identidade; '; END IF;
    v_j := public.capacidades_no_caso(T);
    IF NOT ((v_j->>'papel') = 'investigador' AND (v_j->>'tratar')::boolean AND NOT (v_j->>'decidir')::boolean AND NOT (v_j->>'identidade')::boolean) THEN
      falhas := falhas || 'capacidades do investigador erradas; ';
    END IF;
    INSERT INTO public.denuncias_mensagens (denuncia_id, empresa_id, autor_tipo, autor_id, mensagem)
    VALUES (T, E, 'comite', F, 'teste de papéis');
    UPDATE public.denuncias SET status = 'em_investigacao' WHERE id = T;
    GET DIAGNOSTICS v_n = ROW_COUNT;
    IF v_n <> 1 THEN falhas := falhas || 'investigador não conseguiu avançar a etapa; '; END IF;
    BEGIN
      UPDATE public.denuncias SET status = 'resolvida' WHERE id = T;
      falhas := falhas || 'investigador concluiu o caso; ';
    EXCEPTION WHEN insufficient_privilege THEN NULL;
    END;
    BEGIN
      UPDATE public.denuncias SET responsavel_id = P WHERE id = T;
      falhas := falhas || 'investigador trocou o responsável; ';
    EXCEPTION WHEN insufficient_privilege THEN NULL;
    END;
    BEGIN
      UPDATE public.denuncias SET conservacao_suspensa = true, conservacao_motivo = 'teste' WHERE id = T;
      falhas := falhas || 'investigador suspendeu a conservação; ';
    EXCEPTION WHEN insufficient_privilege THEN NULL;
    END;
    BEGIN
      INSERT INTO public.denuncias_impedimentos (denuncia_id, user_id, motivo) VALUES (T, P, 'teste');
      falhas := falhas || 'investigador impediu outra pessoa; ';
    EXCEPTION WHEN insufficient_privilege THEN NULL;
    END;
    feitos := feitos + 11;

    EXECUTE 'RESET ROLE';
    IF (SELECT array_agg(d ORDER BY d) FROM public.destinatarios_do_caso(T) d)
       IS DISTINCT FROM (SELECT array_agg(u ORDER BY u) FROM unnest(ARRAY[P, F]) u) THEN
      falhas := falhas || 'avisos com responsável deviam ir ao gestor e ao responsável; ';
    END IF;
    feitos := feitos + 1;
    EXECUTE 'SET LOCAL ROLE authenticated';

    -- 6. Gestor conclui; para o investigador o caso fica só de leitura
    PERFORM set_config('request.jwt.claims', json_build_object('sub', P, 'role', 'authenticated', 'session_id', 'teste-papeis')::text, true);
    PERFORM set_config('request.jwt.claim.sub', P::text, true);
    UPDATE public.denuncias SET status = 'resolvida' WHERE id = T;
    GET DIAGNOSTICS v_n = ROW_COUNT;
    IF v_n <> 1 THEN falhas := falhas || 'gestor não conseguiu concluir; '; END IF;
    INSERT INTO public.denuncias_movimentacoes (denuncia_id, acao, status_anterior, status_novo)
    VALUES (T, 'status_alterado', 'em_investigacao', 'resolvida');

    PERFORM set_config('request.jwt.claims', json_build_object('sub', F, 'role', 'authenticated', 'session_id', 'teste-papeis')::text, true);
    PERFORM set_config('request.jwt.claim.sub', F::text, true);
    SELECT count(*) INTO v_n FROM public.denuncias WHERE id = T;
    IF v_n <> 1 THEN falhas := falhas || 'investigador deixou de ver o caso encerrado; '; END IF;
    UPDATE public.denuncias SET titulo = titulo || ' x' WHERE id = T;
    GET DIAGNOSTICS v_n = ROW_COUNT;
    IF v_n <> 0 THEN falhas := falhas || 'investigador alterou caso encerrado; '; END IF;
    BEGIN
      INSERT INTO public.denuncias_mensagens (denuncia_id, empresa_id, autor_tipo, autor_id, mensagem)
      VALUES (T, E, 'comite', F, 'não devia entrar');
      falhas := falhas || 'investigador escreveu em caso encerrado; ';
    EXCEPTION WHEN insufficient_privilege THEN NULL;
    END;
    feitos := feitos + 4;

    -- 7. Gestor reabre; investigador declara impedimento e perde o acesso
    PERFORM set_config('request.jwt.claims', json_build_object('sub', P, 'role', 'authenticated', 'session_id', 'teste-papeis')::text, true);
    PERFORM set_config('request.jwt.claim.sub', P::text, true);
    UPDATE public.denuncias SET status = 'em_investigacao' WHERE id = T;
    GET DIAGNOSTICS v_n = ROW_COUNT;
    IF v_n <> 1 THEN falhas := falhas || 'gestor não conseguiu reabrir; '; END IF;

    PERFORM set_config('request.jwt.claims', json_build_object('sub', F, 'role', 'authenticated', 'session_id', 'teste-papeis')::text, true);
    PERFORM set_config('request.jwt.claim.sub', F::text, true);
    INSERT INTO public.denuncias_movimentacoes (denuncia_id, acao) VALUES (T, 'impedimento_declarado');
    INSERT INTO public.denuncias_impedimentos (denuncia_id, user_id, motivo) VALUES (T, F, 'teste');
    SELECT count(*) INTO v_n FROM public.denuncias WHERE id = T;
    IF v_n <> 0 THEN falhas := falhas || 'impedido continua a ver o caso; '; END IF;
    DELETE FROM public.denuncias_impedimentos WHERE denuncia_id = T AND user_id = F;
    GET DIAGNOSTICS v_n = ROW_COUNT;
    IF v_n <> 0 THEN falhas := falhas || 'impedido levantou o próprio impedimento; '; END IF;

    PERFORM set_config('request.jwt.claims', json_build_object('sub', P, 'role', 'authenticated', 'session_id', 'teste-papeis')::text, true);
    PERFORM set_config('request.jwt.claim.sub', P::text, true);
    DELETE FROM public.denuncias_impedimentos WHERE denuncia_id = T AND user_id = F;
    GET DIAGNOSTICS v_n = ROW_COUNT;
    IF v_n <> 1 THEN falhas := falhas || 'gestor não levantou o impedimento de outro; '; END IF;
    BEGIN
      DELETE FROM public.denuncias_comite WHERE empresa_id = E AND user_id = P;
      falhas := falhas || 'último gestor foi removido; ';
    EXCEPTION WHEN check_violation THEN NULL;
    END;
    feitos := feitos + 5;

    -- 8. Consultoria leitora: lê, não trata, não vê identidade
    EXECUTE 'RESET ROLE';
    PERFORM set_config('request.jwt.claims', '', true);
    PERFORM set_config('request.jwt.claim.sub', '', true);
    INSERT INTO public.denuncias_consultoria (user_id, empresa_id, papel) VALUES (X, E, 'leitor');
    PERFORM set_config('request.jwt.claims', json_build_object('sub', X, 'role', 'authenticated', 'session_id', 'teste-papeis')::text, true);
    PERFORM set_config('request.jwt.claim.sub', X::text, true);
    EXECUTE 'SET LOCAL ROLE authenticated';
    SELECT count(*) INTO v_n FROM public.denuncias WHERE id = T;
    IF v_n <> 1 THEN falhas := falhas || 'leitor não vê o caso; '; END IF;
    SELECT count(*) INTO v_n FROM storage.objects WHERE bucket_id = 'denuncias-anexos' AND name LIKE E::text || '/' || T::text || '/%';
    IF v_n < 1 THEN falhas := falhas || 'consultoria não abre os anexos do cliente; '; END IF;
    IF public.identidade_do_denunciante(T) IS NOT NULL THEN falhas := falhas || 'leitor vê identidade; '; END IF;
    UPDATE public.denuncias SET titulo = titulo || ' x' WHERE id = T;
    GET DIAGNOSTICS v_n = ROW_COUNT;
    IF v_n <> 0 THEN falhas := falhas || 'leitor alterou o caso; '; END IF;
    BEGIN
      INSERT INTO public.denuncias_mensagens (denuncia_id, empresa_id, autor_tipo, autor_id, mensagem)
      VALUES (T, E, 'comite', X, 'não devia entrar');
      falhas := falhas || 'leitor escreveu mensagem; ';
    EXCEPTION WHEN insufficient_privilege THEN NULL;
    END;
    UPDATE public.denuncias_categorias SET nome = nome WHERE empresa_id = E;
    GET DIAGNOSTICS v_n = ROW_COUNT;
    IF v_n <> 0 THEN falhas := falhas || 'leitor alterou categorias; '; END IF;
    feitos := feitos + 6;

    RAISE EXCEPTION 'FIM_DO_TESTE';
  EXCEPTION WHEN OTHERS THEN
    -- Tudo o que o teste fez é desfeito aqui.
    IF SQLERRM <> 'FIM_DO_TESTE' THEN
      falhas := falhas || 'erro inesperado após ' || feitos || ' verificações: ' || SQLERRM || '; ';
    END IF;
  END;

  EXECUTE 'RESET ROLE';
  PERFORM set_config('request.jwt.claims', '', true);
  PERFORM set_config('request.jwt.claim.sub', '', true);

  IF falhas <> '' THEN
    RAISE EXCEPTION 'Regras do canal reprovadas: %', falhas;
  END IF;
  IF feitos <> 42 THEN
    RAISE EXCEPTION 'Teste incompleto: % de 42 verificações', feitos;
  END IF;
END
$teste$;