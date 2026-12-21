import { describe, expect, it, vi } from 'vitest';
import { buscarVersaoPublicada, eRecusaDePermissao, haVersaoNova, recarregarUmaVez } from '@/lib/versao-publicada';

const guarda = () => {
  const m = new Map<string, string>();
  return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => { m.set(k, v); } };
};

describe('versão publicada', () => {
  it('só há versão nova quando a publicada é diferente da desta aba', () => {
    expect(haVersaoNova('a1', 'b2')).toBe(true);
    expect(haVersaoNova('a1', 'a1')).toBe(false);
  });

  it('sem resposta do servidor, ou em desenvolvimento, nunca pede recarga', () => {
    expect(haVersaoNova('a1', null)).toBe(false);
    expect(haVersaoNova('dev', 'b2')).toBe(false);
  });

  it('lê a versão do version.json e tolera falhas', async () => {
    const ok = vi.fn(async () => ({ ok: true, json: async () => ({ version: 'b2' }) })) as unknown as typeof fetch;
    expect(await buscarVersaoPublicada(ok)).toBe('b2');
    const falha = vi.fn(async () => { throw new Error('offline'); }) as unknown as typeof fetch;
    expect(await buscarVersaoPublicada(falha)).toBeNull();
    const html = vi.fn(async () => ({ ok: true, json: async () => { throw new Error('não é JSON'); } })) as unknown as typeof fetch;
    expect(await buscarVersaoPublicada(html)).toBeNull();
  });

  it('recarrega uma única vez pelo mesmo motivo', () => {
    const g = guarda(); const recarregar = vi.fn();
    expect(recarregarUmaVez('versao:b2', g, recarregar)).toBe(true);
    expect(recarregarUmaVez('versao:b2', g, recarregar)).toBe(false);
    expect(recarregar).toHaveBeenCalledTimes(1);
    expect(recarregarUmaVez('versao:c3', g, recarregar)).toBe(true);
  });

  it('reconhece a recusa de permissão do servidor', () => {
    expect(eRecusaDePermissao({ code: '42501' })).toBe(true);
    expect(eRecusaDePermissao({ code: 'PGRST116' })).toBe(false);
    expect(eRecusaDePermissao(null)).toBe(false);
  });
});
