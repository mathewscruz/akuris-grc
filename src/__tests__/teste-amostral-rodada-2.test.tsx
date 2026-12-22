/**
 * Regressões da segunda rodada do teste amostral: histórico do plano de ação,
 * formulário que não se esvazia ao fechar, resultado do teste de controle por
 * escolha explícita, nota do residual e campos obrigatórios do tratamento.
 */
import * as React from 'react';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { LanguageProvider } from '@/contexts/LanguageContext';
import { persistExplicitLocale } from '@/lib/i18n-locale';

const escritas = vi.hoisted(() => ({ insert: vi.fn(), update: vi.fn() }));
vi.mock('@/integrations/supabase/client', () => {
  const cadeia = (): any => new Proxy(function () {}, {
    get: (_t, prop) => {
      if (prop === 'then') return (ok: (v: unknown) => unknown) => Promise.resolve({ data: [], error: null }).then(ok);
      if (prop === 'insert') return (...a: unknown[]) => { escritas.insert(...a); return cadeia(); };
      if (prop === 'update') return (...a: unknown[]) => { escritas.update(...a); return cadeia(); };
      return () => cadeia();
    },
  });
  return {
    supabase: {
      from: () => cadeia(),
      auth: {
        getSession: () => Promise.resolve({ data: { session: null } }),
        getUser: () => Promise.resolve({ data: { user: { id: 'u-1' } } }),
        onAuthStateChange: () => ({ data: { subscription: { unsubscribe: () => {} } } }),
      },
    },
  };
});
vi.mock('@/components/AuthProvider', () => ({ useAuth: () => ({ user: { id: 'u-1' }, profile: { empresa_id: 'e-1', user_id: 'u-1' } }) }));
vi.mock('@/components/riscos/UserSelect', () => ({ UserSelect: () => null }));
vi.mock('@/components/common/EntidadeSelect', () => ({ EntidadeSelect: () => null }));
vi.mock('@/components/controles/RiscoSelect', () => ({ RiscoSelect: () => null }));
vi.mock('@/components/controles/AuditoriasMultiSelect', () => ({ AuditoriasMultiSelect: () => null }));
vi.mock('@/hooks/useIntegrationNotify', () => ({ useIntegrationNotify: () => ({ notify: () => {} }) }));
/* O diálogo fica montado depois de `open` passar a falso, como durante a
   animação de fechamento no navegador (no jsdom ele sumiria de imediato). */
vi.mock('@/components/ui/dialog', async (orig) => {
  const real = await orig<typeof import('@/components/ui/dialog')>();
  return { ...real, Dialog: (p: any) => React.createElement(real.Dialog, { ...p, open: true }) };
});
vi.stubGlobal('ResizeObserver', class { observe() {} unobserve() {} disconnect() {} });
persistExplicitLocale('pt-BR');
afterEach(() => { cleanup(); localStorage.clear(); persistExplicitLocale('pt-BR'); escritas.insert.mockClear(); escritas.update.mockClear(); });

import { PlanoAcaoDialog } from '@/components/planos-acao/PlanoAcaoDialog';
import { PlanoAcaoDetailDrawer } from '@/components/planos-acao/PlanoAcaoDetailDrawer';
import ControleDialog from '@/components/controles/ControleDialog';
import ControlesTestesDialog from '@/components/controles/ControlesTestesDialog';
import { ScoreBlock } from '@/components/riscos/RiscoVisuals';
import { residualIgualAoInerente } from '@/components/riscos/risco-pendencias';
import { makeTratamentoSchema } from '@/components/riscos/TratamentoForm';
import { useLanguage } from '@/contexts/LanguageContext';

const Tudo = ({ children }: { children: React.ReactNode }) => (
  <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
    <LanguageProvider>{children}</LanguageProvider>
  </QueryClientProvider>
);
const valores = () => screen.getAllByRole('textbox', { hidden: true }).map((e) => (e as HTMLInputElement).value);

describe('formulário não se esvazia enquanto fecha', () => {
  it('plano de ação mantém o conteúdo quando fecha e a página limpa o plano em edição', () => {
    const plano = { id: 'p-1', titulo: 'Plano fictício', status: 'pendente', prioridade: 'media' };
    const { rerender } = render(<Tudo><PlanoAcaoDialog open onOpenChange={() => {}} onSave={() => {}} plano={plano} /></Tudo>);
    expect(valores()).toContain('Plano fictício');
    rerender(<Tudo><PlanoAcaoDialog open={false} onOpenChange={() => {}} onSave={() => {}} plano={null} /></Tudo>);
    expect(valores()).toContain('Plano fictício');
  });
  it('controle mantém o nome ao fechar e não mostra o aviso de nome em falta', () => {
    const props = { onOpenChange: () => {}, controle: null, categorias: [] };
    const { rerender } = render(<Tudo><ControleDialog open {...props} /></Tudo>);
    fireEvent.change(document.getElementById('controle-nome')!, { target: { value: 'Controle fictício' } });
    rerender(<Tudo><ControleDialog open={false} {...props} /></Tudo>);
    expect((document.getElementById('controle-nome') as HTMLInputElement).value).toBe('Controle fictício');
    expect(document.getElementById('controle-nome')!.getAttribute('aria-invalid')).not.toBe('true');
  });
  it('ao reabrir para um registro novo, o formulário volta a ficar em branco', () => {
    const props = { onOpenChange: () => {}, controle: null, categorias: [] };
    const { rerender } = render(<Tudo><ControleDialog open {...props} /></Tudo>);
    fireEvent.change(document.getElementById('controle-nome')!, { target: { value: 'Controle fictício' } });
    rerender(<Tudo><ControleDialog open={false} {...props} /></Tudo>);
    rerender(<Tudo><ControleDialog open {...props} /></Tudo>);
    expect((document.getElementById('controle-nome') as HTMLInputElement).value).toBe('');
  });
});

