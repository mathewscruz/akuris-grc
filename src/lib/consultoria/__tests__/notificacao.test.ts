import { describe, expect, it } from 'vitest';
import { trocaParaNotificacao } from '../notificacao';

describe('trocaParaNotificacao', () => {
  it('notificação de outro cliente: troca para ele e abre o link', () => {
    expect(trocaParaNotificacao({ empresa_id: 'e2', link_to: '/riscos?id=1' }, 'e1'))
      .toEqual({ empresaId: 'e2', destino: '/riscos?id=1' });
  });

  it('sem link, abre o painel do outro cliente', () => {
    expect(trocaParaNotificacao({ empresa_id: 'e2', link_to: null }, 'e1'))
      .toEqual({ empresaId: 'e2', destino: '/dashboard' });
  });

  it('notificação da empresa atual ou sem empresa: comportamento de sempre (não troca)', () => {
    expect(trocaParaNotificacao({ empresa_id: 'e1', link_to: '/x' }, 'e1')).toBeNull();
    expect(trocaParaNotificacao({ empresa_id: null, link_to: '/x' }, 'e1')).toBeNull();
    expect(trocaParaNotificacao({ link_to: '/x' }, 'e1')).toBeNull();
  });

  it('link externo nunca é destino de troca', () => {
    expect(trocaParaNotificacao({ empresa_id: 'e2', link_to: 'https://evil.example/x' }, 'e1'))
      .toEqual({ empresaId: 'e2', destino: '/dashboard' });
  });
});
