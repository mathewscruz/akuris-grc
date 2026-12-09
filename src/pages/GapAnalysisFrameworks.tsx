import { matchesSearch as matchesText } from '@/lib/search-utils';
import { useState, useEffect, useMemo } from 'react';
import { getCategory, CATEGORIAS_DE_FRAMEWORK } from '@/lib/gap-analysis-tokens';
import { calcularScoreFramework } from '@/lib/gap-score';
import { useReusoFrameworks } from '@/hooks/useReusoFramework';
import { useMaturityTrend } from '@/hooks/useMaturityTrend';
import { useProximoMarcoDaEmpresa } from '@/hooks/useMarcoCertificacao';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { PageHeader } from '@/components/ui/page-header';
import { EmptyState } from '@/components/ui/empty-state';
import { ModuleLoadingSkeleton } from '@/components/ui/module-loading-skeleton';
import { WelcomeHero } from '@/components/gap-analysis/WelcomeHero';
import { FrameworkCatalog } from '@/components/gap-analysis/FrameworkCatalog';
import { CraEntry } from '@/components/regulatory/CraEntry';
import {
  MaturityHero,
  AIRecommendedTile,
  FrameworksComparativo,
  SectionHead,
} from '@/components/gap-analysis/v2';
import type { StackSegment } from '@/components/gap-analysis/v2';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ModuleToolbar } from '@/components/ui/module-toolbar';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/components/AuthProvider';
import { useDebounce } from '@/hooks/useDebounce';
import { logger } from '@/lib/logger';
import { useLanguage } from '@/contexts/LanguageContext';
import { fwDescricao } from "@/lib/gap-i18n";
import { useJurisdicao } from '@/hooks/useJurisdicao';
import type { JurisdicaoCodigo } from '@/lib/jurisdicao';
import { summarizeGaps, isGapCritico, EMPTY_GAP_SUMMARY, type GapSummary } from '@/lib/gap-criticality';
import { IconShield, IconChevronDown, IconIdea as IconSparkle } from '@/components/icons';
import { perfisEmFalta } from '@/lib/queries/usuarios-da-empresa';

interface Framework {
  id: string;
  nome: string;
  versao: string;
  tipo_framework: string;
  descricao?: string;
}

interface FrameworkProgress {
  totalRequirements: number;
  evaluatedRequirements: number;
  conformeCount: number;
  averageScore: number;
  /**
   * O score que este framework teria com todos os gaps CRÍTICOS fechados.
   *
   * Serve para dizer quantos pontos se ganham em vez de quantos gaps há —
   * eram coisas diferentes apresentadas com a mesma palavra.
   */
  scoreSeFechadosCriticos: number;
}

interface StatusCounts {
  conforme: number;
  parcial: number;
  nao_conforme: number;
  nao_aplicavel: number;
  nao_avaliado: number;
}

const SUGGESTED_NAMES = ['ISO 27001', 'ISO/IEC 27001', 'LGPD', 'NIST CSF 2.0', 'NIST CSF'];

/**
 * Ordem de relevância por jurisdição de proteção de dados. Nenhum framework é
 * removido do catálogo — muda apenas a ordem em "Recomendados para a empresa".
 */
const PRIORIDADE_POR_JURISDICAO: Record<JurisdicaoCodigo, string[]> = {
  BR: ['LGPD', 'ISO 27001', 'ISO/IEC 27001', 'NIST CSF 2.0', 'NIST CSF', 'ISO/IEC 27701'],
  PT_EU: ['RGPD', 'GDPR', 'NIS2', 'ISO/IEC 27701', 'ISO 27701', 'DORA', 'ISO 27001', 'ISO/IEC 27001', 'LGPD'],
  INTL: ['GDPR', 'ISO 27001', 'ISO/IEC 27001', 'NIST CSF 2.0', 'NIST CSF', 'SOC 2', 'ISO/IEC 27701'],
};

