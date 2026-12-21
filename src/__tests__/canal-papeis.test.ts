/**
 * Quem vê e quem trata cada relato do canal de denúncias.
 *
 * A fronteira é o servidor. Estes testes guardam duas coisas: a matriz que as
 * telas usam para mostrar cada ação, e que a última definição das funções e
 * políticas nas migrations continua a aplicar a mesma matriz — uma reescrita
 * que volte a pôr «quem vê, altera» reabre o problema sem sintoma visível.
 */
import { describe, expect, it } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import {
  capacidadesDoPapel,
  etapasPermitidas,
  lerCapacidades,
  COLUNAS_DO_RELATO,
  SEM_CAPACIDADES,
} from '@/lib/canal-capacidades';

const ETAPAS = ['nova', 'em_analise', 'em_investigacao', 'resolvida', 'arquivada'];

describe('matriz de papéis do canal', () => {
  it('gestor vê, trata, decide e vê a identidade', () => {
    expect(capacidadesDoPapel('gestor', 'resolvida')).toMatchObject({
      ver: true, tratar: true, decidir: true, identidade: true, conservacao: true, levantarImpedimento: true,
    });
  });

  it('investigador trata o caso aberto mas não decide nem vê a identidade', () => {
    expect(capacidadesDoPapel('investigador', 'em_investigacao')).toMatchObject({
      ver: true, tratar: true, decidir: false, identidade: false, conservacao: false, levantarImpedimento: false,
    });
  });

  it('caso encerrado fica só de leitura para o investigador', () => {
    expect(capacidadesDoPapel('investigador', 'resolvida').tratar).toBe(false);
    expect(capacidadesDoPapel('investigador', 'arquivada').tratar).toBe(false);
    expect(capacidadesDoPapel('investigador', 'arquivada').ver).toBe(true);
  });

  it('consultoria gestora decide mas não vê a identidade nem mexe na conservação', () => {
    expect(capacidadesDoPapel('consultor', 'em_analise')).toMatchObject({
      tratar: true, decidir: true, identidade: false, conservacao: false,
    });
  });

  it('consultoria leitora só lê', () => {
    expect(capacidadesDoPapel('leitor', 'em_analise')).toMatchObject({
      ver: true, tratar: false, decidir: false, identidade: false,
    });
  });

  it('sem papel (fora do comité, impedido, outra empresa) não há nada', () => {
    expect(capacidadesDoPapel(null, 'nova')).toEqual(SEM_CAPACIDADES);
    expect(capacidadesDoPapel('admin', 'nova')).toEqual(SEM_CAPACIDADES);
  });

  it('só quem decide pode escolher concluir ou arquivar', () => {
    const investigador = capacidadesDoPapel('investigador', 'em_analise');
    expect(etapasPermitidas(investigador, 'em_analise', ETAPAS)).toEqual(['nova', 'em_analise', 'em_investigacao']);
    expect(etapasPermitidas(capacidadesDoPapel('gestor', 'em_analise'), 'em_analise', ETAPAS)).toEqual(ETAPAS);
    expect(etapasPermitidas(capacidadesDoPapel('leitor', 'em_analise'), 'em_analise', ETAPAS)).toEqual(['em_analise']);
  });

  it('resposta do servidor incompleta ou estranha nega tudo', () => {
    expect(lerCapacidades(null)).toEqual(SEM_CAPACIDADES);
    expect(lerCapacidades({ papel: 'dono', ver: true, tratar: true })).toEqual(SEM_CAPACIDADES);
    expect(lerCapacidades({ papel: 'investigador', ver: true, tratar: true })).toMatchObject({
      tratar: true, decidir: false, identidade: false,
    });
  });

  it('a lista de colunas lidas pelas telas não leva identidade nem códigos', () => {
    for (const proibida of ['nome_denunciante', 'email_denunciante', 'denunciante_telefone', 'ip_origem', 'user_agent', 'token']) {
      expect(COLUNAS_DO_RELATO).not.toContain(proibida);
    }
  });
});

const PASTA = 'supabase/migrations';
const migrations = readdirSync(PASTA).filter((f) => f.endsWith('.sql')).sort();

/** O corpo da migration mais recente que define a função dada. */
function ultimaDefinicao(funcao: string): string {
  const assinatura = new RegExp(
    String.raw`CREATE\s+(OR\s+REPLACE\s+)?FUNCTION\s+public\.` + funcao + String.raw`\s*\(`,
    'i',
  );
  for (const nome of [...migrations].reverse()) {
    const texto = readFileSync(join(PASTA, nome), 'utf8');
    const i = texto.search(assinatura);
    if (i === -1) continue;
    const abre = texto.slice(i).match(/AS\s+(\$[a-z_]*\$)/i);
    if (!abre) continue;
    const inicio = i + texto.slice(i).indexOf(abre[1]) + abre[1].length;
    const fim = texto.indexOf(abre[1], inicio);
    return texto.slice(i, fim === -1 ? undefined : fim);
  }
  throw new Error(`sem definição de ${funcao}`);
}

/** A última política criada com este nome. */
function ultimaPolitica(nome: string): string {
  for (const ficheiro of [...migrations].reverse()) {
    const texto = readFileSync(join(PASTA, ficheiro), 'utf8');
    const i = texto.lastIndexOf(`CREATE POLICY "${nome}"`);
    if (i === -1) continue;
    return texto.slice(i, texto.indexOf(';', i));
  }
  throw new Error(`sem política ${nome}`);
}

