import { describe, expect, it } from 'vitest';
import { nomeDoFicheiro, slugDoCliente } from '@/lib/consultoria/exportacao';
import { eLimiteDeEspacos } from '@/hooks/useCarteira';

describe('exportação ao arquivar', () => {
  it('o ficheiro chama-se <slug>-<AAAA-MM-DD>.json', () => {
    expect(nomeDoFicheiro('Padaria São João, Lda.', new Date(2026, 11, 9))).toBe('padaria-sao-joao-lda-2026-12-09.json');
  });
  it('nome sem letras nem números ainda dá um ficheiro', () => {
    expect(slugDoCliente('***')).toBe('cliente');
  });
});

describe('erro de limite', () => {
  it('reconhece LIMITE_DE_ESPACOS vindo do servidor', () => {
    expect(eLimiteDeEspacos({ message: 'LIMITE_DE_ESPACOS', code: '42501' })).toBe(true);
    expect(eLimiteDeEspacos({ message: 'NOME_INVALIDO' })).toBe(false);
    expect(eLimiteDeEspacos(null)).toBe(false);
  });
});
