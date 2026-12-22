# Plano: experiência visual do Akuris (revisto)

Preserva a identidade (navy, roxo só em ação, DM Sans, AkurisPulse) e as transições atuais. Não altera dados, permissões, integrações nem regras de negócio. Nada é publicado.

## Como ler

- **Observado**: visto por você na revisão.
- **Confirmado no código**: li nesta avaliação.
- **Hipótese**: causa provável; reproduzir antes de corrigir.
- **Não testado**: não vi a tela em funcionamento. Nesta sessão não consigo entrar na área autenticada; nenhuma animação, troca de tela ou integração foi vista a funcionar por mim.

## Avaliação visual e de movimento nos fluxos prioritários

Base comum (confirmado no código): o movimento usa uma escala única (140 ms em microinterações, 210 ms em superfícies, 420 ms em dados), a mesma curva em pop-ups, painéis, menus e abas, entrada animada a cada troca de página e de aba, e "reduzir movimento" desliga essas animações. Não proponho mudar essa linguagem.

| Fluxo | Estado | Avaliação |
|---|---|---|
| Privacidade > aba Jornada | Confirmado no código | Carrega com um bloco cinzento genérico, fora do padrão AkurisPulse usado no resto. |
| Privacidade > ROPA (lista → tratamentos → dossiê) | Confirmado no código | Os três níveis trocam sem animação de entrada própria; só a aba anima. Efeito visual não testado. |
| Privacidade > ROPA > Editar/Cancelar | Já corrigido, revalidar | "Novo Registo ROPA" não deve mais piscar. |
| Due Diligence > Templates | Confirmado no código | Carregamento com blocos pulsantes feitos à mão, diferentes dos outros módulos. Flash "Novo Template" já corrigido, revalidar. |
| Due Diligence > Fornecedores > Editar | Confirmado no código | O registo é limpo no instante do fecho: título pode trocar para "Novo Fornecedor" durante a saída. Não testado. |
| Due Diligence > Avaliações | Confirmado no código | Usa AkurisPulse; consistente. |
| Contratos > lista e detalhe | Confirmado no código | Carregamento de página padrão; consistente. |
| Ligação Contrato ↔ Fornecedor | Hipótese | Ao clicar na ligação, o painel de origem fecha, a página troca e o painel de destino abre quase ao mesmo tempo: três movimentos sobrepostos. Sua amostra não mostrou flash; a sobreposição não foi medida. |
| Ligação Fornecedor (Due Diligence) ↔ Contratos / Avaliações | Não testado | Mesmo painel partilhado, mesma hipótese. |
| Ligações de ROPA para outros módulos | Não testado | Não avaliadas. |
| Integrações (Microsoft, Google) nos módulos | Não testado | Fora desta avaliação; nada é presumido como validado. |

## Prioridade 1 — indicadores e posição

### 1. Indicadores do topo (todos os módulos; observado em Privacidade: 8 → 13)
- Confirmado no código: os indicadores vêm de uma única leitura, mas o número é animado por contagem desde o valor anterior (zero na primeira vez); num total de 13 a contagem passa por 8.
- Hipótese A: o "8" é quadro intermédio da contagem. Hipótese B: troca de empresa durante a carga.
- Reproduzir: gravar a carga e o "Atualizar" quadro a quadro, com e sem "reduzir movimento"; conferir se a empresa ativa muda.
- Proposta: o número mostrado é sempre o valor real, sem contagem intermédia, também nas atualizações. O movimento passa a ser não numérico: realce breve e discreto do indicador quando o valor muda (o sistema já tem esse efeito para dados atualizados), desligado em "reduzir movimento". Durante "Atualizar" na mesma empresa, mantém-se o valor anterior com sinal discreto de atualização. Ao trocar de empresa, mostra carregamento até chegar o novo valor; nunca o número da empresa anterior nem zero provisório.
- Validar: nenhum quadro com número diferente do final; troca de empresa nunca mostra valor antigo; Riscos, Contratos e Due Diligence sem regressão.

### 2. Privacidade > ROPA: filtro leva ao topo
- Confirmado no código: os filtros não mudam o endereço e nada manda a página ao topo.
- Hipótese A: a lista encolhe e o navegador recua. Hipótese B: um estado intermédio mais baixo substitui a lista.
- Reproduzir: rolar ao meio, aplicar e limpar Status e Base legal, medindo a posição antes e depois, em lista longa e curta.
- Proposta (só se confirmada): manter a altura da área de resultados durante a troca e a barra de filtros à vista; resultados entram com a transição de dados já existente. Sem forçar posição quando o resultado cabe numa tela.
- Validar: a barra de filtros fica no mesmo ponto; repetir em Documentos, Planos de Ação e Projetos.

## Prioridade 2 — trocas de tela, pop-ups e ligações

### 3. Conteúdo estável durante a saída
- Due Diligence > Fornecedores: limpar o registo só na abertura seguinte (mesma correção de Templates e ROPA).
- Revalidar ROPA e Templates; revalidar os 14 formulários listados antes e corrigir só os que ainda trocam de título.
- Validar: gravação do fecho; título e campos iguais até o painel sumir.

