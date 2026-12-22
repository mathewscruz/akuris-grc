# Continuidade — validação persistente e distinção entre plano e processo

## Fatos confirmados

- **Novo Plano e Nova Tarefa:** o envio vazio é bloqueado corretamente, mas a única orientação é um toast transitório. Os campos não recebem erro associado, estado inválido nem foco.
- **RTO/RPO:** são dois escopos independentes no modelo atual. O formulário do plano grava `continuidade_planos.rto_horas` e `rpo_horas`; a BIA grava metas de cada processo dentro de `processos_criticos`. A lista, o detalhe e as exportações leem somente os campos do plano. Salvar um processo com RTO 4h e RPO 1h, portanto, não preenche as metas gerais do plano; não há cópia automática nem cálculo que relacione os dois escopos.

## Correções

### 1. Erro persistente e foco nos campos obrigatórios

- Em **Novo/Editar Plano**, quando o nome estiver vazio, mostrar “Nome é obrigatório” junto ao campo, marcar o campo como inválido e mover o foco para ele.
- Em **Nova/Editar Tarefa**, aplicar o mesmo comportamento ao título vazio.
- Limpar o erro assim que o campo contiver texto válido, sem precisar tentar enviar novamente.
- Associar a mensagem ao campo para tecnologias assistivas e mantê-la visível até a correção; não depender do toast para essa validação.
- Limpar os erros ao abrir um novo formulário sem esvaziar seu conteúdo durante o fechamento, preservando o comportamento atual e evitando flashes.

### 2. Rotular claramente plano versus processo

- No formulário do plano, usar **“RTO do plano (horas)”** e **“RPO do plano (horas)”**, com uma orientação curta de que são metas gerais e que cada processo possui metas próprias na BIA.
- Na BIA, identificar **“RTO do processo (horas)”** e **“RPO do processo (horas)”**.
- Aplicar a mesma distinção nas colunas da lista, no detalhe do plano, no aviso “Planos sem RTO definido” e nas exportações CSV/PDF, que continuarão mostrando exclusivamente os valores do plano.
- Manter os textos em português e inglês e a identidade visual existente.

## Limites

- Não copiar, derivar, agregar ou recalcular valores entre BIA e plano.
- Não alterar banco, registros reais, permissões, integrações, regras de prontidão ou validações numéricas existentes.
- Uma eventual regra para consolidar metas dos processos nas metas do plano exigiria decisão de negócio separada e não faz parte deste plano.
- Não publicar.

## Detalhes técnicos

- Ajustar `PlanoDialog.tsx` e `TarefaDialog.tsx` com estado local de erro, referência para foco e atributos `aria-invalid`/`aria-describedby`.
- Ajustar os rótulos em `PreparacaoContinuidade.tsx`, `PlanoDetalheDialog.tsx`, `Continuidade.tsx` e `generateTemplatePDF.ts`.
- Atualizar os dicionários `continuidade-comp.ts`, `cards-kpi.ts` e a tradução usada pelo relatório PDF.
- Reutilizar as mensagens de obrigatoriedade já existentes nos dois idiomas.

## Verificação, sem novos testes de regressão

- Conferir compilação e executar somente testes existentes que sejam diretamente afetados.
- Em página isolada com dados fictícios e gravações bloqueadas, verificar: envio vazio, mensagem persistente, foco no campo e limpeza ao corrigir, nos dois formulários.
- Conferir visualmente os rótulos de plano e processo e confirmar que um valor fictício da BIA não é copiado para os campos do plano.
- Não criar novos testes de regressão, conforme solicitado.
