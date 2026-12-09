import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({ rpc: vi.fn(), toastError: vi.fn() }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: { rpc: mocks.rpc } }));
vi.mock('@/lib/toast', () => ({ toast: { error: mocks.toastError } }));

import { avisarOutrasAbas, entrarEmpresa, ouvirOutrasAbas } from '../troca-de-empresa';

const assign = vi.fn();
let postMessage: ReturnType<typeof vi.fn>;

beforeEach(() => {
  mocks.rpc.mockReset();
  mocks.toastError.mockReset();
  assign.mockReset();
  postMessage = vi.fn();
  vi.stubGlobal('BroadcastChannel', vi.fn(() => ({ postMessage, close: vi.fn(), onmessage: null })));
  Object.defineProperty(window, 'location', { configurable: true, value: { ...window.location, assign } });
});
afterEach(() => { vi.unstubAllGlobals(); });

describe('entrarEmpresa', () => {
  it('troca na base, avisa as outras abas e recarrega a aplicação', async () => {
    mocks.rpc.mockResolvedValue({ data: { empresa_id: 'e1' }, error: null });
    await entrarEmpresa('e1');
    expect(mocks.rpc).toHaveBeenCalledWith('entrar_empresa', { p_empresa_id: 'e1' });
    expect(postMessage).toHaveBeenCalledWith({ empresaId: 'e1' });
    expect(assign).toHaveBeenCalledWith('/dashboard');
  });

  it('vai para o destino pedido em vez do painel', async () => {
    mocks.rpc.mockResolvedValue({ data: { empresa_id: 'e1' }, error: null });
    await entrarEmpresa('e1', '/consultoria');
    expect(assign).toHaveBeenCalledWith('/consultoria');
  });

  it('se a base recusar, não recarrega e avisa', async () => {
    mocks.rpc.mockResolvedValue({ data: null, error: { message: 'Sem acesso a esta empresa' } });
    await expect(entrarEmpresa('e2')).resolves.toBe(false);
    expect(assign).not.toHaveBeenCalled();
    expect(postMessage).not.toHaveBeenCalled();
    expect(mocks.toastError).toHaveBeenCalledTimes(1);
  });
});

describe('outras abas', () => {
  it('quem ouve recebe a empresa nova', () => {
    let canal: { onmessage: ((e: MessageEvent) => void) | null } = { onmessage: null };
    vi.stubGlobal('BroadcastChannel', vi.fn(() => { canal = { onmessage: null, postMessage, close: vi.fn() } as never; return canal; }));
    const recebido = vi.fn();
    const parar = ouvirOutrasAbas(recebido);
    canal.onmessage?.({ data: { empresaId: 'e9' } } as MessageEvent);
    expect(recebido).toHaveBeenCalledWith('e9');
    parar();
  });

  it('sem BroadcastChannel, usa o evento de storage', () => {
    vi.stubGlobal('BroadcastChannel', undefined);
    const recebido = vi.fn();
    const parar = ouvirOutrasAbas(recebido);
    avisarOutrasAbas('e7');
    window.dispatchEvent(new StorageEvent('storage', { key: 'akuris:empresa-ativa', newValue: JSON.stringify({ empresaId: 'e7', t: 1 }) }));
    expect(recebido).toHaveBeenCalledWith('e7');
    parar();
  });
});
