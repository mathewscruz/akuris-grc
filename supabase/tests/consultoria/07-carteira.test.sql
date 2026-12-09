-- A consultoria gere a sua carteira: criar espaços, equipa, arquivar, exportar, ver indicadores.

-- ── Criar espaço respeita o limite (C tem limite 2 e já tem E1, E2) ─────────
SELECT pg_temp.como('c0000000-0000-4000-8000-0000000000a1');
DO $$ BEGIN
  PERFORM public.consultoria_criar_espaco('Cliente E3', 'BR', 'BRL');
  RAISE EXCEPTION 'FALHOU: criou um 3.º espaço com limite 2';
EXCEPTION WHEN OTHERS THEN
  IF SQLERRM NOT LIKE '%LIMITE_DE_ESPACOS%' THEN RAISE; END IF;
END $$;
RESET ROLE;

-- Arquivar o E2 liberta a vaga.
SELECT pg_temp.como('c0000000-0000-4000-8000-0000000000a1');
SELECT public.consultoria_arquivar_espaco('c0000000-0000-4000-8000-000000000012');
CREATE TEMP TABLE novo AS SELECT public.consultoria_criar_espaco('Cliente E3', 'PT_EU', 'EUR') AS id;
RESET ROLE;
SELECT pg_temp.verifica(
  (SELECT consultoria_id = 'c0000000-0000-4000-8000-000000000001' AND moeda = 'EUR' AND jurisdicao = 'PT_EU'
          AND plano_id = (SELECT id FROM public.planos WHERE codigo = 'partner')
          AND status_licenca = 'em_operacao' AND ativo
   FROM public.empresas WHERE id = (SELECT id FROM novo)),
  'o espaço novo nasce pendurado na consultoria, com o plano e a licença dela');
SELECT pg_temp.verifica(
  EXISTS (SELECT 1 FROM public.denuncias_configuracoes WHERE empresa_id = (SELECT id FROM novo)),
  'o espaço novo já tem canal de denúncia provisionado');
SELECT pg_temp.verifica(
  (SELECT count(*) FROM public.audit_logs WHERE action IN ('consultoria_criar_espaco', 'consultoria_arquivar_espaco')) = 2,
  'criar e arquivar ficam na auditoria');

-- Reativar com o limite cheio é recusado.
SELECT pg_temp.como('c0000000-0000-4000-8000-0000000000a1');
SELECT pg_temp.deve_falhar($$SELECT public.consultoria_reativar_espaco('c0000000-0000-4000-8000-000000000012')$$,
  'reativar com o limite cheio');
RESET ROLE;

-- Quem não é admin da consultoria, ou não está em casa, não gere.
SELECT pg_temp.como('c0000000-0000-4000-8000-0000000000a2');  -- consC
SELECT pg_temp.deve_falhar($$SELECT public.consultoria_criar_espaco('X', 'BR', 'BRL')$$, 'consultor não-admin cria espaço');
SELECT pg_temp.deve_falhar($$SELECT public.consultoria_arquivar_espaco('c0000000-0000-4000-8000-000000000011')$$, 'consultor não-admin arquiva');
RESET ROLE;
SELECT pg_temp.como('c0000000-0000-4000-8000-0000000000a1');
SELECT public.entrar_empresa('c0000000-0000-4000-8000-000000000011');
SELECT pg_temp.deve_falhar($$SELECT public.consultoria_criar_espaco('X', 'BR', 'BRL')$$, 'admin dentro de um espaço cria espaço');
SELECT public.entrar_empresa('c0000000-0000-4000-8000-000000000001');
RESET ROLE;
SELECT pg_temp.como('b0000000-0000-4000-8000-0000000000a1');
SELECT pg_temp.deve_falhar($$SELECT public.consultoria_criar_espaco('X', 'BR', 'BRL')$$, 'empresa B2B cria espaço');
RESET ROLE;

