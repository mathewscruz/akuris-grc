import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { formatarDiaParaDB } from '@/lib/date-utils';
import { Link, useNavigate } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { logger } from '@/lib/logger';
import { PieChart, Pie, Cell, ResponsiveContainer, AreaChart, Area, XAxis } from 'recharts';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/components/AuthProvider';
import { useLanguage } from '@/contexts/LanguageContext';
import { AkurisPulse } from '@/components/ui/AkurisPulse';
import { useGrcMaturityScore } from '@/hooks/useGrcMaturityScore';
import { useRadarChartData } from '@/hooks/useRadarChartData';
import { useFrameworksOverview } from '@/hooks/useFrameworksOverview';
import { fetchActivities, type Activity } from '@/components/dashboard/RecentActivities';
import { IconArrowUp, IconArrowRight, IconFile, IconShield, IconCheck, IconWarning, IconMessage } from '@/components/icons';
import { cn } from '@/lib/utils';
import { BentoTile, BentoEmpty, CountUp, useMounted } from './BentoTile';
import { diasAte, severidadeCelula, urgenciaContrato, serieMensalIndice, mesUtcAtual, pendenciasParaSubir, CONTRATO_VIGENTE } from './bento-utils';
import { FrameworkBadge } from '@/components/frameworks/FrameworkBadge';
import { GradientScoreRing, GradientScoreArea } from '@/components/charts/ScoreGradient';

const C = {
  good: 'hsl(var(--good))', success: 'hsl(var(--success))', danger: 'hsl(var(--destructive))',
  warn: 'hsl(var(--warning))', muted: 'hsl(var(--muted-foreground))', primary: 'hsl(var(--primary))',
  track: 'hsl(var(--muted))',
};

/* ───────────── Índice operacional ───────────── */


