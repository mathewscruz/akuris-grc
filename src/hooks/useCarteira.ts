import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import type { Database } from '@/integrations/supabase/types';
import { useConsultoria } from '@/hooks/useConsultoria';

export type LinhaCarteira = Database['public']['Functions']['consultoria_carteira']['Returns'][number];
export type Papel = Database['public']['Enums']['user_role'];

/** A carteira de clientes da consultoria e as ações sobre ela (só o admin da casa as faz). */
export function useCarteira() {
  const { casa } = useConsultoria();
  const qc = useQueryClient();

  const carteira = useQuery({
    queryKey: ['consultoria-carteira', casa?.id ?? null],
    enabled: !!casa,
    queryFn: async () => {
      const { data, error } = await supabase.rpc('consultoria_carteira');
      if (error) throw error;
      return (data ?? []) as LinhaCarteira[];
    },
  });

  // Criar, arquivar e reativar mudam a carteira, o seletor e a contagem do limite.
  const aoMudar = () => {
    void qc.invalidateQueries({ queryKey: ['consultoria-carteira'] });
    void qc.invalidateQueries({ queryKey: ['consultoria-espacos'] });
    void qc.invalidateQueries({ queryKey: ['consultoria-contexto'] });
  };

  const criar = useMutation({
    mutationFn: async (v: { nome: string; jurisdicao: string; moeda: string }) => {
      const { data, error } = await supabase.rpc('consultoria_criar_espaco', {
        p_nome: v.nome, p_jurisdicao: v.jurisdicao, p_moeda: v.moeda,
      });
      if (error) throw error;
      return data as string;
    },
    onSuccess: aoMudar,
  });

  const arquivar = useMutation({
    mutationFn: async (espaco: string) => {
      const { error } = await supabase.rpc('consultoria_arquivar_espaco', { p_espaco: espaco });
      if (error) throw error;
    },
    onSuccess: aoMudar,
  });

  const reativar = useMutation({
    mutationFn: async (espaco: string) => {
      const { error } = await supabase.rpc('consultoria_reativar_espaco', { p_espaco: espaco });
      if (error) throw error;
    },
    onSuccess: aoMudar,
  });

  const definirAcesso = useMutation({
    mutationFn: async (v: { user: string; espaco: string; role: Papel; perfil: string | null }) => {
      const { error } = await supabase.rpc('consultoria_definir_acesso', {
        p_user: v.user, p_espaco: v.espaco, p_role: v.role, p_permission_profile_id: v.perfil as string,
      });
      if (error) throw error;
    },
    onSuccess: (_d, v) => void qc.invalidateQueries({ queryKey: ['consultoria-equipa', v.espaco] }),
  });

  const removerAcesso = useMutation({
    mutationFn: async (v: { user: string; espaco: string }) => {
      const { error } = await supabase.rpc('consultoria_remover_acesso', { p_user: v.user, p_espaco: v.espaco });
      if (error) throw error;
    },
    onSuccess: (_d, v) => void qc.invalidateQueries({ queryKey: ['consultoria-equipa', v.espaco] }),
  });

  return { carteira, criar, arquivar, reativar, definirAcesso, removerAcesso };
}

/** O servidor recusou por limite de clientes ativos do plano. */
export function eLimiteDeEspacos(erro: unknown): boolean {
  return erro instanceof Object && 'message' in erro && String((erro as { message: unknown }).message).includes('LIMITE_DE_ESPACOS');
}
