import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import { useUsuariosEmpresa } from '../useUsuariosEmpresa';

const mocks = vi.hoisted(() => ({ rpc: vi.fn(), from: vi.fn() }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: { rpc: mocks.rpc, from: mocks.from } }));
vi.mock('@/components/AuthProvider', () => ({ useAuth: () => ({ profile: { empresa_id: 'e1' } }) }));

const wrapper = ({ children }: { children: ReactNode }) => (
  <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>{children}</QueryClientProvider>
);
beforeEach(() => { mocks.rpc.mockReset(); mocks.from.mockReset(); });
afterEach(cleanup);

describe('useUsuariosEmpresa', () => {
  it('pede à base as pessoas da empresa atual, incluindo a equipa da consultoria num espaço', async () => {
    const linhas = [
      { user_id: 'c1', nome: 'Ana (consultora)', email: 'ana@c.pt', role: 'user', foto_url: null },
      { user_id: 'u2', nome: 'Bruno', email: 'b@e1.pt', role: 'admin', foto_url: null },
    ];
    mocks.rpc.mockResolvedValue({ data: linhas, error: null });
    const { result } = renderHook(useUsuariosEmpresa, { wrapper });
    await waitFor(() => expect(result.current.data).toEqual(linhas));
    expect(mocks.rpc).toHaveBeenCalledWith('usuarios_da_empresa');
    expect(mocks.from).not.toHaveBeenCalled();
  });

  it('erro da base chega a quem usa o hook', async () => {
    mocks.rpc.mockResolvedValue({ data: null, error: { message: 'boom' } });
    const { result } = renderHook(useUsuariosEmpresa, { wrapper });
    await waitFor(() => expect(result.current.isError).toBe(true));
  });
});
