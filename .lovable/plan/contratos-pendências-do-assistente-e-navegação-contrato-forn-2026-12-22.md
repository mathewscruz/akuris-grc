# Contratos: pendências do assistente e navegação Contrato ↔ Fornecedor

## O que foi confirmado

Fatos lidos no código atual:

- O assistente de contrato valida uma pendência de cada vez: na primeira etapa verifica o Nome e só depois o Número, mostrando um único aviso no topo e um toast. Por isso o aviso "muda" para Número depois de corrigir o Nome.
- Nenhum dos três campos obrigatórios (Nome, Número, Fornecedor) recebe erro junto ao campo nem foco; o foco vai para o aviso do topo.
- Ao guardar, a verificação final também para na primeira pendência encontrada.
- A ligação do fornecedor para o contrato usa o mesmo endereço da busca global, e esse endereço abre diretamente o formulário "Editar Contrato". No sentido inverso (contrato para fornecedor) abre o painel de detalhe. Os dois sentidos são, portanto, inconsistentes.
- O indicador de registo a abrir fica no endereço e nunca é removido; a página volta a avaliá-lo sempre que a lista de contratos ou de fornecedores é recarregada.
- O painel do fornecedor vive dentro da aba Fornecedores e é desmontado quando a aba muda; o painel do contrato vive na página.

Ainda não confirmado:

- A causa exata dos painéis vazios com o tipo anterior durante a transição. Os dois pontos acima (indicador que permanece no endereço e painel desmontado na troca de aba) são candidatos, mas não foram reproduzidos. O primeiro passo da implementação é reproduzir a transição com dados fictícios e sem gravações, para corrigir a causa observada e não uma suposição.

O contrato fictício em Rascunho e o fornecedor fictício permanecem como estão; nada será alterado nem excluído.

## Correções

1. Pendências do assistente
   - Erro persistente junto a Nome, Número e Fornecedor, com foco no primeiro campo pendente da etapa.
   - Na etapa, todas as pendências aparecem ao mesmo tempo (Nome e Número juntos), e cada erro desaparece assim que o campo fica válido, incluindo valores só com espaços.
   - Ao guardar, o aviso lista todas as pendências de todas as etapas, e o assistente leva à primeira etapa com pendência.
   - O toast repetido deixa de ser a única indicação; o aviso do topo passa a ser um resumo da lista.

2. Destino explícito da ligação
   - A ligação fornecedor → contrato passa a abrir o painel de detalhe do contrato, tal como a ligação contrato → fornecedor abre o detalhe do fornecedor. A edição continua disponível no botão Editar do painel.
   - A busca global, que usa o mesmo endereço, passa a ter o mesmo destino (detalhe em vez de edição direta). Este é o único ponto que muda um comportamento existente; se preferir manter a edição direta na busca global, fica apenas a ligação entre fornecedor e contrato alterada.
   - O formulário de edição ganha uma identificação clara do contrato em edição (número e nome) no cabeçalho, para que nunca abra sem contexto.

3. Transição sem painéis vazios
   - Reproduzir primeiro o percurso Contrato → Fornecedor → Contrato.
   - O indicador do endereço é consumido uma única vez: depois de abrir o registo, é removido, para não reabrir painéis quando as listas recarregam.
   - O painel que fecha mantém o conteúdo do registo até sair, também quando a aba muda no mesmo instante.

## Fora do plano

- Sem alterações em banco, dados reais, permissões ou integrações; sem publicação.
- Sem testes de regressão novos, conforme pedido. A compilação será conferida; a reprodução da transição serve só para identificar a causa.

## Detalhes técnicos

- `ContratoDialogWizard.tsx`: `getStepError` passa a `getStepErrors(step)` devolvendo `{ campo, mensagem }[]`; estado de erros por campo com `aria-invalid`/`aria-describedby`, `role="alert"` e foco por id (`nome`, `numero_contrato`, `fornecedor_id`); `handleSubmit` agrega as três etapas. Cabeçalho de edição com número e nome na descrição do `DialogShell`.
- `Contratos.tsx`: o efeito de `focus` passa a chamar `setDetalheContrato` em vez de abrir o assistente, e remove `focus` com `setSearchParams(..., { replace: true })` após tratar; mesma remoção quando o alvo é fornecedor, depois de o gestor o abrir.
- `FornecedoresManager.tsx` / `RecordDetailDrawer.tsx`: ajuste da saída do painel conforme a causa reproduzida (candidato: manter o conteúdo da aba Fornecedores montado enquanto o painel sai).
- Textos novos em `contratos-ativos.ts`, em pt e en.
