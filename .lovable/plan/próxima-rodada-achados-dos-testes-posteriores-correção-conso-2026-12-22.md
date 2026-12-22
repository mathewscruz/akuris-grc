# Próxima rodada: achados dos testes posteriores (correção consolidada)

## Limites desta rodada

- Sem mudanças no banco, em dados reais, em permissões ou em integrações; sem publicação.
- Só telas, textos e testes. O que exigir mudança de regra ou de banco fica em "Pendências fora do plano".
- Testes com dados fictícios; nenhum dado pessoal ou conteúdo de caso no relatório.

## 1. Plano de ação: aba Histórico sempre vazia

**Fatos confirmados**
- A aba lê o registro de auditoria geral, filtrado pelo plano.
- Planos de ação não têm nenhum mecanismo que escreva nesse registro: o registro só recebe eventos de ativos, contratos, aditivos, controles, documentos, perfis e riscos.
- Não há nenhuma linha de plano de ação no registro, em nenhuma empresa. Portanto não houve perda de histórico: criação e alteração de planos nunca foram gravadas.

**Correção (só tela)**
- Trocar "Sem histórico registrado" por um texto que diga a verdade: alterações de planos de ação ainda não são registradas.
- Mostrar na aba o que já existe no próprio plano: data de criação e data da última atualização, identificadas como tal, sem inventar eventos.

**Pendência fora do plano**
- Registrar criação e mudança de status/prazo/responsável exige um gatilho de auditoria no banco, como o que Riscos já tem.

## 2. Formulário "zerado" aparece antes de fechar (plano de ação e controle)

**Fatos confirmados**
- Nos dois formulários, a rotina que preenche os campos roda também quando o formulário fecha. Durante a animação de fechamento, os campos já estão em branco.
- No controle, com o Nome em branco, o assistente exibe o aviso de campo em falta — é o "erro de Nome" visto.
- Em Planos de Ação, a página ainda limpa o plano em edição ao fechar, o que dispara a mesma rotina.
- O formulário de Teste de controle tem a mesma rotina e está sujeito ao mesmo efeito.

**Correção**
- Preencher os campos apenas ao abrir; ao fechar, manter o conteúdo até a animação terminar.
- Aplicar em Plano de Ação, Controle e Teste de controle.

**Sugestão**
- Fazer uma varredura dos demais formulários com o mesmo padrão e corrigir os que forem confirmados, listando-os no relatório.

## 3. Novo Teste de controle começa com resultado "Efetivo"

**Fatos confirmados**
- O formulário novo nasce com resultado "eficaz", enquanto eficácia de desenho e operacional nascem "Não avaliado".
- O banco exige um resultado, mas não tem valor padrão: a escolha vem só da tela.
- Um teste novo é gravado como rascunho; a atestação é um passo separado e quem executou não pode atestar.

**Correção**
- Teste novo abre sem resultado escolhido; Guardar exige a escolha e aponta o campo. Edição mantém o valor já gravado.

**A verificar antes de alterar (primeiro passo)**
- Se um teste em rascunho, sem atestação, já entra no cálculo de eficácia do controle. Se entrar, isso é regra de negócio: registro como pendência e não altero.

## 4. Risco: residual "Baixo 1" sem avaliação residual

**Fatos confirmados**
- É regra intencional do banco: sem avaliação residual, o residual assume a probabilidade e o impacto inerentes (para o risco não sumir do mapa de calor residual).
- Por isso todo risco tem residual preenchido; a tela não tem como saber se foi avaliado ou herdado.

**Correção (só tela)**
- Quando residual e inerente forem iguais, mostrar no bloco residual a nota: "Igual ao inerente — sem avaliação residual, o sistema assume o inerente." Sem alterar o valor nem a regra.

**Dúvida**
- Um residual avaliado de propósito como igual ao inerente receberá a mesma nota. Distinguir os dois casos exige um campo novo no banco (pendência fora do plano).

## 5. Tratamento de risco: responsável e prazo exigidos sem marcação

**Fatos confirmados**
- A tela exige responsável e prazo ao guardar, mas os rótulos não os marcam como obrigatórios.
- O banco aceita ambos vazios; a exigência é só da tela.
- As mensagens de erro desses campos estão escritas só em português, fora do dicionário.

**Correção**
- Marcar os dois campos como obrigatórios no rótulo, mantendo a validação atual.
- Passar as mensagens para o dicionário (pt e en).

## 6. Itens da fila da rodada anterior (incluídos na correção consolidada)

- Textos do painel de detalhe vistos sem tradução/acentos ("Close", "Proximo", "Visao"): confirmar no app e corrigir.
- Latência ao navegar: medir antes de propor qualquer mudança; só relatar.
- Decisões que aguardam resposta e não serão alteradas sem ela: equivalência dos estados de Solicitações, rascunhos em "Riscos ativos", escopo do cartão ROPA.
- Se houver outros itens na fila que não constam desta conversa, envie-os para eu incluir.

## Pendências fora do plano (exigem banco ou regra)

- Histórico de planos de ação gravado no banco.
- Histórico próprio de manutenções de ativos.
- Marca de "residual avaliado" no risco.
- Regra de contagem de testes não atestados, se a verificação do item 3 a confirmar.

## Testes de regressão

- Plano de ação: aba Histórico mostra o texto novo e as datas de criação/atualização; não mostra "Sem histórico registrado".
- Plano de ação, Controle e Teste: ao guardar/fechar, os campos mantêm o conteúdo e o aviso de Nome não aparece.
- Teste de controle: novo abre sem resultado; Guardar sem escolher é bloqueado; edição preserva o resultado; gravação sai como rascunho, sem atestação.
- Risco: residual igual ao inerente mostra a nota; residual diferente não mostra.
- Tratamento: rótulos marcados; guardar sem responsável ou sem prazo lista os dois campos.
- Conferência na tela em página isolada, como na rodada anterior; a conferência com sessão iniciada continua indisponível neste projeto.

## Detalhes técnicos

- `PlanoAcaoDetailDrawer.tsx`: aba `historico` (consulta a `audit_logs` com `table_name = 'planos_acao'`); chave `planosAcao.historyEmpty`.
- `PlanoAcaoDialog.tsx`, `ControleDialog.tsx`, `ControlesTestesDialog.tsx`: efeito com dependência em `open`; acrescentar `if (!open) return` e limpar `showIdentErrors` ao abrir.
- `ControlesTestesDialog.tsx`: `emptyForm.resultado` passa a `""`, com placeholder no Select e erro no campo; `controles_testes.resultado` é NOT NULL sem default; verificar `eficacia_dos_controles` (somente leitura).
- `RiscoVisuals.tsx` (`ScoreBlock`) e `RiscoDetailDrawer.tsx`: nova prop de nota; origem do valor em `tg_risco_calcular` (COALESCE residual → inicial).
- `TratamentoForm.tsx`: rótulos de `responsavel` e `prazo`; mensagens do `superRefine` para `t()`.
- Testes novos em `src/__tests__/teste-amostral-rodada-2.test.tsx`.