describe('as regras do servidor continuam a aplicar a matriz', () => {
  it('o impedimento e o papel decidem quem vê', () => {
    const corpo = ultimaDefinicao('papel_no_caso_de');
    expect(corpo).toContain('denuncias_impedimentos');
    expect(corpo).toMatch(/d\.responsavel_id\s*=\s*p_user_id[\s\S]*'investigador'/);
    expect(ultimaDefinicao('pode_ver_denuncia')).toContain('papel_no_caso_de');
  });

  it('tratar não é o mesmo que ver', () => {
    const corpo = ultimaDefinicao('pode_tratar_denuncia');
    expect(corpo).toMatch(/'investigador'\s+THEN\s+d\.status\s+NOT\s+IN/i);
    expect(corpo).not.toContain("'leitor' THEN true");
  });

  it('a identidade só sai para gestores', () => {
    expect(ultimaDefinicao('identidade_do_denunciante')).toMatch(/=\s*'gestor'/);
  });

  it('alterar, responder e anexar exigem poder tratar', () => {
    for (const politica of [
      'Quem trata altera denuncias',
      'Quem trata escreve mensagens',
      'Quem trata anexa a denuncia',
      'Quem trata remove anexos',
      'Quem trata marca reunioes',
    ]) {
      expect(ultimaPolitica(politica)).toContain('pode_tratar_denuncia');
    }
  });

  it('ninguém levanta o próprio impedimento', () => {
    const politica = ultimaPolitica('Gestor levanta impedimento de outro');
    expect(politica).toContain('e_gestor_do_caso');
    expect(politica).toMatch(/user_id\s*<>\s*auth\.uid\(\)/);
  });

  it('decisões e conservação são guardadas por etapa no servidor', () => {
    const corpo = ultimaDefinicao('tg_denuncia_guarda_papeis');
    expect(corpo).toMatch(/v_decisao AND v_papel NOT IN \('gestor', 'consultor'\)/);
    expect(corpo).toMatch(/\(v_identidade OR v_conservacao\) AND v_papel <> 'gestor'/);
  });

  it('a identidade não é legível diretamente por quem tem sessão', () => {
    const todas = migrations.map((f) => readFileSync(join(PASTA, f), 'utf8')).join('\n');
    const revoga = todas.lastIndexOf('REVOKE SELECT ON public.denuncias FROM authenticated');
    expect(revoga).toBeGreaterThan(-1);
    /* Depois de revogar, nenhuma migration volta a dar a tabela inteira. */
    expect(todas.slice(revoga)).not.toMatch(/GRANT\s+(ALL|SELECT)(\s*,\s*\w+)*\s+ON\s+(TABLE\s+)?public\.denuncias\s+TO\s+[^;]*authenticated/i);
    const concede = todas.slice(revoga).match(/GRANT SELECT \(([^)]*)\) ON public\.denuncias TO authenticated/);
    expect(concede).not.toBeNull();
    for (const proibida of ['nome_denunciante', 'email_denunciante', 'denunciante_telefone', 'ip_origem', 'token']) {
      expect(concede![1]).not.toContain(proibida);
    }
    /* O que as telas pedem tem de estar concedido, senão a lista deixa de abrir. */
    for (const coluna of COLUNAS_DO_RELATO.split(', ')) {
      expect(concede![1]).toMatch(new RegExp(`\\b${coluna}\\b`));
    }
  });

  it('nenhuma política antiga de ficheiros dá acesso a administradores', () => {
    const todas = migrations.map((f) => readFileSync(join(PASTA, f), 'utf8')).join('\n');
    const ultimoDrop = todas.lastIndexOf('DROP POLICY IF EXISTS "Authorized users can view denuncia attachments"');
    const ultimoCreate = todas.lastIndexOf('CREATE POLICY "Authorized users can view denuncia attachments"');
    expect(ultimoDrop).toBeGreaterThan(ultimoCreate);
  });
  it('quem muda de empresa sai do comité da empresa anterior', () => {
    const todas = migrations.map((f) => readFileSync(join(PASTA, f), 'utf8')).join('\n');
    expect(todas).toMatch(/CREATE TRIGGER trg_profile_limpa_comite_antigo\s+AFTER UPDATE OF empresa_id ON public\.profiles/);
    const corpo = ultimaDefinicao('tg_profile_limpa_comite_antigo');
    expect(corpo).toMatch(/DELETE FROM public\.denuncias_comite/);
    expect(corpo).toMatch(/empresa_id IS DISTINCT FROM NEW\.empresa_id/);
    /* A empresa que fica não pode ficar sem gestor ativo. */
    expect(corpo).toMatch(/ON CONFLICT \(empresa_id, user_id\) DO UPDATE SET papel = 'gestor'/);
  });

  it('o aviso de relato novo só vai a quem continua ativo na empresa', () => {
    const fonte = readFileSync(join(process.cwd(), 'supabase/functions/send-denuncia-notification/index.ts'), 'utf8');
    expect(fonte).toMatch(/\.eq\('empresa_id', empresa_id\)\.eq\('ativo', true\)\.in\('user_id', registados\)/);
  });
});
