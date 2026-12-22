# Correções do teste amostral do Akuris

Nada será publicado nem alterado em registros reais. Correções só de tela e leitura: sem mudança de banco, permissões ou integrações. Testes com dados fictícios.

## O que a investigação confirmou

| Achado | Causa confirmada |
|---|---|
| Incidentes: Editar sobre o título, X sobre Comunicação | O painel reserva um canto pequeno para ações; Incidentes põe ali uma barra larga, que empurra o título e fica sob o X |
| Flash de detalhe genérico ao fechar | O registro é limpo antes de a animação terminar e o painel mostra o título padrão |
| "Em Tratamento" fora do filtro | 1 registro gravado como "em tratamento"; a tela o agrupa em "Em investigação" mas exibe "Em Tratamento". "Abertos" conta só o estado "aberto" |
| Tratamentos/Evidências abrem formulário | Os botões mostram a contagem mas abrem "novo registro" |
| Contagem de tratamentos fica 0 | O detalhe guarda uma cópia do incidente tirada ao abrir; a lista atualiza, a cópia não |
| Assistente de incidente avança sem Título | Não valida ao trocar de etapa; só ao gravar, e o erro pode ficar numa etapa não visível |
| Solicitações: 5 pendentes; concluídas "Vencido" | Dois estados ("em andamento", "concluída") não são reconhecidos; tudo que não é atendida/rejeitada conta como pendente e tem o prazo comparado com hoje |
| ISO 27001: numeração | A lateral numera em ordem alfabética; o conteúdo, na ordem da norma |
| ISO 27001: denominadores | Lateral = avaliados/aplicáveis; conteúdo = conformes/aplicáveis, sem legenda |
| ISO 27001: voltar de um requisito | Reabre o framework sem a categoria nem a posição |
| Underscores | Exportações de Controles, frequência no detalhe do controle e as tabelas dos relatórios (LGPD incluído) usam o valor interno |
| Planos de Ação: aviso sem editar | O "estado inicial" é fotografado antes de o formulário ser preenchido |
| Novo risco avança sem probabilidade/impacto | A etapa manda validar esses campos, mas a regra os trata como opcionais e sempre passa |
| Risco: categoria e responsável só no fim | A finalização exige os quatro campos com mensagem genérica e sem marca nos campos |
| Licenças 4 x 1 | Não é erro de dados: o cartão conta pela data (4 passaram); o filtro usa o status cadastrado (1 "vencida", 3 ainda "ativa") |
| ROPA 5 x 1 grupo | Não é erro de dados: o cartão conta tratamentos ativos (5); a lista mostra ROPAs, e os 5 estão no grupo "sem ROPA" |
| Nova Licença: erro bruto de banco | O formulário não valida nada; data de início vazia vai nula ao banco e a mensagem técnica é exibida |
| Licença cancelada conta em "Em dia" e recomenda renovar | "Em dia" = total menos a vencer e vencidas, sem olhar o status; o alerta do detalhe olha só a data |
| Ativo Software com seção "Hardware" | O título é fixo para todo ativo que não seja de nuvem |
| Trilha: JSON e manutenção ausente | A trilha imprime os valores em formato técnico e lê apenas alterações do próprio ativo; manutenções não geram registro de auditoria |
| "Riscos ativos" 55 → 56 | Conta todo risco não arquivado, rascunhos incluídos. Não encontrei regra que diga se é intencional |
| Planos de Ação/Kanban | Indicadores do topo ignoram os filtros; "atrasado" substitui o status de execução na exibição |
| Auditorias concluídas | Há auditorias concluídas com itens pendentes nos dados |

## Correções

### 1. Painel de detalhe (todos os módulos que o usam)
- Título com espaço reservado; ações largas em linha própria abaixo dele; anterior/próximo separados do X; empilhamento em telas estreitas.
- O painel mantém o último registro até o fechamento terminar (fim do flash).