describe('teste de controle — resultado por escolha explícita', () => {
  const controle = { id: 'c-1', nome: 'Controle fictício' };
  it('teste novo abre sem resultado e Guardar sem escolher é bloqueado', async () => {
    render(<Tudo><ControlesTestesDialog open onOpenChange={() => {}} controle={controle} /></Tudo>);
    const campo = document.getElementById('resultado')!;
    expect(campo.textContent).toContain('Escolha o resultado');
    expect(campo.textContent).not.toMatch(/Eficaz|Efetivo/);
    fireEvent.click(screen.getByRole('button', { name: 'Registrar', hidden: true }));
    expect(await screen.findByText('Escolha o resultado do teste.')).toBeInTheDocument();
    expect(escritas.insert).not.toHaveBeenCalled();
  });
  it('edição preserva o resultado gravado', () => {
    const teste = { id: 't-1', data_teste: '2026-01-10', resultado: 'ineficaz' } as any;
    render(<Tudo><ControlesTestesDialog open onOpenChange={() => {}} controle={controle} teste={teste} /></Tudo>);
    expect(document.getElementById('resultado')!.textContent).not.toContain('Escolha o resultado');
  });
});

describe('plano de ação — aba Histórico', () => {
  it('explica que alterações não são registradas e mostra as datas do próprio plano', async () => {
    const plano = { id: 'p-1', titulo: 'Plano fictício', status: 'em_andamento', prioridade: 'media', created_at: '2026-01-10T12:00:00Z', updated_at: '2026-01-11T12:00:00Z' };
    const cfg = new Proxy({}, { get: () => ({ label: 'x', tone: 'neutral', icon: () => null, mark: '' }) }) as any;
    render(<Tudo><PlanoAcaoDetailDrawer plano={plano} open onOpenChange={() => {}} onEdit={() => {}} onStatusChange={() => {}} statusConfig={cfg} prioridadeConfig={cfg} moduloLabels={{}} /></Tudo>);
    const aba = screen.getByRole('tab', { name: /Histórico/, hidden: true });
    fireEvent.mouseDown(aba, { button: 0 });
    const bloco = await waitFor(() => screen.getByTestId('plano-historico-vazio'));
    expect(bloco.textContent).toContain('ainda não são registradas');
    expect(bloco.textContent).toContain('Criado em');
    expect(bloco.textContent).toContain('Última atualização');
    expect(screen.queryByText('Sem histórico registrado')).toBeNull();
  });
});

describe('risco — residual igual ao inerente', () => {
  it('reconhece igualdade seja número ou texto, e não confunde quando difere ou falta', () => {
    expect(residualIgualAoInerente({ probabilidade_inicial: 1, impacto_inicial: 1, probabilidade_residual: '1', impacto_residual: 1 })).toBe(true);
    expect(residualIgualAoInerente({ probabilidade_inicial: 4, impacto_inicial: 4, probabilidade_residual: 2, impacto_residual: 4 })).toBe(false);
    expect(residualIgualAoInerente({ probabilidade_inicial: null, impacto_inicial: null, probabilidade_residual: null, impacto_residual: null })).toBe(false);
  });
  it('o bloco mostra a nota só quando a recebe', () => {
    const { rerender } = render(<Tudo><ScoreBlock label="Residual" nivel="Baixo" score={1} p="1" i="1" nota="Igual ao inerente" /></Tudo>);
    expect(screen.getByTestId('score-nota').textContent).toBe('Igual ao inerente');
    rerender(<Tudo><ScoreBlock label="Residual" nivel="Baixo" score={1} p="1" i="1" /></Tudo>);
    expect(screen.queryByTestId('score-nota')).toBeNull();
  });
});

describe('tratamento de risco — responsável e prazo', () => {
  let t: (k: string) => string = (k) => k;
  const Captura = () => { t = useLanguage().t as any; return null; };
  const preparar = () => render(<Tudo><Captura /></Tudo>);
  it('sem responsável e sem prazo, as duas pendências aparecem com texto do dicionário', () => {
    preparar();
    const r = makeTratamentoSchema(t).safeParse({ tipo_tratamento: 'mitigar', descricao: 'Ação fictícia' });
    expect(r.success).toBe(false);
    const erros = Object.fromEntries((r as any).error.issues.map((i: any) => [i.path[0], i.message]));
    expect(erros.responsavel).toBe('Defina quem executará o tratamento.');
    expect(erros.prazo).toBe('Defina um prazo para acompanhar o tratamento.');
  });
  it('com os dois preenchidos, passa', () => {
    preparar();
    const r = makeTratamentoSchema(t).safeParse({ tipo_tratamento: 'mitigar', descricao: 'Ação fictícia', responsavel: '11111111-1111-4111-8111-111111111111', prazo: new Date(2026, 5, 1) });
    expect(r.success).toBe(true);
  });
});
