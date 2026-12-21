/**
 * O que a pessoa em sessão pode fazer num relato do canal.
 *
 * Pergunta ao servidor (`capacidades_no_caso`). Enquanto a resposta não chega,
 * ou se falhar, tudo fica negado: a tela nunca oferece o que não confirmou.
 */
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/components/AuthProvider';
import { lerCapacidades, SEM_CAPACIDADES, type CapacidadesDoCaso } from '@/lib/canal-capacidades';

export function useCapacidadesDoCaso(
  denunciaId?: string | null,
  /** Entra na chave: mudar de etapa ou de responsável muda o que se pode fazer. */
  versao?: string | null,
): CapacidadesDoCaso & { carregando: boolean } {
  const { user } = useAuth();
  const { data, isLoading } = useQuery({
    queryKey: ['denuncia-capacidades', denunciaId, user?.id, versao ?? ''],
    enabled: !!denunciaId && !!user,
    staleTime: 30 * 1000,
    queryFn: async () => {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { data, error } = await (supabase.rpc as any)('capacidades_no_caso', {
        p_denuncia_id: denunciaId,
      });
      if (error) throw error;
      return lerCapacidades(data);
    },
  });
  return { ...(data ?? SEM_CAPACIDADES), carregando: isLoading };
}
