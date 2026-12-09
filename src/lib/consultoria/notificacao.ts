/**
 * Modo Consultoria: um aviso pode vir de outro cliente (notifications.empresa_id).
 * Abri-lo tem de levar a pessoa para esse cliente antes de abrir o link — senão o
 * link abre na empresa atual e mostra "não encontrado" ou, pior, outro registo.
 */
export interface NotificacaoComEmpresa {
  empresa_id?: string | null;
  link_to: string | null;
}

/** Destino da troca, ou null quando a notificação é da empresa atual (ou antiga, sem empresa). */
export function trocaParaNotificacao(
  n: NotificacaoComEmpresa,
  empresaAtual: string | null | undefined,
): { empresaId: string; destino: string } | null {
  if (!n.empresa_id || !empresaAtual || n.empresa_id === empresaAtual) return null;
  // Só caminhos internos: um link absoluto nunca é destino de navegação após a troca.
  const destino = n.link_to && n.link_to.startsWith('/') && !n.link_to.startsWith('//') ? n.link_to : '/dashboard';
  return { empresaId: n.empresa_id, destino };
}
