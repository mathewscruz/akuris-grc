/**
 * A ficha do relato mostra a cada papel só o que ele pode ver e fazer.
 * (A fronteira é o servidor; isto garante que a tela não oferece o que ele nega.)
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router-dom';
import { DenunciaDialog } from '@/components/denuncia/DenunciaDialog';

const mocks = vi.hoisted(() => ({ rpc: vi.fn(), capacidades: {} as Record<string, unknown> }));

function cadeia(resultado: unknown) {
  const alvo: Record<string, unknown> = {};
  const proxy: unknown = new Proxy(alvo, {
    get: (_t, prop) => {
      if (prop === 'then') return (ok: (v: unknown) => unknown) => Promise.resolve(resultado).then(ok);
      return () => proxy;
    },
  });
  return proxy;
}

vi.mock('@/integrations/supabase/client', () => ({
  supabase: {
    rpc: mocks.rpc,
    from: () => cadeia({ data: [], error: null }),
    auth: { getUser: () => Promise.resolve({ data: { user: { id: 'eu' } } }) },
    storage: { from: () => ({}) },
  },
}));
vi.mock('@/contexts/LanguageContext', () => ({ useLanguage: () => ({ t: (k: string) => k, locale: 'pt-PT' }) }));
vi.mock('@/components/AuthProvider', () => ({ useAuth: () => ({ user: { id: 'eu' }, profile: { empresa_id: 'emp' } }) }));
vi.mock('@/hooks/useEmpresaId', () => ({ useEmpresaId: () => ({ empresaId: 'emp' }) }));
vi.mock('@/hooks/useIntegrationNotify', () => ({ useIntegrationNotify: () => ({ notify: vi.fn() }) }));
vi.mock('@/hooks/use-toast', () => ({ useToast: () => ({ toast: vi.fn() }) }));
vi.mock('@/hooks/usePermissions', () => ({ usePermissions: () => ({ canAccess: () => true }) }));
vi.mock('@/hooks/useJurisdicao', () => ({ useJurisdicao: () => ({ jurisdicao: 'PT_EU' }) }));

const relato = {
  id: 'caso-1', empresa_id: 'emp', protocolo: 'DEN-TESTE', titulo: 'Relato fictício', descricao: 'Texto',
  status: 'em_investigacao', gravidade: 'medio', anonima: false, nivel_identificacao: 'confidencial',
  responsavel_id: 'eu', created_at: '2026-12-01T10:00:00Z', prazo_retorno: null, prazo_acusacao: null,
  data_acusacao_recebimento: '2026-12-02T10:00:00Z', conservacao_suspensa: false, conservacao_motivo: null,
};

function montar(capacidades: Record<string, unknown>) {
  mocks.capacidades = capacidades;
  mocks.rpc.mockImplementation((nome: string) => {
    if (nome === 'capacidades_no_caso') return Promise.resolve({ data: mocks.capacidades, error: null });
    if (nome === 'identidade_do_denunciante')
      return Promise.resolve({ data: { nome: 'Pessoa Fictícia', email: 'ficticia@example.com' }, error: null });
    return Promise.resolve({ data: [], error: null });
  });
  const cliente = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(
    <QueryClientProvider client={cliente}>
      <MemoryRouter>
        <DenunciaDialog denuncia={relato} open onOpenChange={() => {}} onDenunciaAtualizada={() => {}} />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

const chamou = (nome: string) => mocks.rpc.mock.calls.some((c) => c[0] === nome);
const abrirTratamento = () => {
  const aba = screen.getByRole('tab', { name: 'denunciasAdmin.dialog.tabTratamento' });
  fireEvent.mouseDown(aba);
  fireEvent.click(aba);
};

beforeEach(() => {
  mocks.rpc.mockReset();
  /* O jsdom não tem ResizeObserver nem scrollIntoView, que as abas e a conversa usam. */
  vi.stubGlobal('ResizeObserver', class { observe() {} unobserve() {} disconnect() {} });
  Element.prototype.scrollIntoView = () => {};
});
afterEach(cleanup);

describe('ficha do relato por papel', () => {
  it('investigador: trata, mas não vê a identidade nem a pede ao servidor', async () => {
    montar({ papel: 'investigador', ver: true, tratar: true, decidir: false, identidade: false, conservacao: false });
    await screen.findByText('denunciasAdmin.papeis.identidadeRestrita');
    expect(screen.queryByText('Pessoa Fictícia')).not.toBeInTheDocument();
    expect(chamou('identidade_do_denunciante')).toBe(false);

    abrirTratamento();
    expect(await screen.findByRole('button', { name: /denunciasAdmin.dialog.saveChanges/ })).toBeVisible();
    expect(screen.getByText('denunciasAdmin.papeis.soGestorDecide')).toBeVisible();
    expect(screen.getByRole('combobox', { name: 'denunciasAdmin.dialog.labelResponsavel' })).toBeDisabled();
  });

  it('gestor: vê a identidade e pode atribuir', async () => {
    montar({ papel: 'gestor', ver: true, tratar: true, decidir: true, identidade: true, conservacao: true });
    expect(await screen.findByText('Pessoa Fictícia')).toBeVisible();
    expect(screen.queryByText('denunciasAdmin.papeis.identidadeRestrita')).not.toBeInTheDocument();

    abrirTratamento();
    await screen.findByRole('button', { name: /denunciasAdmin.dialog.saveChanges/ });
    expect(screen.getByRole('combobox', { name: 'denunciasAdmin.dialog.labelResponsavel' })).not.toBeDisabled();
    expect(screen.queryByText('denunciasAdmin.papeis.soGestorDecide')).not.toBeInTheDocument();
  });

  it('leitor: lê e não tem como gravar', async () => {
    montar({ papel: 'leitor', ver: true, tratar: false, decidir: false, identidade: false, conservacao: false });
    await screen.findByText('denunciasAdmin.papeis.identidadeRestrita');
    abrirTratamento();
    await waitFor(() =>
      expect(screen.getByRole('combobox', { name: 'denunciasAdmin.dialog.labelStatus' })).toBeDisabled(),
    );
    expect(screen.queryByRole('button', { name: /denunciasAdmin.dialog.saveChanges/ })).not.toBeInTheDocument();
  });
});
