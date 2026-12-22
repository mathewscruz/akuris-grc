# Continuidade — data obrigatória e significado dos indicadores de testes

## Fatos confirmados

- **Registrar Teste:** a data vazia é bloqueada somente com toast; o campo não recebe mensagem persistente, estado inválido nem foco.
- **Indicadores:** `testesRealizados` conta todas as linhas de `continuidade_testes`; `planosTestados` conta planos distintos com pelo menos uma linha. Nenhum dos dois exige resultado, aprovação ou tipo “Teste Real”.
- **Registro fictício:** a consulta em leitura confirmou um Tabletop sem resultado e com descrição explícita de que nenhum exercício real ocorreu. Ele permanece gravado e compõe os totais atuais de 11 registros e 5 planos com registro. O comportamento observado corresponde à regra existente, não a uma falha de cálculo.

## Correções

### 1. Erro persistente na data do teste

- Ao tentar registrar ou atualizar sem data, mostrar “Data do teste é obrigatória” junto ao campo, marcar o seletor como inválido e mover o foco para ele.
- Limpar o erro assim que uma data for escolhida.
- Associar label e mensagem ao seletor para tecnologias assistivas.
- Limpar o erro ao abrir o formulário sem esvaziar seu conteúdo durante o fechamento.
- Substituir apenas o toast dessa obrigatoriedade; manter os avisos de falha e sucesso do salvamento.

### 2. Explicar os indicadores sem mudar a regra

- Renomear **“Testes realizados”** para **“Testes registrados”** na página e na abertura do detalhamento.
- Apresentar a cobertura como **“Planos com teste registrado”**, mantendo o mesmo numerador e denominador.
- Acrescentar uma explicação curta: **“Conta planos com pelo menos um registro, mesmo sem resultado; não representa aprovação nem execução de exercício real.”**
- Alinhar o comentário do cálculo e os textos equivalentes do relatório para não descreverem simples registros como exercícios executados.
- Manter português e inglês e a identidade visual atual.

## Limites

- Não alterar consultas, contagens, denominação dos tipos de teste ou regras de cobertura.
- Não exigir resultado, não excluir registros sem resultado e não diferenciar Tabletop de exercício real nos cálculos.
- Não excluir nem editar o registro fictício; ele continuará afetando os indicadores.
- Não alterar banco, outros registros, permissões ou integrações e não publicar.
- Uma cobertura baseada somente em aprovação ou exercício real seria outra regra de negócio e exigiria decisão separada.

## Detalhes técnicos

- Ajustar `TesteDialog.tsx` com estado local de erro, foco pelo seletor de data e limpeza ao escolher uma data.
- Permitir que `DateField` encaminhe `aria-invalid` e `aria-describedby` ao botão do seletor, sem mudar seu comportamento.
- Atualizar textos em `Continuidade.tsx`, `useContinuidadeStats.tsx`, `cards-kpi.ts`, `t4-ciclo.ts`, `dashboard-widgets.ts` e o rótulo correspondente em `generateTemplatePDF.ts`.
- Reutilizar a mensagem de data obrigatória já existente nos dois idiomas.

## Verificação

- Conferir a compilação e revisar as chaves PT/EN alteradas.
- Não criar nem executar testes, incluindo verificação em navegador, conforme solicitado; essa limitação será informada ao final.
