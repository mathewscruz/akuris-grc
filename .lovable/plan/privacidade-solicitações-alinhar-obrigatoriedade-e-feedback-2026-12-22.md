# Privacidade/Solicitações: alinhar obrigatoriedade e feedback ao guardar

## O que foi confirmado

- `SolicitacaoTitularDialog` exige duas coisas para criar ou editar: um **tipo de solicitação** e **pelo menos um** entre nome e e-mail do titular. Portanto, preencher somente nome ou somente e-mail é permitido pela regra atual.
- Nome e e-mail aparecem ambos com `*`, embora não sejam individualmente obrigatórios. O tipo também tem `*` e esse indicador está correto.
- Ao guardar vazio, o código verifica primeiro o tipo e retorna; só depois verifica nome/e-mail. Por isso os erros aparecem sequencialmente e somente em toast.
- A verificação de nome/e-mail usa os valores sem `trim()`, portanto texto composto apenas por espaços conta hoje como preenchido.
- O botão Guardar do `DialogShell` chama `handleSave` diretamente; não há validação nativa de formulário que complemente esse feedback.

## Correções

1. **Manter e explicitar a regra**
   - Continuar exigindo o tipo e pelo menos um entre nome e e-mail, tanto na criação como na edição.
   - Remover o asterisco dos rótulos individuais de Nome e E-mail.
   - Mostrar junto ao grupo “Dados do Titular” a orientação “Informe pelo menos um: nome ou e-mail”, com equivalente em inglês.
   - Manter o asterisco no Tipo de Solicitação.
   - Considerar nome e e-mail compostos apenas por espaços como vazios, sem alterar os demais requisitos.

2. **Mostrar todas as pendências básicas na mesma tentativa**
   - Ao guardar sem tipo e sem nome/e-mail, apresentar os dois erros de uma vez, em vez de exigir duas tentativas.
   - Mostrar “Selecione o tipo de solicitação” junto ao seletor.
   - Mostrar “Informe pelo menos o nome ou o e-mail do titular” junto aos campos do titular, associando a mensagem aos dois campos sem sugerir que ambos sejam obrigatórios.
   - Usar `role="alert"`, `aria-invalid` e `aria-describedby`; manter os avisos visíveis até a correção.

3. **Foco e revalidação**
   - Colocar o foco no primeiro campo pendente: tipo primeiro; se o tipo estiver preenchido, nome quando nome e e-mail estiverem vazios.
   - Limpar o erro do tipo assim que uma opção for selecionada.
   - Limpar o erro compartilhado assim que nome ou e-mail tiver conteúdo válido; se o usuário apagar ambos depois de uma tentativa, o aviso volta a aparecer.
   - Limpar esses estados ao abrir o diálogo, evitando que erros de uma tentativa cancelada apareçam na próxima abertura.

4. **Preservar o restante do fluxo**
   - Não alterar payload, tabelas, permissões, jurisdição, prazos, status ou as validações específicas de identidade, recusa e prorrogação.
   - Manter os toasts de sucesso e de falha da gravação; remover apenas os toasts de validação substituídos pelos erros junto aos campos.

## Arquivos previstos

- `src/components/dados/SolicitacaoTitularDialog.tsx`: estado dos erros, referências para foco, validação agregada, revalidação e associação acessível das mensagens.
- `src/i18n/modules/dados-dashboard.ts`: rótulos e mensagens alinhados em PT e EN.

## Verificação

- Conferir a compilação após as alterações.
- Conforme solicitado, não criar nem executar testes e não abrir o fluxo no navegador.
- Não criar, editar ou excluir solicitações; não alterar banco de dados e não publicar.
