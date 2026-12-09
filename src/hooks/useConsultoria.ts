import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/components/AuthProvider';
import { supabase } from '@/integrations/supabase/client';

export interface EmpresaRef {
  id: string;
  nome: string;
}

export interface Consultoria {
  /** As queries já responderam (ou não havia sessão). */
  carregado: boolean;
  /** A empresa "casa" do utilizador é uma consultoria (plano Partner). */
  eConsultoria: boolean;
  /** O utilizador está, neste momento, dentro de um espaço de cliente. */
  emEspaco: boolean;
  /** Admin da consultoria, em casa: pode criar espaços, gerir equipa e arquivar. */
  podeGerir: boolean;
  casa: EmpresaRef | null;
  espacoAtual: EmpresaRef | null;
  /** Clientes ativos a que o utilizador tem acesso (para o seletor). */
  espacos: EmpresaRef[];
  /** Limite de clientes ativos do plano (definido pela Akuris) e quantos estão em uso. */
  limiteEspacos: number;
  espacosAtivos: number;
}

interface ContextoRpc {
  casa_id: string;
  casa_nome: string;
  e_consultoria: boolean;
  pode_gerir: boolean;
  em_espaco: boolean;
  espaco_id?: string | null;
  espaco_nome?: string | null;
  limite_espacos?: number | null;
  espacos_ativos?: number | null;
}

/** Onde está o utilizador no Modo Consultoria, e para onde pode ir. */
export function useConsultoria(): Consultoria {
  const { profile } = useAuth();
  const chave = [profile?.user_id ?? null, profile?.empresa_id ?? null];

  const contexto = useQuery({
    queryKey: ['consultoria-contexto', ...chave],
    enabled: !!profile,
    staleTime: 60_000,
    queryFn: async () => {
      const { data, error } = await supabase.rpc('consultoria_contexto');
      if (error) throw error;
      return (data ?? null) as unknown as ContextoRpc | null;
    },
  });

  const c = contexto.data;
  const temCarteira = !!c && (c.e_consultoria || c.em_espaco);

  const carteira = useQuery({
    queryKey: ['consultoria-espacos', ...chave],
    enabled: temCarteira,
    staleTime: 60_000,
    queryFn: async () => {
      const { data, error } = await supabase.rpc('consultoria_carteira');
      if (error) throw error;
      return (data ?? []).filter((l) => !l.arquivado).map((l) => ({ id: l.empresa_id, nome: l.nome }));
    },
  });

  return {
    carregado: !profile || contexto.isFetched,
    eConsultoria: !!c?.e_consultoria,
    emEspaco: !!c?.em_espaco,
    podeGerir: !!c?.pode_gerir,
    casa: c ? { id: c.casa_id, nome: c.casa_nome } : null,
    espacoAtual: c?.em_espaco && c.espaco_id ? { id: c.espaco_id, nome: c.espaco_nome ?? '' } : null,
    espacos: carteira.data ?? [],
    limiteEspacos: c?.limite_espacos ?? 0,
    espacosAtivos: c?.espacos_ativos ?? 0,
  };
}
