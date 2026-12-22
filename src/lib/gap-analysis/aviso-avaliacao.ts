/**
 * Aviso (não bloqueante) sobre a avaliação de um requisito.
 *
 * "Conforme" sem nenhuma evidência e "Não aplicável" sem justificativa são
 * respostas que uma auditoria questiona. Não impedimos — há exceções
 * legítimas —, só deixamos o ponto à vista antes de gravar.
 * Devolve a chave de texto ou null.
 */
export function avisoDaAvaliacao(
  status: string | null | undefined,
  justificativa: string | null | undefined,
  evidencias: number,
  carregandoEvidencias = false,
): string | null {
  const semJustificativa = !(justificativa ?? '').trim();
  if (status === 'conforme' && !carregandoEvidencias && evidencias === 0) {
    return semJustificativa ? 'gapUi.drawer.avisoConformeSemProva' : 'gapUi.drawer.avisoConformeSemEvidencia';
  }
  if (status === 'nao_aplicavel' && semJustificativa) return 'gapUi.drawer.avisoNaSemJustificativa';
  return null;
}
