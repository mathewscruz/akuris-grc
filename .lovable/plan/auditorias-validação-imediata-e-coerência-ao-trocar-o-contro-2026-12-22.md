# Auditorias: validação imediata e coerência ao trocar o controle

## Limites

- Corrigir apenas os dois achados relatados em Auditorias.
- Não alterar banco, registros reais, permissões, integrações, regras de conclusão ou notificações.
- Não publicar.
- Não criar novos testes de regressão nesta rodada, conforme solicitado.

## 1. Limpar os erros de Nome e Tipo ao corrigir os campos

### Fato confirmado

`AuditoriaDialog` executa `validateForm` somente no envio. As ações de alterar Nome e Tipo atualizam os valores, mas não revalidam nem removem as mensagens já guardadas em `errors`; por isso elas permanecem até um novo clique em Criar.

### Correção

- Ao editar Nome ou escolher Tipo, revalidar esse campo e remover sua mensagem assim que o valor estiver válido.
- Aplicar o mesmo comportamento à validação do período quando as datas forem alteradas, sem ampliar as regras existentes.
- Manter a validação completa no envio e os bloqueios atuais de conclusão da auditoria.
- Preservar os textos PT/EN já existentes.

## 2. Atualizar título e descrição ao trocar o controle sem apagar edições manuais

### Fato confirmado

`ItemAuditoriaFormDialog` sempre atualiza o código para o controle selecionado, mas só copia título e descrição quando esses campos estão vazios. Ao substituir um controle por outro, o código muda e os textos anteriores permanecem, permitindo uma combinação incoerente.

### Correção

- Ao trocar o controle, atualizar automaticamente título e descrição quando esses campos ainda contiverem apenas valores derivados do controle anterior ou estiverem vazios.
- Se título ou descrição tiverem sido editados manualmente, pedir confirmação antes de substituí-los, oferecendo as escolhas claras:
  - **Manter meus textos**: troca apenas o vínculo e o código, preservando as edições.
  - **Usar dados do novo controle**: substitui os campos derivados pelos textos do novo controle.
- Não apagar título ou descrição ao apenas remover o vínculo.
- Manter inalterado o preenchimento por requisito de framework e o comportamento de salvamento.
- Adicionar somente os textos PT/EN necessários para essa confirmação.

## Verificação

- Conferir a compilação após as alterações.
- Fazer uma verificação manual focada: preencher Nome e Tipo após uma tentativa inválida e confirmar que as mensagens desaparecem; trocar controles com campos automáticos e com edições manuais, sem salvar registros reais.
- Não adicionar testes de regressão novos nesta rodada.

## Pendências de regra ou banco

Nenhuma. A correção proposta é somente de formulário e apresentação.
