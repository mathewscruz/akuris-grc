import { formatStatus } from '@/lib/text-utils';

/**
 * Valores de um registo de auditoria em linhas "campo: valor" legíveis.
 *
 * A trilha mostrava o objeto gravado como JSON cru. Aqui cada campo vira uma
 * linha: nulos e vazios saem, códigos de lista ganham rótulo, datas ISO ficam
 * no formato local e objetos aninhados são achatados num só nível.
 */
export interface LinhaDeValor { campo: string; valor: string }

const IGNORAR = new Set(['id', 'empresa_id', 'created_by', 'updated_by']);
const CODIGO = /^[a-z0-9]+(_[a-z0-9]+)+$|^[a-z]+$/;
const DATA_ISO = /^\d{4}-\d{2}-\d{2}(T[\d:.]+(Z|[+-]\d{2}:?\d{2})?)?$/;

function texto(v: unknown, locale: string, sim: string, nao: string): string | null {
  if (v === null || v === undefined || v === '') return null;
  if (typeof v === 'boolean') return v ? sim : nao;
  if (typeof v === 'number') return String(v);
  if (typeof v === 'string') {
    if (DATA_ISO.test(v)) {
      const d = new Date(v.length === 10 ? `${v}T00:00:00` : v);
      if (!Number.isNaN(d.getTime())) return v.length === 10 ? d.toLocaleDateString(locale) : d.toLocaleString(locale);
    }
    return CODIGO.test(v) ? formatStatus(v) : v;
  }
  if (Array.isArray(v)) {
    const itens = v.map((i) => texto(i, locale, sim, nao)).filter(Boolean);
    return itens.length ? itens.join(', ') : null;
  }
  if (typeof v === 'object') {
    const pares = Object.entries(v as Record<string, unknown>)
      .map(([k, x]) => { const t = texto(x, locale, sim, nao); return t ? `${formatStatus(k)}: ${t}` : null; })
      .filter(Boolean);
    return pares.length ? pares.join(' · ') : null;
  }
  return String(v);
}

export function linhasDeValores(
  dados: unknown,
  rotulo: (campo: string) => string,
  opcoes: { locale?: string; sim?: string; nao?: string } = {},
): LinhaDeValor[] {
  if (!dados || typeof dados !== 'object' || Array.isArray(dados)) return [];
  const { locale = 'pt-BR', sim = 'Sim', nao = 'Não' } = opcoes;
  return Object.entries(dados as Record<string, unknown>)
    .filter(([k]) => !IGNORAR.has(k))
    .map(([k, v]) => ({ campo: rotulo(k), valor: texto(v, locale, sim, nao) }))
    .filter((l): l is LinhaDeValor => l.valor !== null);
}
