import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import { useConsultoria } from '../useConsultoria';

const mocks = vi.hoisted(() => ({ rpc: vi.fn(), profile: { user_id: 'u1', empresa_id: 'b1' } as Record<string, unknown> | null }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: { rpc: mocks.rpc } }));
vi.mock('@/components/AuthProvider', () => ({ useAuth: () => ({ profile: mocks.profile }) }));

const wrapper = ({ children }: { children: ReactNode }) => (
  <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>{children}</QueryClientProvider>
);

function responder(contexto: Record<string, unknown>, carteira: Array<Record<string, unknown>> = []) {
  mocks.rpc.mockImplementation((fn: string) =>
    Promise.resolve(fn === 'consultoria_contexto' ? { data: contexto, error: null } : { data: carteira, error: null }));
}

beforeEach(() => { mocks.rpc.mockReset(); mocks.profile = { user_id: 'u1', empresa_id: 'b1' }; });
afterEach(cleanup);

describe('useConsultoria', () => {
  it('empresa B2B: nada de consultoria e não pede a carteira', async () => {
    responder({ casa_id: 'b1', casa_nome: 'B', e_consultoria: false, pode_gerir: false, em_espaco: false });
    const { result } = renderHook(useConsultoria, { wrapper });
    await waitFor(() => expect(result.current.carregado).toBe(true));
    expect(result.current.eConsultoria).toBe(false);
    expect(result.current.emEspaco).toBe(false);
    expect(result.current.espacos).toEqual([]);
    expect(mocks.rpc).not.toHaveBeenCalledWith('consultoria_carteira');
  });

  it('consultor dentro de um espaço: sabe a casa, o espaço e os clientes ativos', async () => {
    mocks.profile = { user_id: 'u1', empresa_id: 'e1' };
    responder(
      { casa_id: 'c1', casa_nome: 'Consultoria C', e_consultoria: true, pode_gerir: false, em_espaco: true,
        espaco_id: 'e1', espaco_nome: 'Cliente E1' },
      [{ empresa_id: 'e1', nome: 'Cliente E1', arquivado: false }, { empresa_id: 'e2', nome: 'Cliente E2', arquivado: true }],
    );
    const { result } = renderHook(useConsultoria, { wrapper });
    await waitFor(() => expect(result.current.espacos.length).toBe(1));
    expect(result.current.emEspaco).toBe(true);
    expect(result.current.casa).toEqual({ id: 'c1', nome: 'Consultoria C' });
    expect(result.current.espacoAtual).toEqual({ id: 'e1', nome: 'Cliente E1' });
    expect(result.current.espacos).toEqual([{ id: 'e1', nome: 'Cliente E1' }]);
  });

  it('sem sessão não pergunta nada', () => {
    mocks.profile = null;
    renderHook(useConsultoria, { wrapper });
    expect(mocks.rpc).not.toHaveBeenCalled();
  });
});
