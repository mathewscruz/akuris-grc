import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { VirarEspacoDialog } from '@/components/configuracoes/VirarEspacoDialog';

const mocks = vi.hoisted(() => ({ rpc: vi.fn(), invoke: vi.fn(), ordem: [] as string[] }));
vi.mock('@/integrations/supabase/client', () => ({
  supabase: {
    rpc: mocks.rpc,
    functions: { invoke: mocks.invoke },
    from: () => ({
      select: () => ({
        eq: () => ({
          order: () => Promise.resolve({
            data: [
              { id: 'p-grc', nome: 'GRC Manager', permite_espacos_cliente: false },
              { id: 'p-partner', nome: 'Partner', permite_espacos_cliente: true },
            ],
            error: null,
          }),
        }),
      }),
    }),
  },
}));
vi.mock('@/contexts/LanguageContext', () => ({
  useLanguage: () => ({ t: (k: string, p?: Record<string, unknown>) => (p ? `${k} ${JSON.stringify(p)}` : k), locale: 'pt' }),
}));
vi.mock('@/lib/toast', () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

function montar(onDone = vi.fn()) {
  render(
    <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
      <VirarEspacoDialog espaco={{ id: 'e1', nome: 'Cliente E1' }} onOpenChange={vi.fn()} onDone={onDone} />
    </QueryClientProvider>,
  );
  return onDone;
}

async function preencher() {
  fireEvent.click(await screen.findByRole('radio', { name: 'GRC Manager' }));
  fireEvent.change(screen.getByLabelText('adminAkuris.virada.adminNome'), { target: { value: 'Ana Cliente' } });
  fireEvent.change(screen.getByLabelText('adminAkuris.virada.adminEmail'), { target: { value: 'ana@cliente.pt' } });
  fireEvent.click(screen.getByRole('button', { name: 'adminAkuris.virada.confirmar' }));
}

beforeEach(() => {
  mocks.ordem = [];
  mocks.rpc.mockReset().mockImplementation((fn: string) => { mocks.ordem.push(fn); return Promise.resolve({ data: null, error: null }); });
  mocks.invoke.mockReset().mockImplementation((fn: string) => { mocks.ordem.push(fn); return Promise.resolve({ data: { ok: true }, error: null }); });
});
afterEach(cleanup);

describe('virar o espaço em conta própria', () => {
  it('o plano Partner não é opção', async () => {
    montar();
    expect(await screen.findByRole('radio', { name: 'GRC Manager' })).toBeInTheDocument();
    expect(screen.queryByRole('radio', { name: 'Partner' })).toBeNull();
  });

  it('confirma: vira na base e depois convida o primeiro admin do cliente', async () => {
    const onDone = montar();
    await preencher();
    await waitFor(() => expect(mocks.ordem).toEqual(['akuris_virar_espaco', 'create-user']));
    expect(mocks.rpc).toHaveBeenCalledWith('akuris_virar_espaco',
      { p_espaco: 'e1', p_plano_id: 'p-grc', p_status_licenca: 'trial' });
    expect(mocks.invoke).toHaveBeenCalledWith('create-user', {
      body: { email: 'ana@cliente.pt', nome: 'Ana Cliente', role: 'admin', empresa_id: 'e1' },
    });
    await waitFor(() => expect(onDone).toHaveBeenCalled());
  });

  it('se o convite falha, a virada fica e oferece "Tentar convite de novo" (só o convite)', async () => {
    mocks.invoke.mockImplementationOnce((fn: string) => { mocks.ordem.push(fn); return Promise.resolve({ data: null, error: new Error('smtp') }); });
    montar();
    await preencher();
    const denovo = await screen.findByRole('button', { name: 'adminAkuris.virada.tentarConvite' });
    fireEvent.click(denovo);
    await waitFor(() => expect(mocks.ordem).toEqual(['akuris_virar_espaco', 'create-user', 'create-user']));
    expect(mocks.rpc).toHaveBeenCalledTimes(1);
  });
});
