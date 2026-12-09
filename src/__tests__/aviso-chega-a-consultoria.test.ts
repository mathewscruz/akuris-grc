/**
 * Avisos de um espaço de cliente têm de chegar à equipa da consultoria.
 *
 * No Modo Consultoria, um consultor só tem profiles.empresa_id = espaço enquanto
 * está "dentro" dele. Escolher destinatários com `.eq('empresa_id', X)` +
 * `.in('role', [...admin])`, ou validar com `dest.empresa_id !== empresa`, deixa
 * o espaço sem ninguém a quem avisar. As edge functions usam
 * `_shared/destinatarios.ts` (destinatariosDaEmpresa / pessoaDaEmpresa).
 */
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const RAIZ = join(__dirname, '..', '..', 'supabase', 'functions');

function ficheiros(dir: string): string[] {
  return readdirSync(dir).flatMap((nome) => {
    const caminho = join(dir, nome);
    if (nome === 'node_modules') return [];
    if (statSync(caminho).isDirectory()) return ficheiros(caminho);
    return /\.ts$/.test(nome) && !/_test\.ts$|\.test\.ts$/.test(nome) ? [caminho] : [];
  });
}

const fontes = ficheiros(RAIZ).map((f) => ({ f: f.slice(RAIZ.length + 1), src: readFileSync(f, 'utf8') }));

describe('avisos de espaços de cliente', () => {
  it('ninguém escolhe admins por profiles.empresa_id + role', () => {
    const achados = fontes
      .filter(({ f }) => f !== 'delete-user-complete/index.ts')
      .filter(({ src }) => /\.in\(\s*['"]role['"]\s*,\s*\[\s*['"]admin['"]/.test(src))
      .map(({ f }) => f);
    expect(achados, 'use destinatariosDaEmpresa(supabase, empresaId, { soAdmins: true })').toEqual([]);
  });

  it('ninguém valida o destinatário comparando o empresa_id do perfil', () => {
    const achados = fontes
      .filter(({ src }) => /\b(dest|responsavel|responsavelData|usuario|gestorProfile|review\.responsavel)\.empresa_id\s*!==/.test(src))
      .map(({ f }) => f);
    expect(achados, 'use pessoaDaEmpresa(supabase, userId, empresaId)').toEqual([]);
  });
});
