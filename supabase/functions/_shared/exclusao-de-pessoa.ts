/**
 * Quem pode excluir a conta de quem (delete-user-complete).
 *
 * Modo Consultoria: um perfil com `empresa_origem_id` está de visita num cliente; a casa
 * dele é `empresa_origem_id`. Quem está dentro de um cliente não exclui ninguém (os
 * clientes não têm utilizadores próprios). Em casa, o admin da consultoria exclui os
 * seus consultores, estejam onde estiverem.
 */
export interface PerfilParaExclusao {
  role: string | null;
  empresa_id: string | null;
  empresa_origem_id: string | null;
}

export function podeExcluirPessoa(quem: PerfilParaExclusao, alvo: PerfilParaExclusao): boolean {
  if (quem.role === "super_admin") return true;
  if (quem.role !== "admin" || quem.empresa_origem_id || !quem.empresa_id) return false;
  if (alvo.role === "super_admin") return false;
  const casaDoAlvo = alvo.empresa_origem_id ?? alvo.empresa_id;
  return casaDoAlvo === quem.empresa_id;
}
