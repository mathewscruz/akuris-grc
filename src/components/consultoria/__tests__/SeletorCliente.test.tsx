import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import type { Consultoria } from '@/hooks/useConsultoria';
import { SeletorCliente } from '../SeletorCliente';
import { FaixaEspacoCliente } from '../FaixaEspacoCliente';

const mocks = vi.hoisted(() => ({ entrar: vi.fn(), estado: null as unknown as Consultoria }));
vi.mock('@/hooks/useConsultoria', () => ({ useConsultoria: () => mocks.estado }));
vi.mock('@/lib/consultoria/troca-de-empresa', () => ({ entrarEmpresa: mocks.entrar }));
vi.mock('@/contexts/LanguageContext', () => ({
  useLanguage: () => ({ t: (k: string, p?: Record<string, string>) => (p ? `${k} ${JSON.stringify(p)}` : k) }),
}));

const base: Consultoria = {
  carregado: true, eConsultoria: false, emEspaco: false, podeGerir: false, casa: null, espacoAtual: null, espacos: [],
  limiteEspacos: 0, espacosAtivos: 0,
};

beforeEach(() => {
  mocks.entrar.mockReset();
  mocks.estado = { ...base };
  // O cmdk (Command) mede a lista: o jsdom não tem estas APIs.
  globalThis.ResizeObserver ??= class { observe() {} unobserve() {} disconnect() {} } as never;
  Element.prototype.scrollIntoView ??= () => {};
});
afterEach(cleanup);

describe('SeletorCliente', () => {
  it('não aparece para uma empresa B2B', () => {
    mocks.estado = { ...base, casa: { id: 'b1', nome: 'B' } };
    const { container } = render(<SeletorCliente />);
    expect(container).toBeEmptyDOMElement();
  });

  it('lista a consultoria e os clientes, e entra no escolhido', () => {
    mocks.estado = {
      ...base, eConsultoria: true, podeGerir: true, casa: { id: 'c1', nome: 'Consultoria C' },
      espacos: [{ id: 'e1', nome: 'Cliente E1' }, { id: 'e2', nome: 'Cliente E2' }],
    };
    render(<SeletorCliente />);
    fireEvent.click(screen.getByRole('combobox', { name: 'consultoria.seletor.rotulo' }));
    expect(screen.getByRole('option', { name: 'Consultoria C' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('option', { name: 'Cliente E2' }));
    expect(mocks.entrar).toHaveBeenCalledWith('e2');
  });

  it('escolher onde já está não troca nada', () => {
    mocks.estado = {
      ...base, eConsultoria: true, emEspaco: true, casa: { id: 'c1', nome: 'Consultoria C' },
      espacoAtual: { id: 'e1', nome: 'Cliente E1' }, espacos: [{ id: 'e1', nome: 'Cliente E1' }],
    };
    render(<SeletorCliente />);
    fireEvent.click(screen.getByRole('combobox', { name: 'consultoria.seletor.rotulo' }));
    fireEvent.click(screen.getByRole('option', { name: 'Cliente E1' }));
    expect(mocks.entrar).not.toHaveBeenCalled();
  });
});

describe('FaixaEspacoCliente', () => {
  it('não aparece fora de um espaço', () => {
    mocks.estado = { ...base, eConsultoria: true, casa: { id: 'c1', nome: 'Consultoria C' } };
    const { container } = render(<FaixaEspacoCliente />);
    expect(container).toBeEmptyDOMElement();
  });

  it('diz em que cliente e consultoria se está, e volta para a consultoria', () => {
    mocks.estado = {
      ...base, eConsultoria: true, emEspaco: true, casa: { id: 'c1', nome: 'Consultoria C' },
      espacoAtual: { id: 'e1', nome: 'Cliente E1' },
    };
    render(<FaixaEspacoCliente />);
    expect(screen.getByRole('status')).toHaveTextContent('consultoria.faixa.texto {"cliente":"Cliente E1","consultoria":"Consultoria C"}');
    fireEvent.click(screen.getByRole('button', { name: 'consultoria.faixa.voltar' }));
    expect(mocks.entrar).toHaveBeenCalledWith('c1');
  });
});
