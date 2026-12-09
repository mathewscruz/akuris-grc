/**
 * Troca de empresa do Modo Consultoria.
 *
 * "Entrar no cliente" muda a empresa do perfil na base (RPC `entrar_empresa`),
 * por isso tudo o que está em memória — cache do React Query, canais de
 * realtime, rascunhos — passa a ser de outra empresa. Em vez de tentar limpar
 * peça a peça, a aplicação recarrega. As outras abas abertas são avisadas para
 * recarregarem também: senão continuariam a mostrar o cliente antigo enquanto a
 * base já grava no novo.
 */
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/lib/toast';
import { tGlobal } from '@/lib/i18n-global';

const CANAL = 'akuris-empresa';
const CHAVE_STORAGE = 'akuris:empresa-ativa';

/** Avisa as outras abas desta origem de que a empresa ativa mudou. */
export function avisarOutrasAbas(empresaId: string): void {
  if (typeof BroadcastChannel !== 'undefined') {
    const canal = new BroadcastChannel(CANAL);
    canal.postMessage({ empresaId });
    canal.close();
    return;
  }
  try {
    localStorage.setItem(CHAVE_STORAGE, JSON.stringify({ empresaId, t: Date.now() }));
  } catch {
    /* storage indisponível: as outras abas recarregam no próximo pedido recusado */
  }
}

/** Escuta trocas feitas noutras abas. Devolve a função para parar de escutar. */
export function ouvirOutrasAbas(onTroca: (empresaId: string) => void): () => void {
  if (typeof BroadcastChannel !== 'undefined') {
    const canal = new BroadcastChannel(CANAL);
    canal.onmessage = (e: MessageEvent) => {
      const id = (e.data as { empresaId?: string } | null)?.empresaId;
      if (id) onTroca(id);
    };
    return () => canal.close();
  }
  const ouvinte = (e: StorageEvent) => {
    if (e.key !== CHAVE_STORAGE || !e.newValue) return;
    try {
      const id = (JSON.parse(e.newValue) as { empresaId?: string }).empresaId;
      if (id) onTroca(id);
    } catch {
      /* valor inválido: ignorar */
    }
  };
  window.addEventListener('storage', ouvinte);
  return () => window.removeEventListener('storage', ouvinte);
}

/**
 * Entra na empresa indicada (um espaço de cliente, ou a própria consultoria) e
 * recarrega a aplicação em `destino`. Devolve false — sem recarregar — se a base recusar.
 */
export async function entrarEmpresa(empresaId: string, destino = '/dashboard'): Promise<boolean> {
  const { error } = await supabase.rpc('entrar_empresa', { p_empresa_id: empresaId });
  if (error) {
    toast.error(tGlobal('consultoria.trocaFalhou'));
    return false;
  }
  avisarOutrasAbas(empresaId);
  window.location.assign(destino);
  return true;
}
