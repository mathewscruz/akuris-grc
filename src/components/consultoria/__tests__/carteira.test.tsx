import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router-dom';
import type { Consultoria } from '@/hooks/useConsultoria';
import ConsultoriaPage from '@/pages/Consultoria';

const mocks = vi.hoisted(() => ({ rpc: vi.fn(), entrar: vi.fn(), estado: null as unknown as Consultoria }));
vi.mock('@/integrations/supabase/client', () => ({
  supabase: {
    rpc: mocks.rpc,
    from: () => ({ select: () => ({ eq: () => ({ order: () => Promise.resolve({ data: [], error: null }) }) }) }),
  },
}));
vi.mock('@/hooks/useConsultoria', () => ({ useConsultoria: () => mocks.estado }));
vi.mock('@/lib/consultoria/troca-de-empresa', () => ({ entrarEmpresa: mocks.entrar }));
vi.mock('@/components/AuthProvider', () => ({ useAuth: () => ({ profile: { user_id: 'u1', empresa_id: 'c1' } }) }));
vi.mock('@/contexts/LanguageContext', () => ({
  useLanguage: () => ({ t: (k: string, p?: Record<string, unknown>) => (p ? `${k} ${JSON.stringify(p)}` : k), locale: 'pt' }),
}));

const linhas = [
  { empresa_id: 'e1', nome: 'Cliente E1', arquivado: false, aderencia_media: 80, riscos_altos: 2, incidentes_abertos: 1,
    tarefas_atrasadas: 0, creditos_gastos: 3, ultima_atividade: '2026-12-01T10:00:00Z' },
  { empresa_id: 'e2', nome: 'Cliente E2', arquivado: false, aderencia_media: null, riscos_altos: 0, incidentes_abertos: 0,
    tarefas_atrasadas: 0, creditos_gastos: 0, ultima_atividade: null },
];
const admin: Consultoria = {
  carregado: true, eConsultoria: true, emEspaco: false, podeGerir: true, casa: { id: 'c1', nome: 'Consultoria C' },
  espacoAtual: null, espacos: [{ id: 'e1', nome: 'Cliente E1' }, { id: 'e2', nome: 'Cliente E2' }], limiteEspacos: 2, espacosAtivos: 2,
};

function montar() {
  return render(
    <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
      <MemoryRouter><ConsultoriaPage /></MemoryRouter>
    </QueryClientProvider>,
  );
}

beforeEach(() => {
  mocks.rpc.mockReset(); mocks.entrar.mockReset(); mocks.estado = { ...admin };
  mocks.rpc.mockImplementation((fn: string) => Promise.resolve(fn === 'consultoria_carteira' ? { data: linhas, error: null } : { data: null, error: null }));
  globalThis.ResizeObserver ??= class { observe() {} unobserve() {} disconnect() {} } as never;
});
afterEach(cleanup);

describe('carteira de clientes', () => {
  it('lista os clientes e diz quantos espaços estão em uso', async () => {
    montar();
    // A tabela desenha a versão larga e a de cartões (telemóvel): cada cliente aparece duas vezes.
    expect((await screen.findAllByText('Cliente E1')).length).toBeGreaterThan(0);
    expect(screen.getAllByText('Cliente E2').length).toBeGreaterThan(0);
    expect(screen.getByText('consultoria.carteira.uso {"usados":2,"limite":2}')).toBeInTheDocument();
  });

  it('com o limite atingido, "Novo cliente" explica porquê em vez de abrir', async () => {
    montar();
    await screen.findAllByText('Cliente E1');
    const novo = screen.getByRole('button', { name: 'consultoria.carteira.novo' });
    expect(novo).toBeDisabled();
    expect(screen.getByText('consultoria.carteira.limiteAtingido {"limite":2}')).toBeInTheDocument();
  });

  it('"Entrar" leva para o cliente', async () => {
    montar();
    await screen.findAllByText('Cliente E1');
    fireEvent.click(screen.getAllByRole('button', { name: 'consultoria.carteira.entrar' })[0]);
    await waitFor(() => expect(mocks.entrar).toHaveBeenCalledWith('e1'));
  });

  it('consultor (não admin) não gere: sem novo cliente, equipa nem arquivar', async () => {
    mocks.estado = { ...admin, podeGerir: false };
    montar();
    await screen.findAllByText('Cliente E1');
    expect(screen.queryByRole('button', { name: 'consultoria.carteira.novo' })).toBeNull();
    expect(screen.queryAllByRole('button', { name: 'consultoria.carteira.equipa' })).toHaveLength(0);
    expect(screen.queryAllByRole('button', { name: 'consultoria.carteira.arquivar' })).toHaveLength(0);
  });
});
