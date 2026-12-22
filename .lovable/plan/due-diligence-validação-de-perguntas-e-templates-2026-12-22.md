# Due Diligence: validação de perguntas e templates

## Limites desta rodada

- Corrigir somente os três achados relatados em Gerir Perguntas e Novo/Editar Template.
- Não alterar banco, registros reais, permissões, integrações, cálculos ou o estado ativo/inativo dos templates; não publicar.
- O registro fictício sem título já foi corrigido pelo usuário; nenhuma limpeza de dados está prevista.
- Pular novos testes de regressão e a verificação no navegador, conforme solicitado; fazer apenas a checagem de compilação após as alterações.

## 1. Nova Pergunta aceita título vazio

### Fatos confirmados

- O rótulo marca “Título da Pergunta *”, mas a rotina de salvar não valida o título antes de inserir ou atualizar.
- O atributo `required` do campo não protege o botão Criar/Atualizar do rodapé: esse botão chama a rotina de salvamento diretamente, sem submeter o formulário pela validação nativa.
- A mesma rotina atende criação e edição; por isso as duas operações podem gravar título vazio. Um título formado apenas por espaços também precisa ser rejeitado explicitamente.
- O sucesso exibido pelo usuário é coerente com esse caminho: após a gravação sem erro, a tela mostra a mensagem de sucesso e fecha o formulário.

### Correção

- Antes de qualquer inserção ou atualização, validar `titulo.trim()`: vazio ou somente espaços bloqueia o salvamento, sem toast de sucesso e sem chamada de gravação.
- Mostrar mensagem persistente junto ao campo, com `role="alert"`, `aria-invalid` e `aria-describedby`, e mover o foco para o título.
- Limpar o erro assim que o campo contiver texto não vazio.
- Aplicar a mesma validação à criação e à edição, preservando todos os demais campos e comportamentos.
- Acrescentar as mensagens em português e inglês no dicionário existente.

## 2. Nome do Template obrigatório apenas por toast

### Fatos confirmados

- A rotina já bloqueia nome vazio ou somente espaços usando `trim()`.
- O bloqueio aparece apenas como toast transitório; o rótulo “Nome do Template” não tem asterisco nem mensagem persistente associada ao campo.
- Como no formulário de pergunta, o botão do rodapé chama a rotina diretamente; portanto o `required` nativo não fornece esse feedback nesse caminho.

### Correção

- Marcar o rótulo como “Nome do Template *”.
- Manter a validação atual por `trim()`, mas apresentar o erro junto ao campo, associá-lo ao campo para leitores de tela e focar o nome ao tentar salvar vazio.
- Limpar o erro ao digitar um nome válido; manter os toasts de sucesso e os erros reais de gravação.
- Reutilizar a mensagem obrigatória já existente no dicionário, acrescentando texto apenas se necessário.

## 3. Flash “Novo Template” ao fechar a edição

### Fatos confirmados

- Ao fechar, o componente pai substitui todo o estado por `{ open: false }`, descartando imediatamente `template` e `mode`.
- Sem `mode`, `TemplateDialog` assume o modo padrão `create`; durante a animação de fechamento, o título passa a ser “Novo Template”.
- O efeito que preenche o formulário também roda com `open=false` e limpa os campos antes de o diálogo terminar de fechar.

### Correção

- Ao fechar ou concluir o salvamento, mudar apenas `open`, preservando `template` e `mode` até o fim da animação.
- Preencher ou limpar os campos somente ao abrir; não reinicializar o formulário durante o fechamento.
- Manter o título e o conteúdo de edição visíveis até o diálogo desaparecer. A próxima abertura em modo de criação continuará começando com campos limpos.
- Resolver nos componentes de Due Diligence, sem alterar o `DialogShell` compartilhado.

## Verificação

- Conferir estaticamente que criação e edição de pergunta passam pela mesma validação antes de qualquer gravação e que o nome do template mantém o bloqueio existente.
- Executar somente a checagem de compilação; não criar testes novos nem executar testes de navegador nesta rodada.
- Relatar expressamente que os fluxos não foram exercitados no navegador e que nenhum registro foi criado, alterado ou excluído.

## Detalhes técnicos

- `src/components/due-diligence/QuestionsManager.tsx`: estado do erro, referência/foco do título e guarda no início de `handleSubmit`; limpeza do erro na edição do campo e ao abrir um novo formulário.
- `src/components/due-diligence/TemplateDialog.tsx`: erro persistente e foco do nome; `if (!open) return` no efeito de preenchimento; rótulo obrigatório.
- `src/components/due-diligence/TemplatesManager.tsx`: `onOpenChange` e `onSuccess` preservam o restante do estado ao fechar.
- `src/i18n/modules/due-diligence.ts`: rótulos e mensagens PT/EN necessários, com validação das chaves usadas.
