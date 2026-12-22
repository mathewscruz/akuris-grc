/**
 * O que falta para FINALIZAR a avaliação de um risco.
 *
 * Gravar como rascunho não exige nada disto. A finalização exigia os quatro
 * campos mas respondia com uma frase genérica, e a etapa de avaliação dizia
 * validar antes de avançar sem validar de facto (os campos são opcionais no
 * esquema, porque o rascunho os aceita vazios).
 */
export type EtapaRisco = 'identificacao' | 'avaliacao';
export type CampoPendente = 'categoria_id' | 'responsavel' | 'probabilidade_inicial' | 'impacto_inicial';

export interface PendenciaRisco { campo: CampoPendente; etapa: EtapaRisco }

const CAMPOS: PendenciaRisco[] = [
  { campo: 'categoria_id', etapa: 'identificacao' },
  { campo: 'responsavel', etapa: 'identificacao' },
  { campo: 'probabilidade_inicial', etapa: 'avaliacao' },
  { campo: 'impacto_inicial', etapa: 'avaliacao' },
];

const vazio = (v: unknown) => v === null || v === undefined || String(v).trim() === '';

export function pendenciasParaFinalizar(dados: Partial<Record<CampoPendente, unknown>>): PendenciaRisco[] {
  return CAMPOS.filter(({ campo }) => vazio(dados[campo]));
}

/** Campos que a etapa exige para se avançar a partir dela. */
export function pendenciasDaEtapa(etapa: string, dados: Partial<Record<CampoPendente, unknown>>): CampoPendente[] {
  if (etapa !== 'avaliacao') return [];
  return (['probabilidade_inicial', 'impacto_inicial'] as CampoPendente[]).filter((c) => vazio(dados[c]));
}

/** "Identificação: categoria, responsável · Avaliação: impacto" */
export function resumoDasPendencias(
  pendencias: PendenciaRisco[],
  nomeDaEtapa: (e: EtapaRisco) => string,
  nomeDoCampo: (c: CampoPendente) => string,
): string {
  return (['identificacao', 'avaliacao'] as EtapaRisco[])
    .map((etapa) => {
      const campos = pendencias.filter((p) => p.etapa === etapa).map((p) => nomeDoCampo(p.campo));
      return campos.length ? `${nomeDaEtapa(etapa)}: ${campos.join(', ')}` : null;
    })
    .filter(Boolean)
    .join(' · ');
}

/**
 * O banco preenche o residual com o inerente quando não há avaliação residual
 * (tg_risco_calcular). A tela não distingue "herdado" de "avaliado igual"; por
 * isso só afirma o que vê: os dois são iguais.
 */
export function residualIgualAoInerente(r: {
  probabilidade_inicial?: unknown; impacto_inicial?: unknown;
  probabilidade_residual?: unknown; impacto_residual?: unknown;
}): boolean {
  const n = (v: unknown) => (v === null || v === undefined || v === '' ? null : String(v));
  const pi = n(r.probabilidade_inicial), ii = n(r.impacto_inicial);
  if (!pi || !ii) return false;
  return pi === n(r.probabilidade_residual) && ii === n(r.impacto_residual);
}
