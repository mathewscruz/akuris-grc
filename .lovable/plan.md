# Correções do teste amostral do Akuris

Nada será publicado e nenhum registro real será alterado. Todas as correções são de tela e de leitura; não há mudança de banco, permissões ou integrações. Os testes usam dados fictícios.

## O que a investigação confirmou

| Achado | Causa confirmada | Tipo |
|---|---|---|
| Incidentes: Editar sobre o título, X sobre Comunicação | O painel de detalhe reserva um canto pequeno para ações; Incidentes coloca ali uma barra larga (Editar + 3 botões), que empurra o título e fica sob o X | Erro de tela |
| Flash de detalhe genérico ao fechar (Incidentes, Sistemas) | Ao fechar, o registro é limpo antes da animação terminar e o painel mostra o título padrão "Detalhe" | Erro de tela |
| "Em Tratamento" fora do filtro e de Aberto | 1 registro está gravado como "em tratamento"; a tela o agrupa em "Em investigação" mas exibe a etiqueta "Em Tratamento". O cartão "Abertos" conta só o estado "aberto" | Rótulo incoerente |
| Tratamentos/Evidências abrem formulário | Os três botões mostram a contagem mas abrem "novo registro" | Erro de tela |
| Solicitações: cartão 5 pendentes | Os dados têm estados antigos ("em andamento", "concluída") que a tela não reconhece; tudo que não é "atendida/rejeitada" conta como pendente | Erro de cálculo |
| Concluídas com "Vencido" | Mesma causa: "concluída" não é tratada como encerrada, então o prazo é comparado com hoje | Erro de cálculo |
| ISO 27001: numeração diferente | A lateral numera em ordem alfabética; o conteúdo numera na ordem da norma | Erro de tela |
| ISO 27001: denominadores | A lateral mostra avaliados/aplicáveis; o conteúdo mostra conformes/aplicáveis, sem dizer qual é qual | Falta de legenda |
| ISO 27001: voltar de um requisito | O botão voltar abre o framework sem a categoria nem a posição | Erro de tela |
| Underscores | Exportações de Controles, frequência no detalhe do controle e todas as tabelas dos relatórios (LGPD incluído) usam o valor interno | Erro de tela |
| Planos de Ação: aviso sem editar | O "estado inicial" é fotografado antes de o formulário ser preenchido, então qualquer formulário aberto já parece alterado | Erro de tela |
| Licenças: 4 x 1 | Não é erro de dados. O cartão conta pela data de vencimento (4 passaram da data); o filtro usa o status cadastrado (só 1 foi marcada "vencida"; 3 seguem "ativa") | Regras diferentes |
| ROPA: 5 x 1 grupo | Não é erro de dados. O cartão conta tratamentos ativos (5); a lista mostra ROPAs, e os 5 tratamentos estão no grupo "sem ROPA" | Rótulo enganoso |
| Planos de Ação/Kanban | Os indicadores do topo são calculados sobre todos os planos da aba, ignorando os filtros; "atrasado" substitui o status de execução na exibição | Falta de legenda |
| Auditorias concluídas | Há auditorias concluídas com itens ainda pendentes nos dados | A esclarecer na tela |

## Correções

### 1. Painel de detalhe (Incidentes, Sistemas e demais módulos)
- Título com espaço reservado e quebra de linha; ações largas passam para uma linha própria abaixo do título; anterior/próximo ficam separados do X.
- Em telas estreitas, as ações empilham sem cobrir o título nem o fechar.
- O painel mantém o último registro exibido até a animação de fechamento terminar (fim do flash).

### 2. Incidentes
- Filtro de status passa a listar "Em tratamento" como opção própria; o cartão "Em investigação" continua contando investigação + tratamento, com essa descrição explícita. Nenhum registro muda de estado.
- A descrição "abertos" do cartão Total passa a dizer "em curso" (aberto, investigação, tratamento, contido), que é o que o usuário espera.
- Botões do detalhe separados em duas funções: o número abre a lista (aba Ligações, com Tratamentos, Evidências e Comunicações); um botão "Adicionar" identificado abre o formulário.
- Cancelar o formulário volta ao detalhe na mesma aba.

### 3. Privacidade / Solicitações
- Estados antigos lidos como os atuais, sem reescrever o banco: "concluída" = Atendida; "em andamento" = Em análise.
- Cartão "Pendentes", "Fora do prazo", filtro e etiqueta de prazo usam a mesma regra.
- Encerradas deixam de mostrar "Vencido"; quando há data de resposta posterior ao prazo, mostram "Respondida com atraso" (histórico), em tom neutro.
- O painel de pendências e o relatório usam a mesma leitura.