-- ── Equipa por cliente ──────────────────────────────────────────────────────
SELECT pg_temp.como('c0000000-0000-4000-8000-0000000000a1');
SELECT pg_temp.deve_falhar(
  $$SELECT public.consultoria_definir_acesso('d0000000-0000-4000-8000-0000000000a1', 'c0000000-0000-4000-8000-000000000011', 'user', 'c0000000-0000-4000-8000-0000000001c1')$$,
  'dar acesso a alguém de outra consultoria');
SELECT pg_temp.deve_falhar(
  $$SELECT public.consultoria_definir_acesso('c0000000-0000-4000-8000-0000000000a2', 'd0000000-0000-4000-8000-000000000011', 'user', 'c0000000-0000-4000-8000-0000000001c1')$$,
  'dar acesso a um espaço de outra consultoria');
SELECT pg_temp.deve_falhar(
  $$SELECT public.consultoria_definir_acesso('c0000000-0000-4000-8000-0000000000a2', 'c0000000-0000-4000-8000-000000000011', 'user', NULL)$$,
  'acesso de consultor sem perfil de permissão');
SELECT public.consultoria_definir_acesso('c0000000-0000-4000-8000-0000000000a2', (SELECT id FROM novo), 'readonly',
  'c0000000-0000-4000-8000-0000000001c1');
RESET ROLE;
SELECT pg_temp.verifica(
  (SELECT role FROM public.consultoria_acessos WHERE user_id = 'c0000000-0000-4000-8000-0000000000a2'
     AND empresa_id = (SELECT id FROM novo)) = 'readonly',
  'acesso definido com o papel pedido');

-- Remover o acesso de quem está lá dentro devolve-o à casa.
SELECT pg_temp.como('c0000000-0000-4000-8000-0000000000a2');
SELECT public.entrar_empresa('c0000000-0000-4000-8000-000000000011');
RESET ROLE;
SELECT pg_temp.como('c0000000-0000-4000-8000-0000000000a1');
SELECT public.consultoria_remover_acesso('c0000000-0000-4000-8000-0000000000a2', 'c0000000-0000-4000-8000-000000000011');
RESET ROLE;
SELECT pg_temp.verifica(
  (SELECT empresa_id FROM public.profiles WHERE user_id = 'c0000000-0000-4000-8000-0000000000a2')
    = 'c0000000-0000-4000-8000-000000000001',
  'consC perdeu o acesso ao E1 e voltou à casa');

-- ── Carteira ────────────────────────────────────────────────────────────────
INSERT INTO public.gap_analysis_score_history (framework_id, empresa_id, score, total_requirements, evaluated_requirements, recorded_at)
SELECT f.id, 'c0000000-0000-4000-8000-000000000011', v.score, 10, 10, v.quando
FROM (SELECT id FROM public.gap_analysis_frameworks ORDER BY id LIMIT 1) f,
     (VALUES (40::numeric, now() - interval '2 days'), (80::numeric, now())) AS v(score, quando);

SELECT pg_temp.como('c0000000-0000-4000-8000-0000000000a1');
SELECT pg_temp.verifica(
  (SELECT count(*) FROM public.consultoria_carteira()) = 3
  AND (SELECT count(*) FROM public.consultoria_carteira() WHERE arquivado) = 1,
  'adminC vê os 3 espaços (um arquivado)');
SELECT pg_temp.verifica(
  (SELECT aderencia_media FROM public.consultoria_carteira() WHERE empresa_id = 'c0000000-0000-4000-8000-000000000011') = 80,
  'a aderência é a do último registo medido');
SELECT pg_temp.verifica(
  (SELECT aderencia_media FROM public.consultoria_carteira() WHERE empresa_id = (SELECT id FROM novo)) IS NULL,
  'sem medição, a aderência fica vazia (nada estimado)');
SELECT pg_temp.verifica(
  NOT EXISTS (SELECT 1 FROM public.consultoria_carteira() WHERE empresa_id::text LIKE 'd0%'),
  'nada da consultoria D');
