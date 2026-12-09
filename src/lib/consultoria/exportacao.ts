/** Nomes dos ficheiros que a consultoria exporta ao arquivar um cliente. */

/** "Cliente Exemplo, Lda." → "cliente-exemplo-lda" */
export function slugDoCliente(nome: string): string {
  const s = nome.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
    .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  return s || 'cliente';
}

/** Nome do ficheiro exportado: `<slug>-<AAAA-MM-DD>.json`, na data local. */
export function nomeDoFicheiro(nome: string, hoje = new Date()): string {
  const d = `${hoje.getFullYear()}-${String(hoje.getMonth() + 1).padStart(2, '0')}-${String(hoje.getDate()).padStart(2, '0')}`;
  return `${slugDoCliente(nome)}-${d}.json`;
}