function prioridadeJurisdicao(nome: string, codigo: JurisdicaoCodigo): number {
  const lista = PRIORIDADE_POR_JURISDICAO[codigo];
  const alvo = (nome || '').toLowerCase();
  const idx = lista.findIndex((n) => alvo.includes(n.toLowerCase()));
  return idx === -1 ? 0 : (lista.length - idx) * 100;
}

// As pílulas de filtro vêm da mesma lista do catálogo: eram quatro para sete
// grupos, e filtrar por "Riscos" não era sequer oferecido.
const CATEGORY_OPTIONS: { id: string; labelKey: string }[] = [
  { id: 'all', labelKey: 'gapAnalysis.frameworks.category.all' },
  ...CATEGORIAS_DE_FRAMEWORK.map((c) => ({
    id: c,
    labelKey: `gapAnalysis.frameworks.category.${c}`,
  })),
];


function buildSegments(sc: StatusCounts): StackSegment[] {
  return [
    { kind: 'conforme', count: sc.conforme },
    { kind: 'parcial', count: sc.parcial },
    { kind: 'nao_conforme', count: sc.nao_conforme },
    { kind: 'nao_aplicavel', count: sc.nao_aplicavel },
    { kind: 'nao_avaliado', count: sc.nao_avaliado },
  ];
}

