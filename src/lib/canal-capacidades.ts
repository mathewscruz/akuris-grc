/**
 * Quem vê e quem trata cada relato do canal de denúncias.
 *
 * A regra vive no servidor (`papel_no_caso_de`, `pode_tratar_denuncia`,
 * `tg_denuncia_guarda_papeis`). Este módulo é o espelho que as telas usam para
 * mostrar ou esconder cada ação — nunca a fronteira: esconder um botão não
 * protege nada, e o servidor recusa o que aqui escapar.
 */
export type PapelNoCaso = 'gestor' | 'consultor' | 'investigador' | 'leitor';

export const ESTADOS_ENCERRADOS_DO_CASO = ['resolvida', 'arquivada'] as const;

export interface CapacidadesDoCaso {
  papel: PapelNoCaso | null;
  /** Abre o relato, a conversa, a trilha e os anexos. */
  ver: boolean;
  /** Responde, anota, anexa, marca reuniões e avança a etapa. */
  tratar: boolean;
  /** Atribui o responsável, conclui, arquiva e reabre. */
  decidir: boolean;
  /** Vê nome e contacto de quem denunciou. */
  identidade: boolean;
  /** Suspende ou retoma a conservação do registo. */
  conservacao: boolean;
  /** Levanta o impedimento declarado por outra pessoa. */
  levantarImpedimento: boolean;
}

export const SEM_CAPACIDADES: CapacidadesDoCaso = {
  papel: null,
  ver: false,
  tratar: false,
  decidir: false,
  identidade: false,
  conservacao: false,
  levantarImpedimento: false,
};

const PAPEIS: PapelNoCaso[] = ['gestor', 'consultor', 'investigador', 'leitor'];

function encerrado(status?: string | null): boolean {
  return (ESTADOS_ENCERRADOS_DO_CASO as readonly string[]).includes(status ?? '');
}

/** A matriz, tal como o servidor a aplica. */
export function capacidadesDoPapel(
  papel: string | null | undefined,
  status?: string | null,
): CapacidadesDoCaso {
  if (!papel || !PAPEIS.includes(papel as PapelNoCaso)) return SEM_CAPACIDADES;
  const p = papel as PapelNoCaso;
  const decide = p === 'gestor' || p === 'consultor';
  return {
    papel: p,
    ver: true,
    tratar: decide || (p === 'investigador' && !encerrado(status)),
    decidir: decide,
    identidade: p === 'gestor',
    conservacao: p === 'gestor',
    levantarImpedimento: p === 'gestor',
  };
}

/** Lê a resposta de `capacidades_no_caso`; o que faltar fica negado. */
export function lerCapacidades(resposta: unknown): CapacidadesDoCaso {
  if (!resposta || typeof resposta !== 'object') return SEM_CAPACIDADES;
  const r = resposta as Record<string, unknown>;
  const papel = PAPEIS.includes(r.papel as PapelNoCaso) ? (r.papel as PapelNoCaso) : null;
  if (!papel) return SEM_CAPACIDADES;
  return {
    papel,
    ver: r.ver === true,
    tratar: r.tratar === true,
    decidir: r.decidir === true,
    identidade: r.identidade === true,
    conservacao: r.conservacao === true,
    levantarImpedimento: r.levantar_impedimento === true,
  };
}

/**
 * As etapas que esta pessoa pode escolher a partir da etapa atual.
 * Concluir, arquivar e reabrir são decisão de gestor.
 */
export function etapasPermitidas(
  capacidades: CapacidadesDoCaso,
  statusAtual: string,
  todas: readonly string[],
): string[] {
  if (!capacidades.tratar) return [statusAtual];
  if (capacidades.decidir) return [...todas];
  return todas.filter((s) => s === statusAtual || !encerrado(s));
}

/**
 * As colunas do relato que qualquer pessoa com acesso ao caso pode ler.
 * A identidade de quem denunciou e os códigos de acesso ficam de fora: vêm
 * de `identidade_do_denunciante`, só para gestores.
 */
export const COLUNAS_DO_RELATO = [
  'id', 'empresa_id', 'protocolo', 'anonima', 'nivel_identificacao', 'categoria_id',
  'titulo', 'descricao', 'gravidade', 'status', 'responsavel_id',
  'data_atribuicao', 'data_inicio_investigacao', 'data_conclusao',
  'parecer_final', 'resultado', 'medidas_adotadas', 'data_parecer',
  'politica_aceita', 'created_at', 'updated_at',
  'local_ocorrencia', 'data_ocorrencia', 'testemunhas', 'evidencias_descricao',
  'data_acusacao_recebimento', 'prazo_acusacao', 'prazo_retorno',
  'risco_id', 'plano_acao_id', 'incidente_id',
  'conservacao_suspensa', 'conservacao_motivo', 'conservacao_suspensa_em', 'conservacao_suspensa_por',
].join(', ');