### 4. Ligações entre módulos (Contratos ↔ Fornecedor ↔ Due Diligence)
- Reproduzir primeiro a sobreposição dos três movimentos.
- Proposta proporcional, só se visível: encadear em vez de sobrepor (painel de origem sai, página entra, painel de destino abre), mantendo durações atuais; destino identificado no cabeçalho do painel.
- Validar: gravação nos dois sentidos; sem painel vazio, sem conteúdo do registo anterior.

### 5. Foco
- Confirmado no código: o invólucro partilhado dos pop-ups não define o foco ao abrir nem ao fechar.
- Proposta: ao abrir, foco no primeiro campo (ou no título em painéis de leitura). Ao fechar, foco de volta à origem (botão, linha ou item do menu "..."). Se a origem já não existir (registo apagado, filtro mudou, veio de outra página), foco na linha do registo quando visível; senão no título da lista. Esc fecha, respeitando o aviso de alterações não guardadas.
- Validar: percurso só com teclado em criar, editar, detalhe e apagar.

### 6. Carregamentos coerentes
- Privacidade > Jornada e Due Diligence > Templates passam ao padrão do sistema, sem mudar o que é carregado.
- ROPA: entrada suave entre lista, tratamentos e dossiê com a transição de superfície já existente, apenas se a troca seca for confirmada na tela.

## Prioridade 3 — consistência e leitura

### 7. Botões
- Confirmado no código: "contorno" e "secundário" são hoje idênticos; pop-ups já têm uma ação principal.
- Proposta: uma ação principal roxa por área; levantar cabeçalhos tela a tela antes de mexer. Ações frequentes permanecem visíveis; só ações raras vão para o menu "...". Nenhuma ação é removida.

### 8. Menus "..."
- Confirmado no código: 33 telas usam; quase todas têm nome acessível; em Projetos há dois menus e um nome. Qualidade dos nomes não conferida.
- Proposta: "Ações de {registo}" em PT e EN onde for genérico ou ausente.

### 9. Contraste
- Confirmado no código: a cor secundária base é adequada; há 17 usos com opacidade reduzida e textos muito pequenos nos indicadores.
- Proposta: retirar a opacidade em texto informativo, sem mudar a paleta. Medir 4,5:1 nos dois temas.

## Testes previstos

- Reprodução antes de cada correção com hipótese (itens 1, 2, 4, 6-ROPA); se não reproduzir, não corrijo e relato.
- Verificação visual com gravação: Privacidade/ROPA, Due Diligence (Fornecedores, Avaliações, Templates), Contratos e as ligações entre eles.
- Matriz: tema claro e escuro; ecrã largo e telemóvel; movimento normal e reduzido; rato e só teclado.
- Componentes partilhados (indicadores, tabela, barra de filtros, pop-ups, painel de detalhe): testes existentes desses componentes mais conferência em Riscos, Documentos, Planos de Ação e Projetos.
- Regras de exibição do indicador (sem contagem; valor anterior só na mesma empresa) cobertas por teste automático.

## Limites

- A área autenticada não está acessível a mim nesta sessão: a verificação será em páginas de verificação com os componentes reais e dados fictícios, salvo se houver acesso de teste. A conferência final nas telas reais fica com você.
- Integrações e envios reais não serão acionados nem dados alterados.
- 29 testes já falhavam antes em áreas não tocadas; não fazem parte deste plano.

## Ordem

1. Reproduzir itens 1, 2 e 4; revalidar ROPA, Templates e Fornecedores.
2. Itens 1 e 2.
3. Itens 3, 4, 5 e 6.
4. Itens 7, 8 e 9, por módulo: Privacidade, Due Diligence, Contratos.
5. Matriz de verificação e relato; publicação só a seu pedido.

## Detalhes técnicos

- Item 1: `AnimatedMetricValue` em `stat-strip.tsx` deixa de interpolar; realce via `akuris-data-refresh`; `Privacidade.tsx` usa `isFetching` para o sinal de atualização; chave da leitura já inclui `empresaId`, sem `placeholderData` entre empresas; remover reserva de zeros.
- Item 2: `RopaTab.tsx` (filtros em `useState`), `useRouteScroll` só reage a `location.key`; ajuste em `data-table.tsx`/`module-toolbar.tsx`.
- Item 3: `FornecedoresManager.handleOpenChange`.
- Item 4: `RecordDetailDrawer` (`Link` + `onOpenChange(false)`), `PageTransition`, leitores de `?focus=`.
- Item 5: `dialog-shell.tsx` e `RecordDetailDrawer` sem `onOpenAutoFocus`/`onCloseAutoFocus`.
- Item 6: `Skeleton` em `Privacidade.tsx`, `animate-pulse` em `TemplatesManager.tsx`.
- Itens 7 a 9: `button.tsx`, menus com `IconMore`, `text-muted-foreground/60–80`, `band-muted`.
- Lateral: classe inválida `bg-white/10/80` em `stat-strip.tsx:313`.
