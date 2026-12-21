/**
 * Versão publicada.
 *
 * Uma aba aberta antes de uma publicação continua com o código antigo em
 * memória. Quando uma regra do servidor muda (ex.: campos reservados no canal
 * de denúncias), esse código antigo passa a ser recusado e o ecrã aparece
 * vazio. Aqui comparamos a versão desta aba com a publicada, para a aba se
 * atualizar sozinha.
 */
declare const __APP_VERSION__: string | undefined;

export const VERSAO_DESTA_ABA: string =
  typeof __APP_VERSION__ === 'string' ? __APP_VERSION__ : 'dev';

const CHAVE_RECARGA = 'akuris:recarga-por-versao';

/** Só há versão nova quando as duas são conhecidas e diferentes. */
export function haVersaoNova(atual: string | null | undefined, publicada: string | null | undefined): boolean {
  if (!atual || !publicada) return false;
  if (atual === 'dev' || publicada === 'dev') return false;
  return atual !== publicada;
}

/** Lê a versão publicada; qualquer falha devolve null (nunca força recarga). */
export async function buscarVersaoPublicada(fetcher: typeof fetch = fetch): Promise<string | null> {
  try {
    const resposta = await fetcher(`/version.json?t=${Date.now()}`, { cache: 'no-store' });
    if (!resposta.ok) return null;
    const corpo = await resposta.json();
    return typeof corpo?.version === 'string' && corpo.version ? corpo.version : null;
  } catch {
    return null;
  }
}

/**
 * Recarrega no máximo uma vez por motivo e por sessão do separador: se o
 * recarregar não resolver, não entra em ciclo.
 */
export function recarregarUmaVez(
  motivo: string,
  armazenamento: Pick<Storage, 'getItem' | 'setItem'> = window.sessionStorage,
  recarregar: () => void = () => window.location.reload(),
): boolean {
  try {
    if (armazenamento.getItem(CHAVE_RECARGA) === motivo) return false;
    armazenamento.setItem(CHAVE_RECARGA, motivo);
  } catch {
    return false;
  }
  recarregar();
  return true;
}

/** Erro de permissão do servidor (Postgres 42501). */
export function eRecusaDePermissao(erro: unknown): boolean {
  return !!erro && typeof erro === 'object' && (erro as { code?: string }).code === '42501';
}
