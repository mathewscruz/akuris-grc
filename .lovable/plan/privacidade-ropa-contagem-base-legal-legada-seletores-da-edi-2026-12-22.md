# Privacidade/ROPA: contagem, base legal legada, seletores da edição e flash ao cancelar

## Factos confirmados

**Contagem 5 × 6.** O cartão da tira de indicadores soma apenas tratamentos com estado "Ativo" (`stats.ropaAtivos`); o agrupamento "Tratamentos sem ROPA" soma todos os tratamentos sem ROPA associado, em qualquer estado. Na base, essa empresa tem 6 tratamentos sem ROPA: 5 ativos e 1 em revisão. Os dois números estão certos, mas medem coisas diferentes. No código atual o rótulo do cartão é "Tratamentos ativos"; o texto "Registros ROPA" existe no dicionário mas não está ligado a nenhum cartão — não confirmei em que versão/ecrã ele foi visto.

**Alerta "Base fora da lei aplicável".** Os seis registos guardam a base legal como texto legível ("Execução de contrato", "Consentimento", "Legítimo interesse", "Obrigação legal", "Proteção do crédito") em vez da chave do vocabulário (`execucao_contrato`…), e não têm linhas na tabela de bases normalizadas. A avaliação compara o valor gravado literalmente com as chaves; por isso marca como desconhecido. As seis bases são reconhecidas pelo tradutor já existente (`chaveDaBaseLegal`) e pertencem à lei aplicável (BR): o alerta é falso, não há base inválida.

**Truncamento.** O rótulo da base é cortado a 24 caracteres por desenho; o alerta ao lado não tem dica com o texto completo e é cortado pela largura da coluna.

**Seletores vazios na edição.** Mesmo motivo: o seletor de base legal só aceita chaves, e o de titulares só aceita `clientes`, `funcionarios`… enquanto os registos guardam "Clientes", "Clientes e leads", "Colaboradores". O valor continua no formulário (não é apagado ao abrir), mas o seletor não o mostra. Guardar hoje manteria o texto antigo.

**Flash ao cancelar.** Ao fechar, a página limpa o registo selecionado no mesmo instante; durante a animação de saída o título passa a "Novo Registro ROPA" com os campos do registo anterior ainda preenchidos.

## Correções

1. **Leitura tolerante da base legal (sem tocar no banco).** Em `useJurisdicao().baseLegal`, quando o valor gravado não é uma chave, tentar reconhecê-lo com `chaveDaBaseLegal` e avaliar a chave resultante. Vale para lista, dossiê e filtro por base legal (o filtro passa a encontrar estes registos). Texto que não for reconhecido continua sinalizado, como hoje.
2. **Alerta legível.** Dica (title) com o texto completo no alerta e no rótulo; alerta sem corte.
3. **Edição preserva e mostra os valores.**
   - Base legal: ao abrir, converter o texto reconhecido na chave correspondente, para o seletor aparecer preenchido. A justificativa e a abrangência existentes são mantidas.
   - Titulares: casar ignorando maiúsculas/acentos ("Clientes" → Clientes). Quando o valor não corresponde a nenhuma opção ("Clientes e leads", "Colaboradores"), mostrá-lo como opção adicional "valor atual", selecionada, sem o converter nem presumir equivalência.
   - Nada é gravado ao abrir; o registo só muda se o utilizador guardar.
4. **Flash.** Não limpar o registo selecionado ao fechar; limpar apenas quando se abre para outro registo. O título mantém "Editar" até o painel sair.
5. **Contagem explícita.** Manter a regra do cartão (só ativos) e acrescentar uma dica curta: "Só tratamentos ativos; em revisão ou inativos não entram". Sem mudar o cálculo.

## Fora do âmbito
- Sem migração nem reescrita dos registos legados: o valor só passa a chave se o utilizador guardar a edição.
- Sem testes novos nem verificação no navegador, conforme pedido; apenas compilação.

## Detalhes técnicos
- `src/hooks/useJurisdicao.ts`: normalizar com `chaveDaBaseLegal` antes de `avaliarBaseLegal`; devolver também a chave resolvida.
- `src/pages/Privacidade.tsx`: `bases_legais` enriquecidas com a chave resolvida (para o filtro); `onClose` do `RopaDialog` deixa de chamar `setSelectedRopa(null)`; `hint` no cartão.
- `src/components/dados/RopaDialog.tsx`: normalização em `valoresDe` e no fallback de `basesLegais`; opção extra no seletor de titulares.
- `src/components/dados/RopaTab.tsx`: `title` no alerta.
- `src/i18n/modules/*`: chaves novas em PT e EN (dica do cartão, "valor atual").