### 2. Incidentes
- Filtro com "Em tratamento" como opção própria; "Em investigação" segue somando os dois, com essa descrição. Nenhum registro muda.
- A descrição do cartão Total passa de "abertos" para "em curso" (aberto, investigação, tratamento, contido).
- No detalhe, o número abre a lista (Tratamentos, Evidências, Comunicações) e um botão "Adicionar" abre o formulário; cancelar volta à mesma aba.
- Contagens lidas da lista atualizada: o novo tratamento aparece de imediato.
- Assistente: avançar valida a etapa atual; etapas com pendência ficam marcadas; ao gravar, vai à primeira pendência e lista o que falta.

### 3. Privacidade / Solicitações
Verificação dos dois estados:
- Nenhuma versão do sistema que encontrei grava "concluída" ou "em andamento" (o desenho original previa pendente, em análise, atendida, rejeitada). São 4 registros de uma única empresa, criados no mesmo dia.
- As 2 "concluídas" têm data de resposta, resposta registrada, identidade verificada ou dispensada e nenhuma recusa. Isso comprova que estão **encerradas com resposta**, não que foram classificadas como "Atendida".
- As 2 "em andamento" têm responsável e identidade verificada, sem resposta. Isso comprova que estão **em curso**; nada indica se seriam "Em análise" ou "Em execução".

Portanto não converto nem renomeio:
- Os valores ficam como estão e aparecem com o próprio nome; o filtro passa a oferecê-los quando existirem. "Atendida" continua devolvendo só as atendidas.
- Agrupamento apenas nos contadores, explicado na tela: **Encerradas** = atendida, rejeitada, concluída; **Em curso** = o resto. "Pendentes" conta só as em curso (3 no caso observado).
- "Fora do prazo" e "Vencido" valem só para as em curso. Encerradas com resposta posterior ao prazo mostram "Respondida com atraso" (histórico); nas 2 observadas a resposta foi no prazo.
- Painel de pendências e relatório usam o mesmo agrupamento.

### 4. ISO/IEC 27001
- Mesma ordem (a da norma) e mesma numeração na lateral e no conteúdo; legendas "avaliados de aplicáveis" e "conformes de aplicáveis".
- Tabela recolhe colunas secundárias em larguras menores e sinaliza rolagem horizontal quando existir.
- Voltar de um requisito reabre a mesma categoria e posição.
- Aviso de que os indicadores são do framework inteiro quando há filtro.

### 5. Rótulos legíveis
- Controles (exportações e detalhe) e todos os modelos de relatório, na prévia e no PDF.

### 6. Planos de Ação
- Primeiro, teste que reproduz o aviso ao cancelar sem editar; depois, fotografar o estado inicial após o preenchimento.
- Status de execução e atraso exibidos separadamente; filtro "Atrasado" mantido.
- Nota "todos os planos desta aba" nos indicadores quando houver filtro.

### 7. Riscos
- Probabilidade e impacto validados de fato ao avançar. Gravar rascunho com campos vazios continua permitido.
- Categoria e responsável marcados como necessários para finalizar; a finalização lista todas as pendências, por etapa.
- "Riscos ativos": regra inalterada; o cartão mostra "inclui N rascunhos".
- Detalhes de Riscos e Continuidade: carregamento no lugar de zeros provisórios.

### 8. Licenças, Ativos e ROPA
Fatos corrigidos:
- Nova Licença: nome e datas marcados e validados antes de gravar, com mensagem legível por campo; erros do banco deixam de aparecer crus.
- "Em dia" e os cartões de prazo passam a considerar só licenças vigentes; canceladas ficam fora e são indicadas à parte. O detalhe de uma cancelada não recomenda renovação.
- Ficha do ativo: título da seção conforme o tipo (Software, Hardware, Recurso).
- Trilha: valores antigos e novos em lista "campo: valor" com rótulos, e nome do ativo no título.
- ROPA: cartão "Tratamentos ativos", levando à lista de tratamentos.

