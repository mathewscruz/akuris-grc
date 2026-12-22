/**
 * Regressões do teste amostral (dez/2026). Um teste por regra, com dados
 * fictícios — nada aqui toca no banco.
 */
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { LanguageProvider } from '@/contexts/LanguageContext';
import { persistExplicitLocale } from '@/lib/i18n-locale';
import {
  contarIncidentes, estadoIncidente, isIncidenteEmCurso,
  contarSolicitacoesEmCurso, estadosForaDaLista, foiRespondidaComAtraso, isSolicitacaoEncerrada,
  contarLicencas, isLicencaComDataVencida,
} from '@/lib/metrics';
import { pendenciasDaEtapa, pendenciasParaFinalizar, resumoDasPendencias } from '@/components/riscos/risco-pendencias';
import { linhasDeValores } from '@/lib/trilha-valores';
import { avisoDaAvaliacao } from '@/lib/gap-analysis/aviso-avaliacao';
import { tituloDaSecaoPrincipal } from '@/components/ativos/AtivoFicha';
import { RecordDetailDrawer } from '@/components/common/RecordDetailDrawer';
import { CategorySidebar } from '@/components/gap-analysis/v2/CategorySidebar';

vi.mock('@/integrations/supabase/client', () => ({
  supabase: {
    from: vi.fn(),
    auth: {
      getSession: () => Promise.resolve({ data: { session: null } }),
      onAuthStateChange: () => ({ data: { subscription: { unsubscribe: () => {} } } }),
    },
  },
}));
vi.mock('@/components/AuthProvider', () => ({ useAuth: () => ({ user: { id: 'u-1' }, profile: { empresa_id: 'e-1', user_id: 'u-1' } }) }));
vi.mock('@/components/riscos/UserSelect', () => ({ UserSelect: () => null }));
vi.mock('@/components/common/EntidadeSelect', () => ({ EntidadeSelect: () => null }));
vi.stubGlobal('ResizeObserver', class { observe() {} unobserve() {} disconnect() {} });
persistExplicitLocale('pt-BR');
afterEach(cleanup);

const hoje = new Date(2026, 11, 22);

describe('Incidentes — estados e contadores', () => {
  const lista = [{ status: 'aberto' }, { status: 'em_investigacao' }, { status: 'em_tratamento' }, { status: 'contido' }, { status: 'resolvido' }];
  it('"em tratamento" tem estado próprio, filtrável', () => {
    expect(estadoIncidente({ status: 'em_tratamento' })).toBe('tratamento');
    expect(lista.filter((i) => estadoIncidente(i) === 'tratamento')).toHaveLength(1);
    expect(lista.filter((i) => estadoIncidente(i) === 'investigacao')).toHaveLength(1);
  });
  it('o cartão "Em investigação" soma investigação e tratamento; "em curso" inclui os quatro', () => {
    const c = contarIncidentes(lista);
    expect(c.investigacao).toBe(2);
    expect(c.abertos).toBe(1);
    expect(c.emCurso).toBe(4);
    expect(isIncidenteEmCurso({ status: 'em_tratamento' })).toBe(true);
  });
});

describe('Solicitações de titulares — agrupamento sem conversão', () => {
  const lista = [
    { status: 'pendente' }, { status: 'em_andamento' }, { status: 'em_andamento' },
    { status: 'concluida', prazo_resposta: '2026-10-28', data_resposta: '2026-10-20T10:00:00Z' },
    { status: 'concluida', prazo_resposta: '2026-10-28', data_resposta: '2026-11-02T10:00:00Z' },
  ];
  it('pendentes = só as em curso (1 pendente + 2 em andamento)', () => {
    expect(contarSolicitacoesEmCurso(lista)).toBe(3);
  });
  it('"concluída" é encerrada mas não vira "atendida"', () => {
    expect(isSolicitacaoEncerrada({ status: 'concluida' })).toBe(true);
    expect(lista.filter((s) => s.status === 'atendida')).toHaveLength(0);
  });
  it('os dois estados gravados entram no filtro com o próprio nome', () => {
    expect(estadosForaDaLista(lista, ['pendente', 'atendida', 'rejeitada'])).toEqual(['concluida', 'em_andamento']);
  });
  it('encerrada só acusa atraso histórico quando a resposta saiu depois do prazo', () => {
    expect(foiRespondidaComAtraso(lista[3])).toBe(false);
    expect(foiRespondidaComAtraso(lista[4])).toBe(true);
    expect(foiRespondidaComAtraso({ status: 'em_andamento', prazo_resposta: '2026-01-01', data_resposta: '2026-02-01' })).toBe(false);
  });
});

