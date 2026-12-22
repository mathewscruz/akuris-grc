/** Dias inteiros entre hoje (local) e a data ISO (yyyy-mm-dd). */
export function diasAte(dataIso: string, hoje: Date = new Date()): number {
  const [y, m, d] = dataIso.slice(0, 10).split('-').map(Number);
  const alvo = Date.UTC(y, m - 1, d);
  const base = Date.UTC(hoje.getFullYear(), hoje.getMonth(), hoje.getDate());
  return Math.round((alvo - base) / 86_400_000);
}

/** Contratos a 30 dias ou menos ficam destacados. */
export type UrgenciaContrato = 'urgente' | 'proximo' | 'normal';
export function urgenciaContrato(dias: number): UrgenciaContrato {
  if (dias <= 30) return 'urgente';
  if (dias <= 60) return 'proximo';
  return 'normal';
}

/** Severidade de uma célula do mapa 5x5 pelo produto P×I. */
export function severidadeCelula(p: number, i: number): 'critical' | 'high' | 'medium' | 'low' {
  const n = p * i;
  if (n >= 15) return 'critical';
  if (n >= 10) return 'high';
  if (n >= 5) return 'medium';
  return 'low';
}

/** Estados de contrato em vigor (entram em "a vencer"). */
export const CONTRATO_VIGENTE = ['ativo', 'vigente'] as const;

/**
 * Série semanal da conformidade média: por semana (segunda-feira), a última
 * nota de cada framework, mantendo a anterior quando não há medição nova;
 * depois a média entre frameworks.
 */
export function serieSemanalConformidade(
  rows: { framework_id: string | null; score: number | string; recorded_at: string }[],
  locale = 'pt-BR',
): { label: string; v: number }[] {
  const semanaDe = (iso: string) => {
    const d = new Date(iso); d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
    return d.getTime();
  };
  const ordenadas = [...rows].filter((r) => r.framework_id).sort((a, b) => a.recorded_at.localeCompare(b.recorded_at));
  if (!ordenadas.length) return [];
  const semanas = [...new Set(ordenadas.map((r) => semanaDe(r.recorded_at)))].sort((a, b) => a - b);
  const atual = new Map<string, number>();
  let idx = 0;
  const fmt = new Intl.DateTimeFormat(locale, { month: 'short' });
  let ultimoMes = -1;
  return semanas.map((w) => {
    while (idx < ordenadas.length && semanaDe(ordenadas[idx].recorded_at) <= w) {
      atual.set(ordenadas[idx].framework_id!, Number(ordenadas[idx].score)); idx++;
    }
    const vals = [...atual.values()];
    const d = new Date(w); const mes = d.getMonth();
    const raw = fmt.format(d).replace('.', '');
    const label = mes !== ultimoMes ? raw.charAt(0).toUpperCase() + raw.slice(1) : '';
    ultimoMes = mes;
    return { label, v: Math.round(vals.reduce((a, b) => a + b, 0) / vals.length) };
  });
}

/** Primeiro dia do mês corrente em UTC (AAAA-MM-01), a mesma referência usada pelo banco. */
export function mesUtcAtual(agora = new Date()): string {
  return `${agora.getUTCFullYear()}-${String(agora.getUTCMonth() + 1).padStart(2, '0')}-01`;
}

/** Quantos meses o gráfico do índice mostra, no máximo. */
export const MESES_DO_INDICE = 6;

/**
 * Evolução mensal do índice operacional desde o mês em que a empresa começou a
 * usar a plataforma. O mês corrente vale o índice calculado agora; um mês sem
 * valor guardado repete o valor conhecido mais próximo (o anterior, ou o
 * primeiro conhecido quando ainda não havia registo) — decisão do produto.
 * Mostra no máximo os últimos 6 meses.
 */
export function serieMensalIndice(
  guardados: { mes: string; valor: number | string }[],
  atual: { mes: string; valor: number },
  inicio: string | null,
  locale = 'pt-BR',
): { label: string; v: number; repetido: boolean }[] {
  const fmt = new Intl.DateTimeFormat(locale, { month: 'short' });
  const porMes = new Map(guardados.filter((g) => Number.isFinite(Number(g.valor)) && g.mes < atual.mes).map((g) => [g.mes, Number(g.valor)]));
  porMes.set(atual.mes, atual.valor);
  const conhecidos = [...porMes.keys()].sort();
  const primeiro = inicio && inicio < conhecidos[0] ? inicio : conhecidos[0];
  const indice = (mes: string) => Number(mes.slice(0, 4)) * 12 + Number(mes.slice(5, 7)) - 1;
  const saida: { label: string; v: number; repetido: boolean }[] = [];
  let ultimo = porMes.get(conhecidos[0])!;
  for (let i = indice(primeiro); i <= indice(atual.mes); i++) {
    const ano = Math.floor(i / 12), m = i % 12;
    const mes = `${ano}-${String(m + 1).padStart(2, '0')}-01`;
    const repetido = !porMes.has(mes);
    if (!repetido) ultimo = porMes.get(mes)!;
    const raw = fmt.format(new Date(ano, m, 1)).replace('.', '');
    saida.push({ label: `${raw.charAt(0).toUpperCase()}${raw.slice(1)}/${String(ano).slice(2)}`, v: Math.max(0, Math.min(100, Math.round(ultimo))), repetido });
  }
  return saida.slice(-MESES_DO_INDICE);
}

/**
 * Pendências que mais pesam no índice: módulos com dados, da nota mais baixa
 * para a mais alta, só os que têm pendência contável (n > 0), no máximo `limite`.
 */
export function pendenciasParaSubir<T extends { score: number; hasData: boolean; acao: { chave: string; n: number } | null; link: string }>(
  pontos: T[], limite = 3,
): { chave: string; n: number; link: string }[] {
  return pontos
    .map((p, i) => ({ p, i }))
    .filter(({ p }) => p.hasData && p.acao && p.acao.n > 0)
    .sort((a, b) => a.p.score - b.p.score || a.i - b.i)
    .slice(0, limite)
    .map(({ p }) => ({ chave: p.acao!.chave, n: p.acao!.n, link: p.link }));
}
