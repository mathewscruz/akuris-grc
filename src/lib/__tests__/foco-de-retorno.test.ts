import { afterEach, describe, expect, it } from 'vitest';
import { capturarOrigem, destinoDoFoco } from '@/lib/foco-de-retorno';

afterEach(() => { document.body.innerHTML = ''; });

describe('retorno do foco ao fechar um pop-up', () => {
  it('volta à origem quando ela ainda existe', () => {
    document.body.innerHTML = '<main><h1>Lista</h1><button id="novo">Novo</button></main>';
    const origem = document.getElementById('novo')!;
    origem.focus();
    expect(destinoDoFoco(capturarOrigem())).toBe(origem);
  });

  it('aberto por um item do menu "...", volta ao botão do menu', () => {
    document.body.innerHTML = '<main><h1>Lista</h1><table><tr data-focus-id="r1"><td><button id="mais">Ações</button></td></tr></table></main><div role="menu" aria-labelledby="mais"><div role="menuitem" tabindex="-1" id="editar">Editar</div></div>';
    const guardada = capturarOrigem(document.getElementById('editar'));
    document.querySelector('[role="menu"]')!.remove();
    expect(destinoDoFoco(guardada)).toBe(document.getElementById('mais'));
  });

  it('sem origem nem botão, vai para a linha do registo', () => {
    document.body.innerHTML = '<main><h1>Lista</h1><table><tr data-focus-id="r1"><td><button id="mais">Ações</button></td></tr></table></main>';
    const guardada = capturarOrigem(document.getElementById('mais'));
    document.querySelector('tr')!.outerHTML = '<tr data-focus-id="r1"><td>ROPA-003</td></tr>';
    expect(destinoDoFoco(guardada)).toBe(document.querySelector('tr'));
  });

  it('registo apagado: vai para o título da página', () => {
    document.body.innerHTML = '<main><h1>Lista</h1><table><tr data-focus-id="r1"><td><button id="mais">Ações</button></td></tr></table></main>';
    const guardada = capturarOrigem(document.getElementById('mais'));
    document.querySelector('tr')!.remove();
    const destino = destinoDoFoco(guardada);
    expect(destino).toBe(document.querySelector('h1'));
    expect(destino).toHaveAttribute('tabindex', '-1');
  });
});
