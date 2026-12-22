import * as React from 'react';

/**
 * Para onde o foco volta quando um pop-up ou painel fecha.
 *
 * A origem é o que tinha o foco ao abrir. Muitas vezes ela deixa de existir:
 * o item do menu "..." some com o menu, a linha é apagada, o filtro muda. A
 * cadeia é origem → botão do menu → linha do registo → título da página, para
 * o teclado nunca cair no início do documento.
 */
export interface OrigemDoFoco {
  elemento: HTMLElement | null;
  gatilhoId: string | null;
  linhaId: string | null;
}

const utilizavel = (el: Element | null | undefined): el is HTMLElement =>
  el instanceof HTMLElement &&
  el.isConnected &&
  el !== document.body &&
  !el.hasAttribute('disabled') &&
  !el.closest('[hidden], [inert], [role="menu"]');

export function capturarOrigem(ativo: Element | null = document.activeElement): OrigemDoFoco {
  const elemento = ativo instanceof HTMLElement && ativo !== document.body ? ativo : null;
  const gatilhoId = elemento?.closest('[role="menu"]')?.getAttribute('aria-labelledby') ?? null;
  const gatilho = gatilhoId ? document.getElementById(gatilhoId) : null;
  const linhaId = (gatilho ?? elemento)?.closest('[data-focus-id]')?.getAttribute('data-focus-id') ?? null;
  return { elemento, gatilhoId, linhaId };
}

export function destinoDoFoco(origem: OrigemDoFoco): HTMLElement | null {
  if (utilizavel(origem.elemento)) return origem.elemento;
  const gatilho = origem.gatilhoId ? document.getElementById(origem.gatilhoId) : null;
  if (utilizavel(gatilho)) return gatilho;
  if (origem.linhaId) {
    const linha = Array.from(document.querySelectorAll<HTMLElement>('[data-focus-id]'))
      .find((l) => l.getAttribute('data-focus-id') === origem.linhaId);
    const alvo = linha?.querySelector<HTMLElement>('button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])');
    if (utilizavel(alvo)) return alvo;
    if (linha) { if (!linha.hasAttribute('tabindex')) linha.tabIndex = -1; return linha; }
  }
  const titulo = document.querySelector<HTMLElement>('main h1') ?? document.querySelector<HTMLElement>('main');
  if (!titulo) return null;
  if (!titulo.hasAttribute('tabindex')) titulo.tabIndex = -1;
  return titulo;
}

type Handler = ((event: Event) => void) | undefined;

/** Liga a captura e o retorno do foco ao conteúdo de um pop-up, painel ou confirmação. */
export function useFocoDeRetorno(onOpenAutoFocus?: Handler, onCloseAutoFocus?: Handler) {
  const origem = React.useRef<OrigemDoFoco | null>(null);
  return {
    onOpenAutoFocus: (event: Event) => {
      origem.current = capturarOrigem();
      onOpenAutoFocus?.(event);
    },
    onCloseAutoFocus: (event: Event) => {
      onCloseAutoFocus?.(event);
      const guardada = origem.current;
      origem.current = null;
      if (event.defaultPrevented || !guardada) return;
      // Outro pop-up abriu entretanto (ex.: Editar a partir do detalhe): o foco é dele.
      const ativo = document.activeElement;
      if (ativo && ativo !== document.body && ativo.closest('[role="dialog"][data-state="open"], [role="alertdialog"][data-state="open"]')) return;
      const destino = destinoDoFoco(guardada);
      if (!destino) return;
      event.preventDefault();
      destino.focus({ preventScroll: true });
    },
  };
}
