import { describe, it, expect } from 'vitest';
import { diasAte, urgenciaContrato, severidadeCelula } from './bento-utils';

describe('dashboard em blocos', () => {
  it('contratos a 30 dias ou menos ficam urgentes', () => {
    expect(urgenciaContrato(30)).toBe('urgente');
    expect(urgenciaContrato(31)).toBe('proximo');
    expect(urgenciaContrato(61)).toBe('normal');
  });
  it('conta dias até o vencimento', () => {
    expect(diasAte('2026-10-26', new Date(2026, 9, 16))).toBe(10);
  });
  it('célula do mapa pela pontuação P×I', () => {
    expect(severidadeCelula(5, 5)).toBe('critical');
    expect(severidadeCelula(2, 5)).toBe('high');
    expect(severidadeCelula(1, 1)).toBe('low');
  });
});

import { serieSemanalConformidade, CONTRATO_VIGENTE } from './bento-utils';
import { contarIncidentes } from '@/lib/metrics/incidentes';

describe('regras do dashboard', () => {
  it('contrato vigente entra em "a vencer"', () => {
    expect(CONTRATO_VIGENTE).toContain('vigente');
    expect(CONTRATO_VIGENTE).toContain('ativo');
  });
  it('incidente "em_tratamento" conta como em curso', () => {
    expect(contarIncidentes([{ status: 'em_tratamento', criticidade: 'critico' } as any]).emCurso).toBe(1);
  });
  it('média semanal mantém a última nota de cada framework', () => {
    const s = serieSemanalConformidade([
      { framework_id: 'a', score: 40, recorded_at: '2026-09-01T10:00:00Z' },
      { framework_id: 'b', score: 0, recorded_at: '2026-09-02T10:00:00Z' },
      { framework_id: 'b', score: 60, recorded_at: '2026-09-15T10:00:00Z' },
    ]);
    expect(s.map((p) => p.v)).toEqual([20, 50]);
  });
});

import { serieMensalIndice, mesUtcAtual } from './bento-utils';
describe('evolução mensal do índice operacional', () => {
  it('cobre todos os meses desde o início e repete o valor conhecido nos meses sem registo', () => {
    const serie = serieMensalIndice([
      { mes: '2026-12-01', valor: 55 },
      { mes: '2026-11-01', valor: 61 },
      { mes: '2026-09-01', valor: 48 },
    ], { mes: '2026-12-01', valor: 64 }, '2026-07-01', 'pt-BR');
    expect(serie.map((p) => [p.label, p.v, p.repetido])).toEqual([
      ['Jul/26', 48, true], ['Ago/26', 48, true], ['Set/26', 48, false],
      ['Out/26', 48, true], ['Nov/26', 61, false], ['Dez/26', 64, false],
    ]);
  });
  it('sem histórico guardado repete o valor atual desde o início do uso', () => {
    const serie = serieMensalIndice([], { mes: '2026-12-01', valor: 70 }, '2026-10-01', 'pt-BR');
    expect(serie.map((p) => [p.label, p.v])).toEqual([['Out/26', 70], ['Nov/26', 70], ['Dez/26', 70]]);
  });
  it('sem data de início mostra só o que é conhecido', () => {
    expect(serieMensalIndice([], { mes: '2026-12-01', valor: 70 }, null, 'pt-BR')).toEqual([{ label: 'Dez/26', v: 70, repetido: false }]);
  });
  it('mostra no máximo os últimos 6 meses', () => {
    const serie = serieMensalIndice([{ mes: '2026-10-01', valor: 52 }], { mes: '2026-12-01', valor: 64 }, '2025-07-01', 'pt-BR');
    expect(serie.map((p) => [p.label, p.v])).toEqual([['Jul/26', 52], ['Ago/26', 52], ['Set/26', 52], ['Out/26', 52], ['Nov/26', 52], ['Dez/26', 64]]);
  });
  it('usa o mês em UTC', () => {
    expect(mesUtcAtual(new Date('2026-12-22T17:00:00Z'))).toBe('2026-12-01');
  });
});

import { pendenciasParaSubir } from './bento-utils';
describe('pendências para subir o índice', () => {
  const ponto = (score: number, n: number | null, link: string, hasData = true) =>
    ({ score, hasData, link, acao: n == null ? null : { chave: `c${link}`, n } });
  it('ordena da nota mais baixa para a mais alta e mostra no máximo três', () => {
    const r = pendenciasParaSubir([ponto(78, 5, '/a'), ponto(52, 2, '/b'), ponto(61, 14, '/c'), ponto(70, 3, '/d')]);
    expect(r.map((x) => [x.link, x.n])).toEqual([['/b', 2], ['/c', 14], ['/d', 3]]);
  });
  it('ignora módulos sem dados, sem pendência ou com contagem zero', () => {
    const r = pendenciasParaSubir([ponto(10, 4, '/semDados', false), ponto(20, null, '/semAcao'), ponto(30, 0, '/iniciar'), ponto(90, 1, '/ok')]);
    expect(r.map((x) => x.link)).toEqual(['/ok']);
  });
  it('sem pendências devolve lista vazia', () => {
    expect(pendenciasParaSubir([ponto(80, null, '/a')])).toEqual([]);
  });
});