describe('Licenças — status cadastrado x prazo', () => {
  const lista = [
    { status: 'ativa', data_vencimento: '2027-06-01' },
    { status: 'ativa', data_vencimento: '2027-06-01' },
    { status: 'ativa', data_vencimento: '2026-11-01' },
    { status: 'vencida', data_vencimento: '2026-10-01' },
    { status: 'cancelada', data_vencimento: '2027-06-01' },
    { status: 'cancelada', data_vencimento: '2026-01-01' },
  ];
  it('cancelada com vencimento futuro não entra em "Em dia"', () => {
    const c = contarLicencas(lista, hoje);
    expect(c.emDia).toBe(2);
    expect(c.canceladas).toBe(2);
  });
  it('cartão e filtro "Com data vencida" usam o mesmo corte', () => {
    const c = contarLicencas(lista, hoje);
    expect(c.vencidas).toBe(2);
    expect(lista.filter((l) => isLicencaComDataVencida(l, hoje))).toHaveLength(c.vencidas);
    // o status cadastrado continua a ser outra conta
    expect(lista.filter((l) => l.status === 'vencida')).toHaveLength(1);
  });
});

describe('Novo risco — pendências', () => {
  it('a etapa de avaliação não avança sem probabilidade e impacto', () => {
    expect(pendenciasDaEtapa('avaliacao', { probabilidade_inicial: '', impacto_inicial: '' })).toEqual(['probabilidade_inicial', 'impacto_inicial']);
    expect(pendenciasDaEtapa('avaliacao', { probabilidade_inicial: '3', impacto_inicial: '4' })).toEqual([]);
    expect(pendenciasDaEtapa('identificacao', {})).toEqual([]);
  });
  it('a finalização lista todas as pendências, por etapa', () => {
    const p = pendenciasParaFinalizar({ categoria_id: '', responsavel: 'u-1', probabilidade_inicial: '', impacto_inicial: '2' });
    expect(p.map((x) => x.campo)).toEqual(['categoria_id', 'probabilidade_inicial']);
    expect(resumoDasPendencias(p, (e) => e.toUpperCase(), (c) => c)).toBe('IDENTIFICACAO: categoria_id · AVALIACAO: probabilidade_inicial');
    expect(pendenciasParaFinalizar({ categoria_id: 'c', responsavel: 'u', probabilidade_inicial: '1', impacto_inicial: '1' })).toEqual([]);
  });
});