### 4. ISO/IEC 27001 (Gap Analysis)
- Lateral e conteúdo com a mesma ordem (a da norma) e a mesma numeração.
- Legendas: "avaliados de aplicáveis" na lateral e "conformes de aplicáveis" no conteúdo.
- Tabela: colunas secundárias recolhem em larguras menores; quando ainda houver rolagem, aparece uma indicação visual na borda.
- Voltar de um requisito reabre a mesma categoria e a mesma posição.
- Aviso "indicadores do framework inteiro" quando há filtro ativo.

### 5. Rótulos legíveis
- Controles: exportações CSV/PDF e frequência no detalhe.
- Relatórios (LGPD e os demais modelos): tipo, status, criticidade, sensibilidade e base legal passam pelo dicionário de rótulos, na prévia e no PDF.

### 6. Planos de Ação
- Primeiro, teste que reproduz: abrir, avançar etapas, cancelar sem editar → hoje pede confirmação.
- Correção: fotografar o estado inicial depois do preenchimento (incluindo responsável e prazo sugeridos).
- Status de execução e atraso exibidos separadamente (ex.: "Em andamento" + marca "Atrasado há N dias"); o filtro "Atrasado" continua existindo.
- Indicadores do topo com a nota "todos os planos desta aba" quando houver filtro.

### 7. Licenças e ROPA (só esclarecimento, sem mudar regra)
- Licenças: cartão renomeado para "Com data vencida"; licença ativa com data passada ganha a marca "Venceu há N dias" ao lado da data; novo filtro "Com data vencida" que devolve os mesmos registros do cartão. O status cadastrado não é alterado.
- ROPA: cartão renomeado para "Tratamentos ativos"; clicar leva à lista de tratamentos.

### 8. Melhorias sugeridas
- Riscos e Continuidade: indicador de carregamento no lugar de zeros provisórios nos detalhes.
- Trilha do ativo: nome do ativo no título.
- Avaliação de requisito: aviso (não bloqueante) quando faltar justificativa ou evidência; exceções justificadas continuam permitidas.
- Auditorias: auditoria concluída com itens pendentes mostra "Concluída · N itens pendentes".
- Latência: medir tempos de navegação nos módulos principais antes de qualquer mudança e relatar o que for encontrado; só otimizo o que a medição apontar.

## Dúvidas que ficam registradas
- "Em andamento" antigo em Solicitações será lido como "Em análise". Se preferir "Em execução", troco.
- Origem do estado "em tratamento" em Incidentes (não é oferecido no formulário atual): vou identificar se veio de importação ou de versão antiga e relatar.
- Auditorias concluídas com itens pendentes: mantenho permitido e apenas sinalizo; bloquear a conclusão seria mudança de regra.

## Testes de regressão
- Painel de detalhe: título, ações e fechar sem sobreposição em 1280, 768 e 390 px; alvos de clique; ausência do título genérico ao fechar.
- Incidentes: filtro por estado (incluindo tratamento), cartões, abrir lista x adicionar, cancelar preserva aba.
- Solicitações: contagem com estados antigos, filtro Atendida, etiqueta de prazo em encerradas.
- Gap Analysis: numeração igual nos dois lados, retorno à categoria.
- Rótulos: nenhuma célula exportada com underscore.
- Planos de Ação: cancelar sem editar não pede confirmação; editar pede.
- Licenças: cartão e filtro "Com data vencida" devolvem o mesmo total.

## Detalhes técnicos
- `RecordDetailDrawer`: nova linha de ações (`actionsBar`), `pr-12` no cabeçalho, retenção do último conteúdo por ref enquanto `open=false`; prop opcional `initialTab`.
- `Incidentes.tsx` + `lib/metrics/incidentes.ts`: estado canônico `tratamento` separado de `investigacao`; `isIncidenteEmCurso` inalterado; grupos de Tratamentos/Evidências em `useIncidenteLigacoes`.
- `lib/metrics` (novo `solicitacoes.ts`): `estadoSolicitacao`, `isSolicitacaoEncerrada`; usado em `Privacidade.tsx`, `useMinhasPendencias`, `KpiDrillDownDrawer`, `generateTemplatePDF`.
- `CategorySidebar` recebe a ordem por `ordem` do requisito; `GapAnalysisRequirementPage.voltar` preserva `?categoria=` e posição via `location.state`.
- `generateTemplatePDF.ts` e exportações de `ControlesContent`: `formatStatus` nas células de enum.
- `PlanoAcaoDialog`: snapshot calculado dos mesmos valores usados no reset, não do estado anterior.
- `AtivosLicencas.tsx`: filtro derivado usando o predicado de `useLicencasStats`.
- Todos os textos novos em pt e en via `t()`; consultas continuam filtradas por `empresa_id`.
- Verificação: testes Vitest e build; conferência visual autenticada não é possível neste projeto (sessão de teste indisponível), então a responsividade do painel é coberta por teste de componente e Playwright em página de teste isolada.
