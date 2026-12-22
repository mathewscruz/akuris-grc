# Privacidade: revalidação de campos no registo de dados pessoais

## Factos confirmados

Em `DadosPessoaisDialog`, a validação de obrigatoriedade ocorre apenas ao avançar ou guardar. Os campos alteram os valores do formulário, mas não revalidam as mensagens guardadas em `errors`. Por isso, uma mensagem pode continuar visível depois de o campo estar corrigido.

A mesma estrutura serve a criação e a edição. Nome e Finalidade exigem texto não vazio após remover espaços nas extremidades; Categoria, Categoria legal, Sensibilidade e Base legal exigem um valor selecionado. Estas regras serão preservadas.

O utilizador informou que o registo criado é fictício e não representa tratamento ou consentimento real. Não será consultado, alterado nem eliminado para esta correção.

## Correção proposta

1. Revalidar apenas os campos que já apresentam erro quando o utilizador altera o valor. Remover a mensagem assim que o campo satisfizer a regra existente, sem exigir outro clique em Avançar ou Guardar.
2. Aplicar o comportamento a Nome, Categoria, Categoria legal, Finalidade e Base legal, incluindo Sensibilidade por usar a mesma validação obrigatória.
3. Manter mensagens para texto composto apenas por espaços. Não limpar os erros de outros campos nem apresentar novos erros em campos ainda não validados.
4. Preservar a regra atual de Categoria legal: uma alteração feita pelo utilizador continua a limpar uma Base legal incompatível; abrir um registo existente não deve apagar a base guardada. Revalidar um erro já visível de Base legal contra o valor resultante dessa alteração, sem acrescentar critérios legais.
5. Associar as mensagens aos respetivos campos com identificadores e atributos de acessibilidade, incluindo os seletores, preservando o texto e a aparência existentes.

## Detalhes técnicos

- Concentrar a verificação de obrigatoriedade num auxiliar reutilizado pela validação das etapas e pelos handlers dos campos, evitando critérios diferentes.
- Alterar somente a apresentação e a revalidação em `src/components/dados/DadosPessoaisDialog.tsx`.
- Preservar o fluxo das três etapas, a validação final, os valores enviados e as opções dependentes da jurisdição.

## Verificação e limites

- Não criar nem executar testes de regressão, testes automatizados ou verificação no navegador, conforme pedido.
- Conferir apenas a compilação após a implementação e indicar no relatório que os fluxos não foram exercitados.
- Sem alterações ao banco, registos reais ou fictícios, permissões ou integrações; sem publicação.
- Não há mudança de regra de negócio proposta nem necessidade identificada de alteração no banco para este achado.
