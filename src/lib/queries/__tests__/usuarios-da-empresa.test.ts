import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({ rpc: vi.fn() }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: { rpc: mocks.rpc } }));

import { perfisEmFalta } from '../usuarios-da-empresa';

const equipa = [
  { user_id: 'cons', nome: 'Consultora', email: 'c@c.pt', role: 'user', foto_url: null },
  { user_id: 'outro', nome: 'Outro', email: 'o@c.pt', role: 'admin', foto_url: null },
];

beforeEach(() => { mocks.rpc.mockReset(); mocks.rpc.mockResolvedValue({ data: equipa, error: null }); });

describe('perfisEmFalta', () => {
  it('numa empresa comum (todos encontrados) não pergunta nada à base', async () => {
    expect(await perfisEmFalta(['a', 'b'], [{ user_id: 'a' }, { user_id: 'b' }])).toEqual([]);
    expect(mocks.rpc).not.toHaveBeenCalled();
  });

  it('num espaço de cliente, devolve da equipa da consultoria só quem faltava', async () => {
    const r = await perfisEmFalta(['a', 'cons'], [{ user_id: 'a' }]);
    expect(mocks.rpc).toHaveBeenCalledWith('usuarios_da_empresa');
    expect(r.map((p) => p.user_id)).toEqual(['cons']);
  });

  it('id que ninguém conhece continua em falta', async () => {
    expect(await perfisEmFalta(['fantasma'], [])).toEqual([]);
  });
});