describe('Rótulos legíveis', () => {
  it('a trilha do ativo não mostra JSON nem códigos com underscore', () => {
    const linhas = linhasDeValores(
      { id: 'x', empresa_id: 'e', nome: 'Servidor de testes', status: 'em_manutencao', tags: ['a_b'], vazio: null, attr: { tipo_dispositivo: 'notebook' } },
      (c) => c,
    );
    const texto = linhas.map((l) => `${l.campo}: ${l.valor}`).join('\n');
    expect(texto).not.toMatch(/[{}"]/);
    expect(linhas.map((l) => l.campo)).toEqual(['nome', 'status', 'tags', 'attr']);
    expect(linhas.find((l) => l.campo === 'status')!.valor).not.toContain('_');
    expect(linhas.find((l) => l.campo === 'nome')!.valor).toBe('Servidor de testes');
  });
  it('a ficha de um ativo Software não se chama Hardware', () => {
    expect(tituloDaSecaoPrincipal('software', false)).toBe('ativoFicha.software');
    expect(tituloDaSecaoPrincipal('hardware', false)).toBe('ativoFicha.hardware');
    expect(tituloDaSecaoPrincipal('rede', true)).toBe('ativoFicha.recurso');
    expect(tituloDaSecaoPrincipal('processo', false)).toBe('ativoFicha.detalhesDoAtivo');
  });
});

describe('Avaliação de requisito — aviso não bloqueante', () => {
  it('avisa conforme sem evidência e N/A sem justificativa; nunca nos demais casos', () => {
    expect(avisoDaAvaliacao('conforme', '', 0)).toBe('gapUi.drawer.avisoConformeSemProva');
    expect(avisoDaAvaliacao('conforme', 'Controle herdado do grupo', 0)).toBe('gapUi.drawer.avisoConformeSemEvidencia');
    expect(avisoDaAvaliacao('conforme', '', 2)).toBeNull();
    expect(avisoDaAvaliacao('conforme', '', 0, true)).toBeNull();
    expect(avisoDaAvaliacao('nao_aplicavel', ' ', 0)).toBe('gapUi.drawer.avisoNaSemJustificativa');
    expect(avisoDaAvaliacao('nao_aplicavel', 'Fora do escopo', 0)).toBeNull();
    expect(avisoDaAvaliacao('parcial', '', 0)).toBeNull();
  });
});

describe('Painel de detalhe', () => {
  const base = { onOpenChange: () => {}, fields: [{ label: 'Campo', value: 'Valor' }] };
  it('ao fechar mantém o último registro em vez do título genérico', () => {
    const { rerender } = render(<LanguageProvider><RecordDetailDrawer open title="Incidente de teste" {...base} /></LanguageProvider>);
    expect(screen.getByRole('heading', { name: 'Incidente de teste' })).toBeInTheDocument();
    rerender(<LanguageProvider><RecordDetailDrawer open={false} title={undefined} onOpenChange={() => {}} /></LanguageProvider>);
    expect(screen.queryByText('Detalhe do registo')).toBeNull();
    expect(screen.queryByText('Detalhes')).toBeNull();
  });
  it('a barra de ações fica numa linha própria, fora da linha do título', () => {
    render(
      <LanguageProvider>
        <RecordDetailDrawer open title="Incidente de teste" {...base} actionsBar={<button>Adicionar tratamento</button>} />
      </LanguageProvider>,
    );
    const barra = screen.getByTestId('detail-actions-bar');
    const titulo = screen.getByRole('heading', { name: 'Incidente de teste' });
    expect(barra.contains(titulo)).toBe(false);
    expect(titulo.parentElement!.parentElement!.contains(barra)).toBe(false);
    expect(screen.getByRole('button', { name: 'Adicionar tratamento' })).toBeInTheDocument();
  });
  it('a aba controlada não volta à visão geral ao reabrir', () => {
    const links = [{ title: 'Tratamentos', items: [{ id: '1', label: 'Isolar servidor' }] }];
    const { rerender } = render(<LanguageProvider><RecordDetailDrawer open title="A" {...base} links={links} tab="ligacoes" /></LanguageProvider>);
    expect(screen.getByText('Isolar servidor')).toBeInTheDocument();
    rerender(<LanguageProvider><RecordDetailDrawer open={false} title="A" {...base} links={links} tab="ligacoes" /></LanguageProvider>);
    rerender(<LanguageProvider><RecordDetailDrawer open title="A" {...base} links={links} tab="ligacoes" /></LanguageProvider>);
    expect(screen.getByText('Isolar servidor')).toBeInTheDocument();
  });
});

describe('ISO 27001 — numeração das categorias', () => {
  const cat = (categoria: string, extra = {}) => ({ categoria, score: 0, conforme: 0, parcial: 0, nao_conforme: 0, nao_aplicavel: 0, total: 3, ...extra });
  it('a lateral numera pela ordem recebida (a da norma), mesmo com busca', () => {
    render(
      <LanguageProvider>
        <CategorySidebar categories={[cat('Contexto'), cat('Liderança'), cat('Apoio')]} active={undefined} onSelect={() => {}} />
      </LanguageProvider>,
    );
    expect(screen.getByText('1. Contexto')).toBeInTheDocument();
    expect(screen.getByText('3. Apoio')).toBeInTheDocument();
    fireEvent.change(screen.getByRole('textbox'), { target: { value: 'apoio' } });
    expect(screen.getByText('3. Apoio')).toBeInTheDocument();
    expect(screen.queryByText('1. Apoio')).toBeNull();
  });
});