RESET ROLE;
SELECT pg_temp.como('c0000000-0000-4000-8000-0000000000a2');
SELECT pg_temp.verifica(
  (SELECT array_agg(empresa_id) FROM public.consultoria_carteira()) = ARRAY[(SELECT id FROM novo)],
  'consC só vê os espaços a que tem acesso');
RESET ROLE;
SELECT pg_temp.como('b0000000-0000-4000-8000-0000000000a1');
SELECT pg_temp.verifica((SELECT count(*) FROM public.consultoria_carteira()) = 0, 'empresa B2B não tem carteira');
RESET ROLE;

-- ── Exportação ──────────────────────────────────────────────────────────────
INSERT INTO public.ativos (empresa_id, nome, tipo) VALUES
  ('c0000000-0000-4000-8000-000000000011', 'Servidor do E1', 'servidor'),
  ('c0000000-0000-4000-8000-000000000001', 'Portátil da consultoria', 'notebook');
SELECT pg_temp.como('c0000000-0000-4000-8000-0000000000a1');
CREATE TEMP TABLE export AS SELECT public.consultoria_exportar_espaco('c0000000-0000-4000-8000-000000000011') AS j;
RESET ROLE;
SELECT pg_temp.verifica(
  (SELECT jsonb_array_length(j->'ativos') FROM export) = 1
  AND (SELECT j->'ativos'->0->>'nome' FROM export) = 'Servidor do E1',
  'a exportação traz os ativos do E1');
SELECT pg_temp.verifica(
  NOT EXISTS (SELECT 1 FROM export, jsonb_each(j) t(tabela, linhas), jsonb_array_elements(linhas) l
              WHERE l->>'empresa_id' IS DISTINCT FROM 'c0000000-0000-4000-8000-000000000011'),
  'nenhuma linha exportada é de outra empresa');
SELECT pg_temp.como('d0000000-0000-4000-8000-0000000000a1');
SELECT pg_temp.deve_falhar($$SELECT public.consultoria_exportar_espaco('c0000000-0000-4000-8000-000000000011')$$,
  'outra consultoria exporta um espaço de C');
RESET ROLE;

-- ── Contexto para o seletor de cliente ─────────────────────────────────────
SELECT pg_temp.como('c0000000-0000-4000-8000-0000000000a1');
SELECT pg_temp.verifica(
  (SELECT (c->>'e_consultoria')::boolean AND (c->>'pode_gerir')::boolean AND NOT (c->>'em_espaco')::boolean
          AND c->>'casa_nome' = 'Consultoria C'
   FROM (SELECT public.consultoria_contexto() AS c) x),
  'em casa: consultoria, pode gerir, fora de espaço');
SELECT public.entrar_empresa((SELECT id FROM novo));
SELECT pg_temp.verifica(
  (SELECT (c->>'em_espaco')::boolean AND c->>'casa_nome' = 'Consultoria C' AND c->>'espaco_nome' = 'Cliente E3'
          AND NOT (c->>'pode_gerir')::boolean
   FROM (SELECT public.consultoria_contexto() AS c) x),
  'dentro de um espaço: sabe a casa e o espaço; não gere de lá');
SELECT public.entrar_empresa('c0000000-0000-4000-8000-000000000001');
RESET ROLE;
SELECT pg_temp.como('b0000000-0000-4000-8000-0000000000a1');
SELECT pg_temp.verifica(
  (SELECT NOT (c->>'e_consultoria')::boolean AND NOT (c->>'em_espaco')::boolean
   FROM (SELECT public.consultoria_contexto() AS c) x),
  'empresa B2B: nada de consultoria');
RESET ROLE;

-- O contexto diz quantos clientes ativos há e qual o limite.
SELECT pg_temp.como('c0000000-0000-4000-8000-0000000000a1');
SELECT pg_temp.verifica(
  (SELECT (c->>'limite_espacos')::int = 2 AND (c->>'espacos_ativos')::int = 2 FROM (SELECT public.consultoria_contexto() AS c) x),
  'contexto traz limite e espaços ativos (E1 + E3; E2 arquivado)');
RESET ROLE;
