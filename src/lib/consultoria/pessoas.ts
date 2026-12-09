import { supabase } from '@/integrations/supabase/client';

export interface LinhaDePerfil {
  empresa_id: string | null;
  role: string;
  permission_profile_id: string | null;
  empresa_origem_id: string | null;
  role_origem: string | null;
  permission_profile_origem_id: string | null;
}

/**
 * Como a casa vê um consultor seu. Quem está agora num cliente tem, na linha do
 * perfil, a empresa, o papel e o perfil do cliente; os de casa estão nas colunas de origem.
 */
export function perfilEmCasa(p: LinhaDePerfil) {
  if (!p.empresa_origem_id) {
    return { empresa_id: p.empresa_id, role: p.role, permission_profile_id: p.permission_profile_id, emCliente: false };
  }
  return {
    empresa_id: p.empresa_origem_id,
    role: p.role_origem ?? p.role,
    permission_profile_id: p.permission_profile_origem_id,
    emCliente: true,
  };
}

/** Antes de editar, desativar ou excluir um consultor que está num cliente: trazê-lo de volta. */
export async function trazerDeVolta(userId: string): Promise<void> {
  const { error } = await supabase.rpc('consultoria_trazer_de_volta', { p_user: userId });
  if (error) throw error;
}