export function IndiceTile({ delay }: { delay?: number }) {
  const { t, locale } = useLanguage();
  const m = useGrcMaturityScore();
  const qc = useQueryClient();
  const empresaId = useAuth().profile?.empresa_id;
  const mesAtual = mesUtcAtual();
  const temDados = m.status !== 'no_data';
  const chaveHistorico = ['bento-indice-historico', empresaId];
  const { data: historico } = useQuery({
    queryKey: chaveHistorico,
    enabled: !!empresaId,
    staleTime: 10 * 60 * 1000,
    queryFn: async () => {
      const { data, error } = await (supabase as any).from('indice_operacional_historico')
        .select('mes, valor').eq('empresa_id', empresaId!).order('mes', { ascending: false }).limit(120);
      if (error) throw error;
      return (data ?? []) as { mes: string; valor: number }[];
    },
  });
  // Mês em que a empresa começou a usar a plataforma: é onde a série começa.
  const { data: inicio } = useQuery({
    queryKey: ['bento-indice-inicio', empresaId],
    enabled: !!empresaId,
    staleTime: 60 * 60 * 1000,
    queryFn: async () => {
      const { data, error } = await supabase.from('empresas').select('created_at').eq('id', empresaId!).maybeSingle();
      if (error) throw error;
      return data?.created_at ? mesUtcAtual(new Date(data.created_at)) : null;
    },
  });
  // Guarda o valor do índice no mês corrente; meses anteriores ficam fechados no banco.
  const enviado = useRef('');
  const guardado = historico?.find((h) => h.mes === mesAtual)?.valor;
  useEffect(() => {
    const marca = `${empresaId}:${mesAtual}:${m.score}`;
    if (!empresaId || !historico || m.isLoading || !temDados || guardado === m.score || enviado.current === marca) return;
    enviado.current = marca;
    (supabase as any).from('indice_operacional_historico')
      .upsert({ empresa_id: empresaId, mes: mesAtual, valor: m.score, modulos_com_dados: m.modulesWithData, updated_at: new Date().toISOString() }, { onConflict: 'empresa_id,mes' })
      .then(({ error }: { error: unknown }) => {
        if (error) { logger.error('Falha ao guardar o índice operacional do mês', error); return; }
        qc.setQueryData<{ mes: string; valor: number }[]>(chaveHistorico, (ant) =>
          [{ mes: mesAtual, valor: m.score }, ...(ant ?? []).filter((h) => h.mes !== mesAtual)]);
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [empresaId, historico, m.isLoading, temDados, guardado, m.score, m.modulesWithData, mesAtual]);
  const mensal = temDados && !m.isLoading && historico && inicio !== undefined ? serieMensalIndice(historico, { mes: mesAtual, valor: m.score }, inicio, locale) : [];
  // Só compara com o mês imediatamente anterior, quando ele tem valor guardado.
  const mesAnterior = mesUtcAtual(new Date(Date.UTC(Number(mesAtual.slice(0, 4)), Number(mesAtual.slice(5, 7)) - 2, 1)));
  const anterior = temDados && !m.isLoading ? historico?.find((h) => h.mes === mesAnterior)?.valor ?? null : null;
  const delta = anterior != null ? m.score - anterior : null;
  const { data: pontos } = useRadarChartData();
  const pendencias = useMemo(() => pendenciasParaSubir(pontos ?? []), [pontos]);
  // O cartão muda de largura com a grelha: lado a lado quando cabe, empilhado no telemóvel.
  const [modo, setModo] = useState<'empilhado' | 'estreito' | 'largo'>('estreito');
  const obs = useRef<ResizeObserver | null>(null);
  const areaRef = useCallback((el: HTMLDivElement | null) => {
    obs.current?.disconnect();
    if (!el) return;
    const medir = () => { const w = el.clientWidth; setModo(w < 300 ? 'empilhado' : w < 440 ? 'estreito' : 'largo'); };
    medir();
    obs.current = new ResizeObserver(medir); obs.current.observe(el);
  }, []);

  return (
    <BentoTile title={t('bento.index.title')} description={t('bento.index.desc')} delay={delay}>
      {!temDados ? <BentoEmpty>{t('bento.index.empty')}</BentoEmpty> : (
        <div className="flex flex-1 flex-col">
          <div ref={areaRef} className={cn('my-auto flex items-center', modo === 'empilhado' ? 'flex-col gap-6' : modo === 'largo' ? 'gap-8' : 'gap-5')}>
            <div className="flex shrink-0 flex-col items-center">
              <div className="relative">
                <GradientScoreRing value={m.score} size={modo === 'estreito' ? 156 : 190} />
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className={cn(modo === 'estreito' ? 'text-5xl' : 'text-6xl', 'font-semibold leading-none tabular-nums text-foreground')}><CountUp value={m.score} /></span>
                  <span className="mt-2 text-base text-muted-foreground">{t('bento.index.of100')}</span>
                </div>
              </div>
              {delta != null && (
                <p className="mt-3 flex items-center gap-1.5 text-sm text-muted-foreground">
                  <span className={cn('flex items-center gap-1 font-semibold', delta >= 0 ? 'text-success' : 'text-destructive')}>
                    <IconArrowUp className={cn('h-4 w-4', delta < 0 && 'rotate-180')} />
                    {delta >= 0 ? '+' : ''}{delta}
                  </span>
                  {t('bento.index.vsLastMonth')}
                </p>
              )}
            </div>
            <div className="w-full min-w-0 flex-1">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{t('bento.index.raiseTitle')}</p>
              {pendencias.length === 0 ? (
                <p className="mt-3 border-t border-border pt-3 text-sm text-muted-foreground">{t('bento.index.raiseNone')}</p>
              ) : (
                <ul className="mt-3">
                  {pendencias.map((p) => (
                    <li key={p.chave} className="border-t border-border">
                      <Link to={p.link} className="group flex items-center gap-2.5 rounded-md py-2.5 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring">
                        <span aria-hidden className="h-2 w-2 shrink-0 rounded-full bg-warning" />
                        <span className="min-w-0 flex-1 leading-snug">{t(`dashWidgets.radar.acoes.${p.chave}`, { count: p.n })}</span>
                        <span className="flex shrink-0 items-center gap-1 font-medium text-primary">
                          <span className={cn(modo === 'estreito' && 'sr-only')}>{t('bento.index.raiseOpen')}</span>
                          <IconArrowRight aria-hidden className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 motion-reduce:transition-none" />
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
          <div className="mt-4 w-full shrink-0">
            {mensal.length > 0 && (
              <div className="mt-2 translate-y-[2px]" role="img" aria-label={`${t('bento.index.trendTitle')}: ${mensal.map((p) => `${p.label} ${p.v}`).join(', ')}`}>
                <GradientScoreArea data={mensal.map((p) => ({ label: p.label, value: p.v }))} height={150}
                  domain={[0, 100]} showValues showTooltip tooltipLabel={t('bento.index.title')} format={(n) => String(Math.round(n))} />
              </div>
            )}
          </div>
        </div>
      )}
    </BentoTile>
  );
}

/* ───────────── Riscos ───────────── */

const SEV_FILL: Record<string, string> = {
  low: 'color-mix(in oklab, hsl(var(--muted-foreground)) 45%, hsl(var(--card)))',
  medium: 'color-mix(in oklab, hsl(var(--muted-foreground)) 25%, hsl(var(--card)))',
  high: 'color-mix(in oklab, hsl(var(--primary)) 60%, hsl(var(--card)))',
  critical: 'hsl(var(--primary))',
};

/** Tom da célula: cinza claro (baixo) → roxo forte (P e I altos), como no modelo. */
function cellFill(p: number, i: number) {
  const t = (p + i - 2) / 8;
  if (p + i <= 6 || p <= 2) return `color-mix(in oklab, hsl(var(--muted-foreground)) ${Math.round(42 - t * 22)}%, hsl(var(--card)))`;
  return `color-mix(in oklab, hsl(var(--primary)) ${Math.round(45 + (t - 0.5) * 110)}%, hsl(var(--card)))`;
}

export function RiscosTile({ delay }: { delay?: number }) {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const empresaId = useAuth().profile?.empresa_id;
  const { data, isLoading } = useQuery({
    queryKey: ['bento-riscos-mapa', empresaId],
    enabled: !!empresaId,
    queryFn: async () => {
      const { data, error } = await supabase.from('riscos')
        .select('probabilidade_inicial, impacto_inicial').eq('empresa_id', empresaId!);
      if (error) throw error;
      const grid = Array.from({ length: 5 }, () => Array(5).fill(0) as number[]);
      for (const r of data ?? []) {
        const p = Number(r.probabilidade_inicial), i = Number(r.impacto_inicial);
        if (p >= 1 && p <= 5 && i >= 1 && i <= 5) grid[i - 1][p - 1]++;
      }
      return grid;
    },
  });
  const niveis = ['vlow', 'low', 'mid', 'high', 'vhigh'] as const;
  const legenda = useMemo(() => {
    const c: Record<string, number> = { low: 0, medium: 0, high: 0, critical: 0 };
    data?.forEach((row, i) => row.forEach((n, p) => { c[severidadeCelula(p + 1, i + 1)] += n; }));
    return c;
  }, [data]);
  
  return (
    <BentoTile title={t('bento.risks.title')} description={t('bento.risks.desc')} delay={delay}>
      {isLoading ? <AkurisPulse /> : (
        <div className="flex flex-1 flex-col gap-4">
          <div className="flex flex-1 gap-2">
            <span className="flex items-center text-xs text-muted-foreground [writing-mode:vertical-rl] rotate-180">{t('bento.risks.impact')}</span>
            <div className="grid flex-1 grid-cols-[auto_repeat(5,minmax(0,1fr))] gap-1.5 text-xs text-muted-foreground">
              {[5, 4, 3, 2, 1].map((i, ri) => (
                <div key={i} className="contents">
                  <span className="flex items-center justify-end pr-1 text-right">{t(`bento.risks.levels.${niveis[i - 1]}`)}</span>
                  {[1, 2, 3, 4, 5].map((p) => {
                    const n = data?.[i - 1]?.[p - 1] ?? 0;
                    return (
                      <button key={p} type="button" onClick={() => navigate(`/riscos?prob=${p}&imp=${i}`)}
                        title={t('bento.risks.cell', { count: n, p, i })} aria-label={t('bento.risks.cell', { count: n, p, i })}
                        className="aspect-[5/4] min-h-9 rounded-lg text-sm font-semibold tabular-nums text-foreground opacity-0 animate-fade-in transition-transform hover:scale-105 focus-visible:outline focus-visible:outline-2 focus-visible:outline-ring"
                        style={{ backgroundColor: cellFill(p, i), animationDelay: `${(ri * 5 + p) * 25}ms`, animationFillMode: 'both' }}>
                        {n || ''}
                      </button>
                    );
                  })}
                </div>
              ))}
              <span />
              {niveis.map((n) => <span key={n} className="text-center">{t(`bento.risks.levels.${n}`)}</span>)}
              <span />
              <span className="col-span-5 text-center">{t('bento.risks.prob')}</span>
            </div>
          </div>
          <ul className="flex min-h-[34px] flex-wrap items-center justify-between gap-x-3 gap-y-1 text-sm">
            {(['low', 'medium', 'high', 'critical'] as const).map((s) => (
              <li key={s} className="flex items-center gap-2">
                <span className="h-3 w-3 rounded-full" style={{ backgroundColor: SEV_FILL[s] }} />
                <span className="text-foreground">{t(`bento.risks.sev.${({ low: 'baixo', medium: 'medio', high: 'alto', critical: 'critico' } as const)[s]}`)}</span>
                <span className="tabular-nums text-muted-foreground">{legenda[s]}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </BentoTile>
  );
}

/* ───────────── Planos de ação ───────────── */

export function PlanosTile({ pendentes, atrasados, concluidos, delay, className }: { pendentes: number; atrasados: number; concluidos: number; delay?: number; className?: string }) {
  const { t } = useLanguage();
  const noPrazo = Math.max(0, pendentes - atrasados);
  const total = noPrazo + atrasados + concluidos;
  const fatias = [
    { k: 'onTime', v: noPrazo, c: 'hsl(var(--chart-teal))' },
    { k: 'late', v: atrasados, c: C.danger },
    { k: 'done', v: concluidos, c: C.muted },
  ];
  return (
    <BentoTile title={t('bento.plans.title')} description={t('bento.plans.desc')} delay={delay} className={className}>
      {(
        <div className="flex flex-1 items-center gap-6">
          <div className="relative h-36 w-36 shrink-0">
            <ResponsiveContainer>
              <PieChart>
                <Pie data={total ? fatias : [{ k: 'empty', v: 1, c: C.track }]} dataKey="v" innerRadius="62%" outerRadius="100%" stroke="none" paddingAngle={total ? 3 : 0} cornerRadius={3} startAngle={90} endAngle={-270} animationDuration={1200}>
                  {(total ? fatias : [{ k: 'empty', v: 1, c: C.track }]).map((f) => <Cell key={f.k} fill={f.c} />)}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-3xl font-semibold leading-none tabular-nums"><CountUp value={total} /></span>
              <span className="text-xs text-muted-foreground">{t('bento.plans.total')}</span>
            </div>
          </div>
          <ul className="flex-1 space-y-4 text-sm">
            {fatias.map((f) => (
              <li key={f.k} className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: f.c }} />
                <span className="flex-1 text-foreground">{t(`bento.plans.${f.k}`)}</span>
                <span className="w-8 text-right font-semibold tabular-nums">{f.v}</span>
                <span className="w-10 text-right tabular-nums text-muted-foreground">{total ? Math.round((f.v / total) * 100) : 0}%</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </BentoTile>
  );
}

/* ───────────── Incidentes ───────────── */

export function IncidentesTile({ emCurso, criticos, altos, medios, baixos, delay, className }: { emCurso: number; criticos: number; altos: number; medios: number; baixos: number; delay?: number; className?: string }) {
  const { t } = useLanguage();
  const chips = [
    { k: 'critical', v: criticos, c: C.danger },
    { k: 'high', v: altos, c: C.warn },
    { k: 'medium', v: medios, c: 'hsl(var(--caution, 45 90% 55%))' },
    { k: 'low', v: baixos, c: C.muted },
  ];
  return (
    <BentoTile title={t('bento.incidents.title')} description={t('bento.incidents.desc')} href="/incidentes" delay={delay} className={className}>
      {(
        <div className="flex flex-1 flex-col gap-4">
          <p className="my-auto flex items-baseline gap-3"><span className="text-5xl font-semibold leading-none tabular-nums"><CountUp value={emCurso} /></span><span className="text-sm text-muted-foreground">{t('bento.incidents.inProgress')}</span></p>
          {/* Rodapé de 34px, igual ao da legenda de Riscos e centrado na linha dos meses do Índice (eixo em px). */}
          <div className="flex min-h-[34px] flex-wrap items-center gap-2">
            {chips.map((c) => (
              <span key={c.k} className="inline-flex h-[34px] items-center gap-2 rounded-lg border border-border bg-muted/40 px-3 text-sm">
                <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: c.c }} />
                {t(`bento.incidents.${c.k}`)} <span className="tabular-nums" style={{ color: c.v ? c.c : undefined }}>{c.v}</span>
              </span>
            ))}
          </div>
        </div>
      )}
    </BentoTile>
  );
}

/* ───────────── Conformidade ───────────── */

export function ConformidadeTile({ delay }: { delay?: number }) {
  const { t } = useLanguage();
  const { data, isLoading } = useFrameworksOverview() as any;
  const mounted = useMounted(150);
  const lista = ((data ?? []) as any[]).filter((f) => f.status !== 'nao_iniciado' || f.mediaConformidade > 0).slice(0, 3);
  return (
    <BentoTile title={t('bento.compliance.title')} description={t('bento.compliance.desc')} delay={delay}
      footerHref="/gap-analysis/frameworks" footerLabel={t('bento.compliance.more')}>
      {isLoading ? <AkurisPulse /> : !lista.length ? <BentoEmpty>{t('bento.compliance.empty')}</BentoEmpty> : (
        <ul className="flex flex-1 flex-col justify-center gap-6">
          {lista.map((f) => (
            <li key={f.id}>
              <div className="mb-2 flex items-center gap-3 text-base">
                <FrameworkBadge name={f.nome} versao={f.versao ?? undefined} tipo={f.tipo} size="sm" />
                <span className="min-w-0 flex-1 truncate font-medium text-foreground">{f.nome}</span>
                <span className="tabular-nums text-foreground">{Math.round(f.mediaConformidade)}%</span>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-muted">
                <div className="h-full rounded-full bg-primary" style={{ width: mounted ? `${f.mediaConformidade}%` : 0, transition: 'width 1.1s cubic-bezier(.4,0,.2,1)' }} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </BentoTile>
  );
}

/* ───────────── Contratos ───────────── */

export function ContratosTile({ delay }: { delay?: number }) {
  const { t, locale } = useLanguage();
  const navigate = useNavigate();
  const empresaId = useAuth().profile?.empresa_id;
  const { hoje, limite } = useMemo(() => {
    const d = new Date(); const f = new Date(); f.setDate(f.getDate() + 90);
    const iso = (x: Date) => formatarDiaParaDB(x);
    return { hoje: iso(d), limite: iso(f) };
  }, []);
  const { data, isLoading } = useQuery({
    queryKey: ['bento-contratos-vencer', empresaId, hoje],
    enabled: !!empresaId,
    queryFn: async () => {
      const { data, error } = await supabase.from('contratos')
        .select('id, nome, data_fim, fornecedores(nome)')
        .eq('empresa_id', empresaId!).in('status', CONTRATO_VIGENTE as unknown as string[])
        .gte('data_fim', hoje).lte('data_fim', limite)
        .order('data_fim').limit(4);
      if (error) throw error;
      return data ?? [];
    },
  });
  const fmt = new Intl.DateTimeFormat(locale, { day: '2-digit', month: 'short', year: 'numeric' });
  return (
    <BentoTile title={t('bento.contracts.title')} description={t('bento.contracts.desc')} delay={delay}
      footerHref="/contratos" footerLabel={t('bento.contracts.more')}>
      {isLoading ? <AkurisPulse /> : !data?.length ? <BentoEmpty>{t('bento.contracts.empty')}</BentoEmpty> : (
        <ol className="relative flex flex-1 flex-col justify-around gap-4 before:absolute before:bottom-3 before:left-[5px] before:top-3 before:w-px before:bg-border">
          {data.map((c: any, idx: number) => {
            const dias = diasAte(c.data_fim);
            const urg = urgenciaContrato(dias);
            const cor = urg === 'urgente' ? 'text-destructive' : urg === 'proximo' ? 'text-warning' : 'text-muted-foreground';
            return (
              <li key={c.id} className="animate-fade-in" style={{ animationDelay: `${idx * 90}ms`, animationFillMode: 'both' }}>
                <button type="button" onClick={() => navigate(`/contratos?focus=${c.id}`)} className="group relative flex w-full items-center gap-4 pl-6 text-left">
                  <span aria-hidden className={cn('absolute left-0 h-3 w-3 rounded-full ring-4 ring-card',
                    urg === 'urgente' ? 'bg-destructive' : urg === 'proximo' ? 'bg-warning' : 'bg-muted-foreground')} />
                  <span className={cn('w-24 shrink-0 text-sm tabular-nums', cor)}>{fmt.format(new Date(c.data_fim + 'T12:00:00'))}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold text-foreground group-hover:text-primary">{c.fornecedores?.nome || c.nome}</span>
                    {c.fornecedores?.nome && <span className="block truncate text-xs text-muted-foreground">{c.nome}</span>}
                  </span>
                  <span className={cn('shrink-0 rounded-md px-2.5 py-1.5 text-xs font-medium',
                    urg === 'urgente' ? 'bg-destructive/15 text-destructive' : urg === 'proximo' ? 'bg-warning/15 text-warning' : 'bg-muted text-foreground')}>
                    {dias === 0 ? t('bento.contracts.today') : t('bento.contracts.inDays', { count: dias })}
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
      )}
    </BentoTile>
  );
}

/* ───────────── Atividade recente ───────────── */

const ICONE: Record<string, typeof IconFile> = {
  riscos: IconShield, planos: IconCheck, contratos: IconFile, controles: IconCheck, documentos: IconFile, auditorias: IconCheck, denuncias: IconMessage, incidentes: IconWarning,
};
const ROTA: Record<string, string> = {
  riscos: '/riscos', planos: '/planos-acao', incidentes: '/incidentes', contratos: '/contratos', controles: '/governanca/controles', documentos: '/documentos', auditorias: '/governanca/auditorias', denuncias: '/denuncia',
};

function relativo(iso: string, locale: string) {
  const s = (Date.now() - new Date(iso).getTime()) / 1000;
  const rtf = new Intl.RelativeTimeFormat(locale, { numeric: 'auto' });
  if (s < 3600) return rtf.format(-Math.max(1, Math.round(s / 60)), 'minute');
  if (s < 86400) return rtf.format(-Math.round(s / 3600), 'hour');
  return rtf.format(-Math.round(s / 86400), 'day');
}

export function AtividadeTile({ delay, dias }: { delay?: number; dias: number }) {
  const { t, locale } = useLanguage();
  const navigate = useNavigate();
  const empresaId = useAuth().profile?.empresa_id;
  const { data = [], isLoading } = useQuery({
    queryKey: ['recent-activities', empresaId],
    queryFn: () => fetchActivities(empresaId!, t),
    enabled: !!empresaId,
    staleTime: 5 * 60 * 1000,
  });
  const corte = Date.now() - dias * 86400000;
  const lista = (data as Activity[]).filter((a) => new Date(a.created_at).getTime() >= corte).slice(0, 5);
  return (
    <BentoTile title={t('bento.activity.title')} description={t('bento.activity.desc')} delay={delay}>
      {isLoading ? <AkurisPulse /> : !lista.length ? <BentoEmpty>{t('bento.activity.empty')}</BentoEmpty> : (
        <ul className="flex flex-1 flex-col justify-between gap-3">
          {lista.map((a, idx) => {
            const Icon = ICONE[a.module] ?? IconFile;
            return (
              <li key={a.id} className="animate-fade-in" style={{ animationDelay: `${idx * 80}ms`, animationFillMode: 'both' }}>
                <button type="button" onClick={() => ROTA[a.module] && navigate(`${ROTA[a.module]}?${a.module === 'riscos' ? 'risco' : 'focus'}=${a.recordId}`)}
                  className="group flex w-full items-start gap-3 text-left">
                  <span className="mt-0.5 flex shrink-0 items-center justify-center text-muted-foreground"><Icon className="h-5 w-5" /></span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium text-foreground group-hover:text-primary">{a.description}</span>
                    <span className="block truncate text-xs text-muted-foreground">{a.title}</span>
                  </span>
                  <span className="shrink-0 text-xs text-muted-foreground">{relativo(a.created_at, locale)}</span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </BentoTile>
  );
}