Sugestões (sem mudar regra nem banco):
- Licenças: cartão "Com data vencida", marca "Venceu há N dias" e filtro com o mesmo total do cartão; status cadastrado intacto.
- Trilha: mostrar as manutenções do ativo como eventos, lidas da lista de manutenções. Registrá-las na auditoria exigiria mudança no banco e fica fora deste plano.
- Ficha de Software: rever quais campos fazem sentido para esse tipo, depois de eu listar os que hoje aparecem.

### 9. Demais melhorias
- Avaliação de requisito: aviso não bloqueante quando faltar justificativa ou evidência.
- Auditoria concluída com itens pendentes mostra "Concluída · N itens pendentes".
- Latência: medir a navegação nos módulos principais e relatar; só otimizo o que a medição apontar.

## Dúvidas registradas
- "Riscos ativos" deve contar rascunhos? Mantenho e explicito; excluir seria mudança de regra.
- Solicitações: tratar "Concluída" como encerrada apoia-se nos campos de resposta, não em regra declarada. Converter esses registros é decisão da empresa.
- Origem do "em tratamento" em Incidentes (o formulário atual não o oferece): vou identificar e relatar.
- Auditorias concluídas com pendências: apenas sinalizo; bloquear seria mudança de regra.

## Testes de regressão
- Painel: sem sobreposição em 1280, 768 e 390 px; alvos de clique; sem título genérico ao fechar.
- Incidentes: filtros e cartões; lista x adicionar; cancelar preserva aba; contagem sobe após registrar tratamento; assistente não avança sem Título e marca pendências.
- Solicitações: contadores com os dois estados; filtro por estado gravado; "Atendida" não devolve "concluída"; prazo em encerradas.
- Gap Analysis: numeração igual; retorno à categoria.
- Rótulos: nenhuma célula exportada com underscore.
- Planos de Ação: cancelar sem editar não pede confirmação; editar pede.
- Riscos: não avança sem probabilidade e impacto; finalização lista pendências; rascunho gravável; cartão indica rascunhos.
- Licenças: Guardar vazio mostra pendências legíveis; cancelada fora de "Em dia" e sem alerta de renovação; cartão e filtro com o mesmo total.
- Ativos: título da seção por tipo; trilha sem JSON; manutenção aparece na trilha.

## Detalhes técnicos
- `RecordDetailDrawer`: linha `actionsBar`, retenção do último conteúdo enquanto `open=false`, `initialTab` opcional.
- `Incidentes.tsx`: guardar só o id do detalhe e derivar de `incidentes`; `lib/metrics/incidentes.ts` com estado `tratamento` próprio (`isIncidenteEmCurso` inalterado).
- `IncidenteDialog`: `canAdvance` do `WizardDialog` com `form.trigger`; `onInvalid` leva à primeira etapa com erro.
- `lib/metrics/solicitacoes.ts` (novo): `isSolicitacaoEncerrada`, sem remapear `status`; usado em `Privacidade.tsx`, `useMinhasPendencias`, `KpiDrillDownDrawer`, `generateTemplatePDF`.
- `CategorySidebar` ordenada por `ordem`; `GapAnalysisRequirementPage.voltar` preserva categoria e posição.
- `formatStatus` nas células de enum de `generateTemplatePDF.ts` e das exportações de `ControlesContent`.
- `PlanoAcaoDialog`: snapshot a partir dos valores do reset.
- `RiscoFormWizard`: validação de etapa por campos não vazios; helper puro para pendências de finalização.
- `LicencaDialog` com schema zod; `useLicencasStats` e alerta do detalhe ignoram `cancelada`; filtro com o mesmo predicado.
- `AtivoFicha` título por `tipo`; `TrilhaAuditoriaAtivos` formata diffs e une `ativos_manutencoes` (por `empresa_id` + ativo).
- Textos em pt e en via `t()`; consultas filtradas por `empresa_id`.
- Sem sessão autenticada de teste: responsividade coberta por teste de componente.
