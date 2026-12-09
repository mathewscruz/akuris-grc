/**
 * Quem recebe os avisos de uma empresa, e se uma pessoa "é da empresa".
 *
 * Antes, cada edge function escolhia destinatários com
 * `profiles … eq('empresa_id', X) … in('role', ['admin', 'super_admin'])`. Com o
 * Modo Consultoria isso deixou de chegar: num espaço de cliente, a equipa da
 * consultoria trabalha lá mas o perfil dela só tem empresa_id = espaço enquanto
 * está "dentro". A regra vive agora na base (`destinatarios_da_empresa` e
 * `pessoa_da_empresa`), e para empresas que não são espaço o resultado é o de
 * sempre.
 */

export interface Destinatario {
  user_id: string;
  nome: string;
  email: string;
  notificar_por_email: boolean;
  notificar_na_aplicacao: boolean;
}

interface ClienteRpc {
  rpc(
    fn: string,
    args: Record<string, unknown>,
  ): PromiseLike<{ data: unknown; error: { message: string } | null }>;
}

/** Admins (soAdmins) ou toda a gente que recebe avisos desta empresa. Lança se a base falhar. */
export async function destinatariosDaEmpresa(
  supabase: ClienteRpc,
  empresaId: string,
  opts: { soAdmins: boolean },
): Promise<Destinatario[]> {
  const { data, error } = await supabase.rpc("destinatarios_da_empresa", {
    p_empresa: empresaId,
    p_so_admins: opts.soAdmins,
  });
  if (error) throw new Error(`destinatarios_da_empresa: ${error.message}`);
  return (data ?? []) as Destinatario[];
}

/** A pessoa é desta empresa (está nela, mora nela, ou é da consultoria que trabalha neste espaço)? */
export async function pessoaDaEmpresa(
  supabase: ClienteRpc,
  userId: string,
  empresaId: string,
): Promise<boolean> {
  const { data, error } = await supabase.rpc("pessoa_da_empresa", { p_user: userId, p_empresa: empresaId });
  if (error) return false;
  return data === true;
}
