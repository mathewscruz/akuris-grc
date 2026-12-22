import { differenceInCalendarDays } from 'date-fns';
import { parseDataLocal } from '@/lib/date-utils';
import { norm } from './core';

/**
 * Licenças — status cadastrado e prazo são duas coisas.
 *
 * `status` é o que alguém marcou no cadastro (ativa, vencida, cancelada…).
 * O prazo vem de `data_vencimento`. Os cartões de prazo ("Em dia", "Vencendo
 * em 30 dias", "Com data vencida") olham para a DATA, e só das licenças
 * vigentes: uma licença cancelada não está "em dia" nem pede renovação.
 */
export interface LicencaLike {
  status?: string | null;
  data_vencimento?: string | null;
}

export const isLicencaCancelada = (l: LicencaLike) => norm(l.status) === 'cancelada';
export const isLicencaVigente = (l: LicencaLike) => !isLicencaCancelada(l);

/** Dias até o vencimento (negativo = já passou); null sem data. */
export const diasParaVencerLicenca = (l: LicencaLike, ref: Date = new Date()): number | null =>
  l.data_vencimento ? differenceInCalendarDays(parseDataLocal(l.data_vencimento), ref) : null;

export const isLicencaComDataVencida = (l: LicencaLike, ref: Date = new Date()) => {
  const d = diasParaVencerLicenca(l, ref);
  return isLicencaVigente(l) && d !== null && d < 0;
};

export const isLicencaVencendo30 = (l: LicencaLike, ref: Date = new Date()) => {
  const d = diasParaVencerLicenca(l, ref);
  return isLicencaVigente(l) && d !== null && d >= 0 && d <= 30;
};

export const contarLicencas = (licencas: LicencaLike[] | null | undefined, ref: Date = new Date()) => {
  const lista = licencas ?? [];
  const canceladas = lista.filter(isLicencaCancelada).length;
  const vencidas = lista.filter((l) => isLicencaComDataVencida(l, ref)).length;
  const vencendo30dias = lista.filter((l) => isLicencaVencendo30(l, ref)).length;
  return {
    total: lista.length,
    ativas: lista.filter((l) => l.status === 'ativa').length,
    canceladas,
    vencidas,
    vencendo30dias,
    emDia: Math.max(0, lista.length - canceladas - vencidas - vencendo30dias),
  };
};