export default function GapAnalysisFrameworks() {
  const { t } = useLanguage();
  const { codigo: jurisdicaoCodigo } = useJurisdicao();
  const navigate = useNavigate();
  const { profile } = useAuth();
  const empresaId = profile?.empresa_id;
  const [frameworks, setFrameworks] = useState<Framework[]>([]);
  const [requirementCounts, setRequirementCounts] = useState<Record<string, number>>({});
  const [frameworkProgress, setFrameworkProgress] = useState<Record<string, FrameworkProgress>>({});
  const [frameworkStatusCounts, setFrameworkStatusCounts] = useState<Record<string, StatusCounts>>({});
  const [frameworkGapSummary, setFrameworkGapSummary] = useState<Record<string, GapSummary>>({});
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [showCatalog, setShowCatalog] = useState(false);
  const [catalogOpen, setCatalogOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const debouncedSearch = useDebounce(searchTerm, 250);

  useEffect(() => {
    loadFrameworks();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [empresaId]);

  const loadFrameworks = async () => {
    try {
      setLoading(true);
      setLoadError(false);
      const { data: fws, error: fwError } = await supabase
        .from('gap_analysis_frameworks')
        .select('*')
        .or(`and(empresa_id.is.null,is_template.eq.true),empresa_id.eq.${empresaId}`)
        .order('nome', { ascending: true }).order('id');

      if (fwError) throw fwError;
      setFrameworks(fws || []);

      const frameworkIds = (fws || []).map(fw => fw.id);
      const counts: Record<string, number> = {};
      const progress: Record<string, FrameworkProgress> = {};
      const statusCountsMap: Record<string, StatusCounts> = {};
      const gapSummaryMap: Record<string, GapSummary> = {};

      if (frameworkIds.length > 0) {
        // PostgREST caps queries at 1000 rows by default. Frameworks globais somam >1000 requisitos,
        // então paginamos em lotes para não truncar as contagens.
        const PAGE_SIZE = 1000;
        const fetchAllPaginated = async <T,>(
          builder: () => ReturnType<typeof supabase.from> extends infer _R
            ? ReturnType<ReturnType<typeof supabase.from>['select']>
            : never,
        ): Promise<{ data: T[]; error: unknown }> => {
          const acc: T[] = [];
          let from = 0;
          // eslint-disable-next-line no-constant-condition
          while (true) {
            const { data, error } = await (builder() as any).range(from, from + PAGE_SIZE - 1);
            if (error) return { data: acc, error };
            const batch = (data as T[]) || [];
            acc.push(...batch);
            if (batch.length < PAGE_SIZE) break;
            from += PAGE_SIZE;
          }
          return { data: acc, error: null };
        };

        const { data: allRequirements, error: reqError } = await fetchAllPaginated<{ id: string; framework_id: string; peso: number | null }>(
          () =>
            supabase
              .from('gap_analysis_requirements')
              .select('id, framework_id, peso')
              .in('framework_id', frameworkIds).order('id') as any,
        );

        if (reqError) throw reqError;
        if (allRequirements) {
          allRequirements.forEach(req => {
            counts[req.framework_id] = (counts[req.framework_id] || 0) + 1;
          });

          if (empresaId) {
            const pesoPorRequisito = new Map<string, number>(
              allRequirements.map(r => [r.id, Number(r.peso ?? 3)]),
            );

            const { data: allEvaluations, error: evalError } = await fetchAllPaginated<{
              conformity_status: string;
              framework_id: string;
              requirement_id: string;
              prazo_implementacao: string | null;
            }>(() =>
              supabase
                .from('gap_analysis_evaluations')
                .select('conformity_status, framework_id, requirement_id, prazo_implementacao')
                .in('framework_id', frameworkIds)
                .eq('empresa_id', empresaId).order('id') as any,
            );

            // Declaração de Aplicabilidade: o que a empresa tirou do escopo não
            // é lacuna. Sem isto a lista contava como gap um requisito que a
            // própria aba do SoA já mostrava como fora do escopo.
            const { data: soaRows, error: soaError } = await fetchAllPaginated<{ requirement_id: string; aplicavel: boolean }>(
              () =>
                supabase
                  .from('gap_analysis_soa')
                  .select('requirement_id, aplicavel')
                  .in('framework_id', frameworkIds)
                  .eq('empresa_id', empresaId).order('id') as any,
            );
            if (evalError || soaError) throw evalError || soaError;
            const foraDoEscopo = new Set(
              (soaRows || []).filter(s => s.aplicavel === false).map(s => s.requirement_id),
            );

            if (!evalError && allEvaluations) {
            /* O prazo entra no critério de «crítico» (peso alto OU prazo
               vencido), por isso é preciso ao simular o fecho. */
            const prazoPorRequisito = new Map<string, string | null>(
              (allEvaluations || []).map(e => [e.requirement_id, e.prazo_implementacao ?? null]),
            );
              const evalsByFramework = new Map<string, typeof allEvaluations>();
              allEvaluations.forEach(ev => {
                const existing = evalsByFramework.get(ev.framework_id) || [];
                existing.push(ev);
                evalsByFramework.set(ev.framework_id, existing);
              });

              const reqsPorFramework = new Map<string, typeof allRequirements>();
              allRequirements.forEach(r => {
                const lista = reqsPorFramework.get(r.framework_id) || [];
                lista.push(r);
                reqsPorFramework.set(r.framework_id, lista);
              });

              frameworkIds.forEach(fwId => {
                const evals = evalsByFramework.get(fwId) || [];
                const statusPorRequisito = new Map(
                  evals.map(e => [e.requirement_id, e.conformity_status]),
                );

                // Uma conta só, a de `lib/gap-score` — a mesma que o detalhe do
                // framework usa. Antes esta tela somava sem peso e mostrava 50%
                // onde o detalhe mostrava 53% para os mesmos dados.
                const resumo = calcularScoreFramework(
                  (reqsPorFramework.get(fwId) || []).map(r => ({
                    id: r.id,
                    peso: r.peso,
                    conformityStatus: statusPorRequisito.get(r.id),
                    aplicavel: !foraDoEscopo.has(r.id),
                  })),
                );

                const totalReqs = counts[fwId] || 0;

                statusCountsMap[fwId] = {
                  conforme: resumo.conforme,
                  parcial: resumo.parcial,
                  nao_conforme: resumo.naoConforme,
                  nao_aplicavel: resumo.naoAplicaveis,
                  nao_avaliado: resumo.naoAvaliado,
                };

                gapSummaryMap[fwId] = summarizeGaps(
                  evals.filter(e => !foraDoEscopo.has(e.requirement_id)).map(e => ({
                    conformity_status: e.conformity_status,
                    peso: pesoPorRequisito.get(e.requirement_id),
                    prazo_implementacao: e.prazo_implementacao,
                  })),
                );

                /*
                  O MESMO cálculo do score, com os gaps críticos já fechados.
                  É a única forma honesta de responder «quantos pontos ganho
                  se tratar isto»: o score é ponderado pelo peso e restrito
                  ao escopo, por isso o ganho não se deduz da contagem.
                */
                const resumoSeFechados = calcularScoreFramework(
                  (reqsPorFramework.get(fwId) || []).map(r => {
                    const st = statusPorRequisito.get(r.id);
                    const critico = isGapCritico({
                      conformity_status: st,
                      peso: r.peso,
                      prazo_implementacao: prazoPorRequisito.get(r.id),
                    });
                    return {
                      id: r.id,
                      peso: r.peso,
                      conformityStatus: critico ? 'conforme' : st,
                      aplicavel: !foraDoEscopo.has(r.id),
                    };
                  }),
                );

                progress[fwId] = {
                  totalRequirements: resumo.aplicaveis,
                  evaluatedRequirements: resumo.avaliados,
                  conformeCount: resumo.conforme,
                  averageScore: resumo.score,
                  scoreSeFechadosCriticos: resumoSeFechados.score,
                };
              });
            }
          }
        }
      }

      setRequirementCounts(counts);
      setFrameworkProgress(progress);
      setFrameworkStatusCounts(statusCountsMap);
      setFrameworkGapSummary(gapSummaryMap);
    } catch (error) {
      setLoadError(true);
      logger.error('Erro ao carregar frameworks', {
        error: error instanceof Error ? error.message : String(error),
      });
    } finally {
      setLoading(false);
    }
  };

  const { activeFrameworks, availableFrameworks } = useMemo(() => {
    const active: Framework[] = [];
    const available: Framework[] = [];
    frameworks.forEach(fw => {
      const p = frameworkProgress[fw.id];
      if (p && (p.evaluatedRequirements > 0 || (frameworkStatusCounts[fw.id]?.nao_aplicavel ?? 0) > 0)) active.push(fw);
      else available.push(fw);
    });
    return { activeFrameworks: active, availableFrameworks: available };
  }, [frameworks, frameworkProgress, frameworkStatusCounts]);

  const matchesFilters = (fw: Framework) => {
    if (categoryFilter !== 'all' && getCategory(fw.tipo_framework) !== categoryFilter) return false;
    return matchesText(debouncedSearch, fw.nome, fw.tipo_framework, fw.descricao);
  };

  const filteredActiveFrameworks = useMemo(
    () => activeFrameworks.filter(matchesFilters),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [activeFrameworks, debouncedSearch, categoryFilter]
  );

  const filteredAvailableFrameworks = useMemo(
    () => availableFrameworks.filter(matchesFilters),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [availableFrameworks, debouncedSearch, categoryFilter]
  );

  const hasActiveFrameworks = activeFrameworks.length > 0;
  const hasFilters = debouncedSearch.trim() !== '' || categoryFilter !== 'all';

  // Hero data + segmentos globais
  const heroData = useMemo(() => {
    if (!hasActiveFrameworks) return null;

    let totalWeightedScore = 0;
    let totalWeightedSeFechados = 0;
    let totalWeight = 0;
    let totalReqs = 0;
    let totalEvaluated = 0;
    const global: StatusCounts = {
      conforme: 0, parcial: 0, nao_conforme: 0, nao_aplicavel: 0, nao_avaliado: 0,
    };
    const gaps: GapSummary = { ...EMPTY_GAP_SUMMARY };

    activeFrameworks.forEach(fw => {
      const p = frameworkProgress[fw.id];
      const sc = frameworkStatusCounts[fw.id];
      if (p && p.totalRequirements > 0) {
        // Same portfolio convention as the dashboard: one vote per framework,
        // never a weight that increases as the user answers more questions.
        totalWeightedScore += p.averageScore;
        totalWeightedSeFechados += p.scoreSeFechadosCriticos;
        totalWeight += 1;
        totalReqs += p.totalRequirements;
        totalEvaluated += p.evaluatedRequirements;
      }
      const gs = frameworkGapSummary[fw.id];
      if (gs) {
        gaps.abertos += gs.abertos;
        gaps.criticos += gs.criticos;
        gaps.atrasados += gs.atrasados;
      }
      if (sc) {
        global.conforme += sc.conforme;
        global.parcial += sc.parcial;
        global.nao_conforme += sc.nao_conforme;
        global.nao_aplicavel += sc.nao_aplicavel;
        global.nao_avaliado += sc.nao_avaliado;
      }
    });

    const indiceAgora = totalWeight > 0 ? totalWeightedScore / totalWeight : 0;
    const indiceSeFechados = totalWeight > 0 ? totalWeightedSeFechados / totalWeight : 0;

    return {
      overallScore: Math.round(indiceAgora),
      /* Pontos de ÍNDICE, não número de gaps. Ver `scoreSeFechadosCriticos`. */
      ganhoSeFecharCriticos: Math.max(0, Math.round(indiceSeFechados - indiceAgora)),
      segments: buildSegments(global),
      totalRequirements: totalReqs,
      totalEvaluated,
      openGaps: gaps.abertos,
      criticalCount: gaps.criticos,
      overdueCount: gaps.atrasados,
    };
  }, [activeFrameworks, frameworkProgress, frameworkStatusCounts, frameworkGapSummary, hasActiveFrameworks]);

  // Δ 30 dias e marco de certificação — ambos existiam na tela sem origem.
  //
  // O "Δ 30D" era literalmente `delta30d = 0` por omissão, pintado de verde com
  // seta para cima; o "Próximo marco" era um convite com botão sem ação. Agora
  // o delta vem do histórico de score (que passou a ser escrito por trigger) e
  // o marco vem de `gap_analysis_marcos`. Sem histórico, o hook devolve `null`
  // e a linha simplesmente não aparece — que é a leitura honesta.
  const trendCohort = useMemo(() => activeFrameworks
    .filter(f => frameworkProgress[f.id]?.totalRequirements > 0)
    .map(f => ({ id: f.id, score: frameworkProgress[f.id].averageScore })), [activeFrameworks, frameworkProgress]);
  const { data: tendencia } = useMaturityTrend(trendCohort);
  // O marco pertence ao framework. Aqui mostra-se só o mais próximo entre os
  // frameworks ativos, dizendo de qual é — definir acontece lá dentro.
  const { data: marco } = useProximoMarcoDaEmpresa(empresaId ?? undefined);
  const { data: marcosPorFramework } = useQuery({
    queryKey: ['gap-marcos-abertos', empresaId ?? null],
    enabled: !!empresaId,
    staleTime: 5 * 60 * 1000,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('gap_analysis_marcos')
        .select('framework_id, data_alvo')
        .eq('empresa_id', empresaId!)
        .is('concluido_em', null)
        .order('data_alvo', { ascending: true });
      if (error) throw error;
      const m: Record<string, string> = {};
      (data || []).forEach((r: { framework_id: string; data_alvo: string }) => { if (!m[r.framework_id]) m[r.framework_id] = r.data_alvo; });
      return m;
    },
  });

  const idsAtivos = activeFrameworks.map((f) => f.id).sort().join(',');
  const { data: extrasPorFramework } = useQuery({
    queryKey: ['gap-fw-extras', empresaId ?? null, idsAtivos],
    enabled: !!empresaId && idsAtivos.length > 0,
    staleTime: 5 * 60 * 1000,
    queryFn: async () => {
      const ids = idsAtivos.split(',');
      const desde = new Date(Date.now() - 60 * 86400000).toISOString();
      const [hist, evals, donos] = await Promise.all([
        supabase.from('gap_analysis_score_history').select('framework_id, score, recorded_at')
          .eq('empresa_id', empresaId!).in('framework_id', ids).gte('recorded_at', desde)
          .order('recorded_at', { ascending: true }).limit(2000),
        supabase.from('gap_analysis_evaluations').select('framework_id, responsavel_avaliacao')
          .eq('empresa_id', empresaId!).in('framework_id', ids).not('responsavel_avaliacao', 'is', null).limit(5000),
        supabase.from('gap_analysis_framework_owners' as any).select('framework_id, user_id')
          .eq('empresa_id', empresaId!).in('framework_id', ids),
      ]);
      const tendencia: Record<string, number[]> = {};
      (hist.data || []).forEach((r: any) => { (tendencia[r.framework_id] ||= []).push(Number(r.score)); });
      const contagem: Record<string, Record<string, number>> = {};
      (evals.data || []).forEach((r: any) => {
        const m = (contagem[r.framework_id] ||= {});
        m[r.responsavel_avaliacao] = (m[r.responsavel_avaliacao] || 0) + 1;
      });
      const topo: Record<string, string> = {};
      Object.entries(contagem).forEach(([fw, m]) => { topo[fw] = Object.entries(m).sort((a, b) => b[1] - a[1])[0][0]; });
      // Responsável definido para o framework tem prioridade sobre o mais frequente.
      ((donos.data as any[]) || []).forEach((d) => { topo[d.framework_id] = d.user_id; });
      const userIds = [...new Set(Object.values(topo))];
      const pessoas: Record<string, { nome: string; foto?: string | null; userId?: string | null }> = {};
      if (userIds.length) {
        const { data } = await supabase.from('profiles').select('user_id, nome, foto_url')
          .eq('empresa_id', empresaId!).in('user_id', userIds);
        [...(data || []), ...(await perfisEmFalta(userIds, data))]
          .forEach((p: any) => { pessoas[p.user_id] = { nome: p.nome, foto: p.foto_url, userId: p.user_id }; });
      }
      const responsavel: Record<string, { nome: string; foto?: string | null; userId?: string | null } | null> = {};
      Object.entries(topo).forEach(([fw, uid]) => { responsavel[fw] = pessoas[uid] ?? null; });
      return { tendencia, responsavel };
    },
  });

  // Recomendados: ordenados por jurisdição e por adequação ao negócio.
  //
  // Havia aqui um "reuso estimado" que era Math.random() — um número diferente a
  // cada render, exibido sob o rótulo "baseado em sobreposição de evidências".
  // Num produto de GRC isso é pior que não ter: o cliente escolhe qual framework
  // adotar olhando esse número. Só volta quando existir mapeamento cruzado real
  // entre requisitos de frameworks diferentes, que o esquema hoje não tem.
  const aiRecommended = useMemo(() => {
    const candidates = availableFrameworks
      .map(fw => {
        const cat = getCategory(fw.tipo_framework);
        const priority = prioridadeJurisdicao(fw.nome, jurisdicaoCodigo)
          + (SUGGESTED_NAMES.includes(fw.nome) ? 50 : 0);
        return { fw, priority };
      })
      .sort((a, b) => (b.priority - a.priority) || a.fw.nome.localeCompare(b.fw.nome))
      .slice(0, 3);

    return candidates;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [availableFrameworks, activeFrameworks.length, jurisdicaoCodigo]);

  // Os recomendados já aparecem em destaque logo acima. Repeti-los no
  // catálogo expandido fazia parecer que havia mais frameworks do que de fato
  // há e obrigava a comparar o mesmo item duas vezes. Em uma busca explícita,
  // todos os resultados continuam visíveis no catálogo.
  const catalogFrameworks = useMemo(() => {
    if (hasFilters) return filteredAvailableFrameworks;
    const recomendados = new Set(aiRecommended.map(({ fw }) => fw.id));
    return filteredAvailableFrameworks.filter((fw) => !recomendados.has(fw.id));
  }, [aiRecommended, filteredAvailableFrameworks, hasFilters]);

  // Quanto de cada candidato a empresa já tem pronto, pela equivalência entre
  // requisitos. É a resposta real à pergunta que o "reuso estimado" aleatório
  // fingia responder: "vale a pena começar este agora?".
  const { reuso: reusoPorFramework } = useReusoFrameworks(
    aiRecommended.map(({ fw }) => fw.id),
    empresaId,
  );

  const suggestedFrameworks = useMemo(() => {
    const found = SUGGESTED_NAMES
      .map(name => frameworks.find(fw => fw.nome === name))
      .filter(Boolean) as Framework[];
    const seen = new Set<string>();
    const unique = found.filter(fw => (seen.has(fw.id) ? false : seen.add(fw.id)));
    if (unique.length >= 3) return unique.slice(0, 3);
    const fallbacks = ['seguranca', 'privacidade', 'governanca']
      .map(cat => frameworks.find(fw => getCategory(fw.tipo_framework) === cat && !seen.has(fw.id)))
      .filter(Boolean) as Framework[];
    return [...unique, ...fallbacks].slice(0, 3);
  }, [frameworks]);

  const handleFrameworkClick = (framework: Framework) => {
    navigate(`/gap-analysis/framework/${framework.id}`);
  };

  if (loading) {
    return (
      <ErrorBoundary>
        <div className="space-y-6">
          <PageHeader
            title={t('gapAnalysis.frameworks.title')}
            description={t('gapAnalysis.frameworks.description')}
          />
          <ModuleLoadingSkeleton statCards={3} />
        </div>
      </ErrorBoundary>
    );
  }

  if (loadError) return <div role="alert" className="space-y-4 p-6">
    <p>{t('evidenceIntelligence.readError')}</p>
    <Button variant="outline" onClick={loadFrameworks}>{t('evidenceIntelligence.refresh')}</Button>
  </div>;

  const FilterBar = (
    <ModuleToolbar
      searchValue={searchTerm}
      onSearchChange={setSearchTerm}
      searchPlaceholder={t('gapAnalysis.frameworks.searchPlaceholder')}
      filters={
        <div className="flex items-center gap-1.5 flex-wrap">
          {CATEGORY_OPTIONS.map(opt => {
            const active = categoryFilter === opt.id;
            return (
              <Button
                key={opt.id}
                type="button"
                size="sm"
                variant={active ? 'default' : 'outline'}
                aria-pressed={active}
                className="h-7 rounded-md px-2.5 text-xs"
                onClick={() => setCategoryFilter(opt.id)}
              >
                {t(opt.labelKey)}
              </Button>
            );
          })}
        </div>
      }
    />
  );

  return (
    <ErrorBoundary>
      <div className="space-y-8">
        <div className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_320px]">
          <div className="space-y-6 min-w-0">
            <PageHeader
              title={t('gapAnalysis.frameworks.title')}
              description={t('gapAnalysis.frameworks.description')}
            />
            {!hasActiveFrameworks ? (
              <WelcomeHero
                suggestedFrameworks={suggestedFrameworks}
                onFrameworkClick={(id) => navigate(`/gap-analysis/framework/${id}`)}
                onShowCatalog={() => setShowCatalog(true)}
              />
            ) : (
              <section id="frameworks-ativos" className="space-y-4">
                {FilterBar}
                {filteredActiveFrameworks.length > 0 || !hasFilters ? (
                  <FrameworksComparativo
                    aderenciaGeral={heroData?.overallScore ?? 0}
                    linhas={filteredActiveFrameworks.map((fw) => {
                      const p = frameworkProgress[fw.id];
                      const g = frameworkGapSummary[fw.id];
                      return {
                        id: fw.id,
                        nome: fw.nome,
                        versao: fw.versao,
                        tipo_framework: fw.tipo_framework,
                        score: Math.round(p?.averageScore || 0),
                        total: p?.totalRequirements || 0,
                        avaliados: p?.evaluatedRequirements || 0,
                        naoConformes: frameworkStatusCounts[fw.id]?.nao_conforme || 0,
                        criticos: g?.criticos || 0,
                        atrasados: g?.atrasados || 0,
                        marco: marcosPorFramework?.[fw.id] ?? null,
                        responsavel: extrasPorFramework?.responsavel[fw.id] ?? null,
                        tendencia: extrasPorFramework?.tendencia[fw.id],
                      };
                    })}
                    onOpen={(id) => { const fw = activeFrameworks.find((f) => f.id === id); if (fw) handleFrameworkClick(fw); }}
                  />
                ) : (
                  <p className="text-sm text-muted-foreground italic">
                    {t('gapAnalysis.frameworks.active.noneMatchFilters')}
                  </p>
                )}
              </section>
            )}
            <CraEntry />
          </div>

          {hasActiveFrameworks && aiRecommended.length > 0 && (
            <aside className="space-y-4 xl:border-l xl:border-border xl:pl-6">
              <div>
                <h3 className="flex items-center gap-2 text-sm font-semibold">
                  <IconSparkle className="h-4 w-4 text-primary" strokeWidth={1.5} />
                  {t('gapAnalysis.frameworks.recommended.titleShort')}
                </h3>
                <p className="mt-1 text-xs text-muted-foreground">{t('gapAnalysis.frameworks.recommended.subtitle')}</p>
              </div>
              <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-1">
                {aiRecommended.map(({ fw }) => (
                  <AIRecommendedTile
                    key={fw.id}
                    nome={fw.nome}
                    versao={fw.versao}
                    tipo_framework={fw.tipo_framework}
                    descricao={fwDescricao(fw as any) || fw.descricao}
                    reuso={reusoPorFramework[fw.id]}
                    requirementCount={requirementCounts[fw.id] || 0}
                    onClick={() => handleFrameworkClick(fw)}
                  />
                ))}
              </div>
            </aside>
          )}
        </div>

        {/* Outros disponíveis */}
        {(hasActiveFrameworks || showCatalog) && availableFrameworks.length > 0 && (
          hasActiveFrameworks ? (
            <Collapsible open={catalogOpen} onOpenChange={setCatalogOpen}>
              <CollapsibleTrigger asChild>
                {/* Linha inteira, mas com 15 px de altura: era a única forma
                    de ver os outros 22 frameworks, e no telemóvel quase não
                    se acertava nela. */}
                <button type="button" className="flex items-center gap-2 group w-full text-left max-lg:min-h-[44px]">
                  <IconChevronDown
                    className={`h-4 w-4 text-muted-foreground transition-transform ${catalogOpen ? 'rotate-0' : '-rotate-90'}`}
                  />
                  <span className="text-xs font-semibold text-foreground/80 group-hover:text-primary transition-colors">
                    {t('gapAnalysis.frameworks.otherAvailable')}
                  </span>
                  <span className="font-mono text-micro tabular-nums text-muted-foreground">
                    {hasFilters && catalogOpen
                      ? `${catalogFrameworks.length}/${availableFrameworks.length}`
                      : String(catalogFrameworks.length).padStart(2, '0')}
                  </span>
                  <div className="h-px flex-1 bg-border/60 ml-2" />
                </button>
              </CollapsibleTrigger>
              <CollapsibleContent className="mt-4">
                <FrameworkCatalog
                  frameworks={catalogFrameworks}
                  requirementCounts={requirementCounts}
                  onFrameworkClick={handleFrameworkClick}
                />
              </CollapsibleContent>
            </Collapsible>
          ) : (
            <section>
              <SectionHead title={t('gapAnalysis.frameworks.available.title')} count={availableFrameworks.length} />
              {FilterBar}
              <div className="mt-4">
                <FrameworkCatalog
                  frameworks={filteredAvailableFrameworks}
                  requirementCounts={requirementCounts}
                  onFrameworkClick={handleFrameworkClick}
                />
              </div>
            </section>
          )
        )}

        {frameworks.length === 0 && (
          <EmptyState
            icon={<IconShield className="h-8 w-8" />}
            title={t('gapAnalysis.frameworks.empty.title')}
            description={t('gapAnalysis.frameworks.empty.description')}
          />
        )}
      </div>
    </ErrorBoundary>
  );
}
