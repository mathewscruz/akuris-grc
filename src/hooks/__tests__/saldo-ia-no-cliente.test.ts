import { describe, expect, it, vi } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { useAiCredits } from '@/hooks/useAiCredits';

const mocks = vi.hoisted(() => ({ rpc: vi.fn() }));
vi.mock('@/integrations/supabase/client', () => {
  const canal = { on: () => canal, subscribe: () => canal };
  return { supabase: { rpc: mocks.rpc, channel: () => canal, removeChannel: vi.fn() } };
});
// Dentro do espaço E1: a linha da empresa (o espaço) não tem consumo; quem paga é a consultoria.
vi.mock('@/components/AuthProvider', () => ({
  useAuth: () => ({
    profile: { empresa_id: 'e1', empresa_origem_id: 'c', role: 'user' },
    company: { creditos_consumidos: 0, plano: { creditos_franquia: 50 } },
  }),
}));

describe('saldo de IA dentro de um cliente', () => {
  it('mostra o saldo da consultoria que paga', async () => {
    mocks.rpc.mockResolvedValue({ data: { franquia: 50, consumidos: 50 }, error: null });
    const { result } = renderHook(() => useAiCredits());
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(mocks.rpc).toHaveBeenCalledWith('saldo_creditos_ia');
    expect(result.current.esgotado).toBe(true);
    expect(result.current.restantes).toBe(0);
  });
});
