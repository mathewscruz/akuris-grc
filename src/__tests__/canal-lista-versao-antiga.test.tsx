/**
 * Quando o servidor recusa a leitura da lista (aba numa versão anterior às
 * regras atuais), a lista diz o que fazer em vez de aparecer vazia.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router-dom';
import { DenunciasDashboard } from '@/components/denuncia/DenunciasDashboard';

const mocks = vi.hoisted(() => ({ resultado: { data: [], error: null } as { data: unknown; error: unknown } }));

function cadeia() {
  const proxy: unknown = new Proxy({}, {
    get: (_t, prop) => {
      if (prop === 'then') return (ok: (v: unknown) => unknown) => Promise.resolve(mocks.resultado).then(ok);
      return () => proxy;
    },
  });
  return proxy;
}

vi.mock('@/integrations/supabase/client', () => ({
  supabase: {
    rpc: () => Promise.resolve({ data: null, error: null }),
    from: () => cadeia(),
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

function montar() {
  render(
    <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
      <MemoryRouter><DenunciasDashboard /></MemoryRouter>
    </QueryClientProvider>,
  );
}

beforeEach(() => {
  vi.stubGlobal('ResizeObserver', class { observe() {} unobserve() {} disconnect() {} });
  vi.spyOn(console, 'error').mockImplementation(() => {});
});
afterEach(() => { cleanup(); vi.restoreAllMocks(); vi.unstubAllGlobals(); });

describe('lista de denúncias numa aba desatualizada', () => {
  it('recusa de permissão do servidor mostra o pedido para atualizar a página', async () => {
    mocks.resultado = { data: null, error: { code: '42501', message: 'permission denied for table denuncias' } };
    montar();
    expect(await screen.findByText('denunciasAdmin.dashboard.versaoAntiga')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'denunciasAdmin.dashboard.versaoAntigaAcao' })).toBeTruthy();
  });

  it('lista carregada normalmente não mostra o pedido', async () => {
    mocks.resultado = { data: [], error: null };
    montar();
    await screen.findByRole('table').catch(() => null);
    expect(screen.queryByText('denunciasAdmin.dashboard.versaoAntiga')).toBeNull();
  });
});
