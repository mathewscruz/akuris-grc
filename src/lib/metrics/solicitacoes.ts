import { norm } from './core';

/**
 * Solicitações de titulares — o que conta como encerrada.
 *
 * O formulário grava `atendida` e `rejeitada`. Existem também registos com
 * `concluida` e `em_andamento`, que nenhuma versão conhecida do formulário
 * grava. Os valores NÃO são convertidos: não há regra que diga que "concluída"
 * é "atendida" nem que "em andamento" é "em análise". O que os dados comprovam
 * é apenas o grupo: "concluída" tem resposta registada (encerrada) e "em
 * andamento" não tem (em curso). É só esse agrupamento que os contadores usam.
 */
export const ESTADOS_SOLICITACAO_ENCERRADA = ['atendida', 'rejeitada', 'concluida'] as const;

/** Mesmo corte, no formato do filtro `not.in` do PostgREST. */
export const SOLICITACOES_ENCERRADAS_POSTGREST = `(${ESTADOS_SOLICITACAO_ENCERRADA.join(',')})`;

export interface SolicitacaoLike {
  status?: string | null;
  prazo_resposta?: string | null;
  data_resposta?: string | null;
}

export const isSolicitacaoEncerrada = (s: SolicitacaoLike) =>
  (ESTADOS_SOLICITACAO_ENCERRADA as readonly string[]).includes(norm(s.status));

export const isSolicitacaoEmCurso = (s: SolicitacaoLike) => !isSolicitacaoEncerrada(s);

export const contarSolicitacoesEmCurso = (lista: SolicitacaoLike[] | null | undefined) =>
  (lista ?? []).filter(isSolicitacaoEmCurso).length;

/**
 * Atraso HISTÓRICO: a solicitação está encerrada e a resposta saiu depois do
 * prazo. Não é "vencido" — não há nada a fazer hoje.
 */
export const foiRespondidaComAtraso = (s: SolicitacaoLike) => {
  if (!isSolicitacaoEncerrada(s) || !s.prazo_resposta || !s.data_resposta) return false;
  return s.data_resposta.slice(0, 10) > s.prazo_resposta.slice(0, 10);
};

/** Estados presentes nos dados que o filtro padrão não lista. */
export const estadosForaDaLista = (lista: SolicitacaoLike[] | null | undefined, conhecidos: string[]) =>
  Array.from(new Set((lista ?? []).map((s) => s.status).filter((v): v is string => !!v && !conhecidos.includes(v)))).sort();
