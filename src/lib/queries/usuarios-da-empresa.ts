/**
 * Pessoas da empresa atual, para escolher responsáveis e resolver nomes.
 *
 * No Modo Consultoria, um consultor só tem profiles.empresa_id = espaço enquanto
 * está "dentro" dele; `profiles … eq('empresa_id', X)` deixava a equipa da
 * consultoria de fora das listas do cliente. A base sabe quem trabalha em cada
 * empresa (`usuarios_da_empresa`); para uma empresa comum devolve o mesmo de antes
 * (perfis ativos da empresa), por ordem de nome.
 */
import { supabase } from '@/integrations/supabase/client';

export interface UsuarioDaEmpresa {
  user_id: string;
  nome: string;
  email: string;
  role: 'super_admin' | 'admin' | 'user' | 'readonly';
  foto_url: string | null;
}

/** Mesma forma de resposta de uma consulta do supabase-js: `{ data, error }`. */
export async function buscarUsuariosDaEmpresa() {
  const { data, error } = await supabase.rpc('usuarios_da_empresa');
  return { data: (data ?? null) as UsuarioDaEmpresa[] | null, error };
}

/** Lança se a base falhar. */
export async function listarUsuariosDaEmpresa(): Promise<UsuarioDaEmpresa[]> {
  const { data, error } = await buscarUsuariosDaEmpresa();
  if (error) throw error;
  return data ?? [];
}

/**
 * Para resolver nomes: dos `ids` pedidos, os que a consulta da empresa não
 * encontrou e que são da equipa da consultoria (num espaço de cliente). Só
 * pergunta à base quando falta alguém — numa empresa comum não custa nada.
 */
export async function perfisEmFalta(
  ids: Iterable<string>,
  encontrados: Array<{ user_id: string }> | null | undefined,
): Promise<UsuarioDaEmpresa[]> {
  const ja = new Set((encontrados ?? []).map((p) => p.user_id));
  const faltam = new Set([...ids].filter((id) => id && !ja.has(id)));
  if (!faltam.size) return [];
  const { data } = await buscarUsuariosDaEmpresa();
  return (data ?? []).filter((p) => faltam.has(p.user_id));
}
