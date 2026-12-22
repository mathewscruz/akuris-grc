# Due Diligence: fornecedor e contexto do filtro de avaliações

## Limites desta rodada

- Não alterar banco, registros reais, permissões, integrações, cálculos ou o estado ativo/inativo dos templates; não publicar.
- O título fictício já foi restaurado pelo usuário; nenhuma limpeza de dados está prevista.
- Pular novos testes de regressão e a verificação no navegador; fazer apenas a checagem de compilação.
- Não repetir correções que já estão presentes no código da rodada anterior.

## 1. Edição de pergunta com espaços e flash em Gerir Perguntas

### Situação confirmada no código atual

- Criação e edição de perguntas usam a mesma rotina de salvamento. Antes de qualquer inserção ou atualização, ela já valida `titulo.trim()`, bloqueia vazio ou somente espaços, mostra erro junto ao campo e move o foco para o título.
- Ao fechar qualquer modo de template, inclusive `questions` (Gerir Perguntas), o componente pai já preserva `template` e `mode`; o formulário também deixou de ser reinicializado com `open=false`. Isso impede que o modo ausente assuma `create` e mostre “Novo Template” durante a animação.
- Essas duas ocorrências, portanto, já estão cobertas pela correção anterior. Nenhuma alteração adicional será feita nelas nesta rodada; a ausência de verificação visual continuará registrada no relatório.

## 2. Novo Fornecedor: nome vazio bloqueado apenas por toast

### Fatos confirmados

- A rotina já bloqueia nome vazio ou somente espaços usando `trim()`.
- O rótulo já tem asterisco, mas o único feedback de erro é um toast transitório; não há mensagem associada ao campo nem foco.
- O botão Criar do rodapé chama o salvamento diretamente, sem passar pela validação nativa do `required`.
- Criação e edição compartilham a mesma rotina de validação.

### Correção

- Manter a validação por `trim()` e, quando o nome estiver vazio, mostrar mensagem persistente junto ao campo com `role="alert"`, `aria-invalid` e `aria-describedby`.
- Mover o foco para o nome e limpar o erro assim que o campo contiver texto não vazio.
- Reutilizar a mensagem “Nome é obrigatório” já disponível em português e inglês.
- Limpar o estado do erro ao abrir um formulário válido, sem alterar os demais campos, a consulta à Receita ou o fluxo de salvamento.

## 3. Busca do fornecedor permanece após cancelar Nova Avaliação

### Fatos confirmados

- A busca não é criada dentro do formulário Nova Avaliação. A ação “Nova” no cadastro do fornecedor grava o contexto desse fornecedor na página, troca para a aba Avaliações e só depois abre o formulário.
- Ao receber esse contexto, a aba copia o nome do fornecedor para a busca da lista. Cancelar apenas fecha o formulário; não limpa o texto nem o contexto.
- A busca também é preservada na memória da lista ao trocar de aba. Hoje o campo mostra o texto, mas nada informa que ele veio da ação feita no cadastro do fornecedor.
- Não houve criação ou envio de avaliação nesse fluxo.

### Decisão

- Manter o filtro após cancelar, pois ele pertence à navegação para as avaliações daquele fornecedor e pode ser útil mesmo sem criar uma avaliação. Não apagar automaticamente uma pesquisa que a pessoa possa querer conservar.
- Tornar esse contexto explícito e oferecer limpeza imediata, em vez de deixar uma busca persistente sem explicação.

### Correção

- Quando a lista estiver filtrada pela navegação a partir de um fornecedor, mostrar junto à busca uma etiqueta “Fornecedor: {nome}” com ação “Limpar”.
- Limpar remove o texto da busca e o contexto do fornecedor, mantendo os demais filtros de status e categoria.
- Se a pessoa editar manualmente a busca, remover a etiqueta de contexto sem apagar o novo texto.
- Fazer o comando “Limpar Filtros” já existente limpar também o contexto do fornecedor, evitando que ele reapareça.
- Usar o componente visual de etiqueta do sistema e textos em português e inglês.

## Verificação

- Conferir estaticamente que o nome do fornecedor é validado antes das mutações de criação e edição e que o erro é limpo ao corrigir.
- Conferir estaticamente os três caminhos do filtro contextual: cancelar preserva e identifica; limpar fornecedor remove somente esse filtro; limpar todos remove também o contexto.
- Executar somente a checagem de compilação; não criar testes novos nem executar testes de navegador.
- Relatar expressamente que os fluxos não foram exercitados no navegador e que nenhum registro foi criado, alterado ou excluído.

## Detalhes técnicos

- `src/components/due-diligence/FornecedoresManager.tsx`: estado e referência do erro de nome, guarda no início de `handleSubmit`, foco e limpeza ao digitar/abrir.
- `src/pages/DueDiligence.tsx`: callback para limpar `assessmentFilter` sem alterar a aba ativa.
- `src/components/due-diligence/AssessmentsManagerEnhanced.tsx`: etiqueta contextual com `Chip`, limpeza do fornecedor e integração com `clearFilters`; edição manual da busca encerra apenas o vínculo contextual.
- `src/i18n/modules/due-diligence.ts`: rótulo e ação acessível do filtro em PT/EN, reutilizando `nameRequired` para o fornecedor.
