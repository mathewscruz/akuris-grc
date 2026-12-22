# Plano: padronização da experiência visual do Akuris (sistema inteiro)

Preserva a identidade (navy, roxo só em ação, DM Sans, AkurisPulse) e o movimento refinado atual. Não altera dados, permissões, integrações nem regras de negócio. Nada é publicado.

## Como ler

- **Observado**: visto por você. **Confirmado no código**: li nesta avaliação. **Hipótese**: reproduzir antes de corrigir. **Por avaliar**: ainda não vi a tela em funcionamento.
- Limite: não consigo entrar na área autenticada nesta sessão. Tudo abaixo vem da leitura do código das 51 telas; nenhuma animação, troca de tela ou integração foi vista a funcionar por mim.

## Padrão único proposto (vale para todos os módulos)

1. **Números**: sempre o valor real, sem contagem intermédia, inclusive ao atualizar. Mudança de valor sinalizada por realce breve não numérico. Valor anterior mantido só durante atualização na mesma empresa; ao trocar de empresa, carregamento até chegar o novo valor. O movimento decorativo de gráficos e barras mantém-se.
2. **Carregamento**: um só estilo (AkurisPulse e os esqueletos de página/módulo do sistema); sem blocos pulsantes feitos à mão.
3. **Movimento**: só a escala existente (140 ms micro, 210 ms superfícies, 420 ms dados) e a mesma curva; "reduzir movimento" desliga tudo o que não é essencial.
4. **Troca de tela**: entrada de página e de aba como hoje; entre níveis da mesma tela, a transição de superfície; movimentos encadeados, nunca sobrepostos.
5. **Pop-ups e painéis**: conteúdo e título estáveis até sumirem; foco no primeiro campo ao abrir; ao fechar, foco na origem, ou na linha do registo, ou no título da lista se a origem não existir.
6. **Listas e tabelas**: filtrar, ordenar e paginar sem perder a posição; barra de filtros à vista. Tabela mais larga que a área: indicação visível de que há mais conteúdo ao lado, barra de rolagem alcançável sem ir ao fim, e rolagem por teclado.
10. **Estados provisórios**: nenhum cartão, ordem ou estado de conexão aparece antes de todas as leituras que o definem terminarem; até lá, carregamento.
7. **Ações**: uma ação principal roxa por área; frequentes sempre visíveis; raras no menu "...", com nome "Ações de {registo}"; nenhuma ação removida.
8. **Leitura**: texto informativo sem opacidade reduzida; contraste mínimo 4,5:1 nos dois temas.
9. **Efeitos ao passar o rato**: um conjunto único (realce de superfície e borda); ampliações soltas alinhadas a ele.

## Componentes partilhados (onde uma correção vale para todos)

| Componente | Usado em | Confirmado no código | Mudança |
|---|---|---|---|
| Indicadores do topo | 16 telas | Contagem numérica desde o valor anterior | Regra 1 |
| Outras contagens animadas | 10 pontos (Dashboard, Gap Analysis, Projetos, Due Diligence, Privacidade, gráficos) | Mesma contagem | Regra 1, um a um |
| Tabela e barra de filtros | 13 telas + listas internas | Nada manda ao topo (perda de posição é hipótese); a área de rolagem horizontal não recebe foco nem tem indicação | Regra 6 |
| Pop-up de formulário | 110 formulários | Sem regra de foco; título depende de cada tela | Regra 5 |
| Painel de detalhe | 6 telas | Fecha e navega ao mesmo tempo nas ligações | Regras 4 e 5 |
| Troca de página e abas | todas | Já uniforme e respeita reduzir movimento | Manter |
| Botões | todas | "Contorno" e "secundário" idênticos | Regra 7 |
| Selo de importação de integração | Ativos, Revisão de Acessos, Gap Analysis | Progresso medido | Só visual; por avaliar |

Fora da escala de movimento (confirmado): 68 durações fixas e cerca de 10 efeitos de ampliação escritos à mão; 14 pop-ups e 6 painéis fora dos componentes partilhados.

## Cobertura por módulo

| Módulo | Já no padrão | Divergência confirmada no código | Por avaliar na tela |
|---|---|---|---|
| Dashboard | Troca de página | Observado por você e confirmado: índice, planos e incidentes contam desde zero (até 0,9 s, fora da escala); dois carregamentos fora do padrão | Legibilidade das legendas (texto pequeno e secundário), percurso por teclado nos blocos e gráficos |
| Riscos e Aceite | Tabela, indicadores (Aceite) | Sem painel de detalhe partilhado; 5 pop-ups próprios | Matriz, abas, ligações a controlos |
| Governança, Controles, Auditorias, Sistemas | Indicadores, tabela, painel (Sistemas) | Um carregamento fora do padrão | Trocas entre abas e ligações |
| Gap Analysis | Página de requisito única | Lista e contagens próprias; 2 pop-ups próprios | Página de requisito, análise com IA, selo de integração |
| Documentos | Indicadores, barra de filtros | Lista própria; 4 pop-ups próprios | Gerador de documentos, aprovações |
| Planos de Ação | Indicadores, tabela, barra | Carregamento antigo na página | Kanban, painel |
| Projetos | Indicadores | Vistas próprias; contagem em Métricas; 1 pop-up próprio | Lista, Kanban, Gantt, Calendário, Sprints |
| Incidentes | Indicadores, tabela, painel | Nenhuma encontrada | Fluxo de tratamento |
| Ativos, Licenças, Chaves | Indicadores, tabela, painel (2 de 3) | Ativos sem painel; 3 pop-ups próprios | Ficha, selo de integração |
| Contratos | Indicadores, tabela, painel | 2 pop-ups próprios | Ligação fornecedor (sem flash na sua amostra) |
| Due Diligence | Tabela, painel | Fornecedores troca título ao fechar; Templates com carregamento próprio; contagem no relatório | Avaliações, relatório, ligações |
| Privacidade | Indicadores, tabela, painel | Jornada com carregamento antigo; níveis do ROPA sem transição; contagem na Jornada | 8 → 13 e filtro (hipóteses); ROPA já corrigido a revalidar |
| Canal de Denúncias | Indicadores | 1 pop-up próprio | Painel do caso, mensagens |
| Continuidade | Indicadores, tabela | Sem painel de detalhe | Planos, testes |
| Revisão de Acessos | Indicadores, tabela | Sem painel de detalhe | Campanhas, selo de integração |
| Contas Privilegiadas | Indicadores, tabela, painel | Nenhuma encontrada | Aprovações |
| Relatórios | Indicadores | Observado e confirmado: na prévia, a tabela rola dentro de duas áreas sobrepostas, a barra fica no fim e não há foco por teclado; carregamento antigo | Largura em ecrãs estreitos; legibilidade dos cartões e ações; agendamento |
| Configurações e Admin | Tabelas, indicadores internos | Integrações: a grelha junta duas leituras independentes e ordena conectados primeiro, logo pode reordenar quando a segunda chega; 4 pop-ups próprios | Observado uma vez, não repetido: cartões e estados provisórios. Hipótese: carga fria sem dados em memória. Estados exatos vistos: por reproduzir |
| Sino, busca global, menu lateral | Troca de página | Não lidos nesta avaliação | Tudo |
| Telas públicas (entrada, portais, respostas externas) | — | Resposta de avaliação com carregamento antigo | Tudo |

## Execução por etapas

0. **Reproduzir e revalidar**: 8 → 13 (contagem ou troca de empresa), filtro do ROPA (lista encolhe ou estado intermédio), sobreposição nas ligações; revalidar ROPA e Templates; conferir Fornecedores; Dashboard em duas entradas; Integrações em carga fria, confirmando que a empresa ativa não muda, só a observar (sem ligar, desligar nem alterar permissões); prévia de Relatórios em ecrã largo e estreito. O que não reproduzir não é corrigido e é relatado.
1. **Componentes partilhados**: regras 1, 5, 6 e 10 nos indicadores, contagens do Dashboard, pop-up, painel, tabela e grelha de integrações.
2. **Alinhamento por módulo**, em ondas: (a) Privacidade, Due Diligence, Contratos; (b) Riscos, Governança, Gap Analysis, Documentos; (c) Planos de Ação, Projetos, Incidentes, Ativos; (d) Continuidade, Revisão de Acessos, Contas Privilegiadas, Denúncias, Relatórios; (e) Dashboard, Configurações, sino, busca e telas públicas. Em cada onda: avaliar a tela, corrigir só divergências do padrão, registar o que ficou.
3. **Leitura e ações**: botões, menus "..." e contraste, tela a tela.

## Validação e regressões

- Por onda, gravação das trocas de tela, abertura e fecho de pop-ups, filtros e ligações entre módulos.
- Matriz: tema claro e escuro; ecrã largo e telemóvel; movimento normal e reduzido; rato e só teclado.
- Regras do padrão com teste automático nos componentes partilhados: número sem contagem, valor anterior só na mesma empresa, foco de retorno com alternativa.
- Regressão: testes existentes dos componentes partilhados antes e depois de cada onda, mais conferência de uma tela de cada módulo que os usa.
- Integrações: só o aspecto dos cartões e selos; nenhuma ligação, importação ou envio é acionado, e nada é dado como validado.
- Verificação com os componentes reais e dados fictícios; a conferência nas telas reais fica com você, salvo acesso de teste.
- 29 testes já falhavam antes em áreas não tocadas; ficam fora, mas serão comparados para não aumentar.

## Fora deste plano

- Migrar os 14 pop-ups e 6 painéis próprios para os partilhados (só alinho o comportamento) e criar painel de detalhe onde não existe.

## Detalhes técnicos

- Regra 1: `AnimatedMetricValue` (`stat-strip.tsx`) e usos em `executive-summary`, `AkurisCharts`, `KpiTiny`, `MetricasPanel`, `bento/*`, `RelatorioDoFornecedor`, `CentroPrivacidadeTab`, `AlertsDetailDialog`; realce via `akuris-data-refresh`; sinal de atualização com `isFetching`; chaves de leitura já incluem `empresaId` e não há `placeholderData`.
- Regra 2: `Skeleton`/`animate-pulse` em `Privacidade`, `PlanosAcao`, `Relatorios`, `Assessment`, `TemplatesManager`, dashboard, governança, projetos, configurações.
- Regra 3: classes `duration-200/300/500/700/1000` e `hover:scale-*` para as variáveis `--motion-*`.
- Regras 4 e 5: `dialog-shell.tsx`, `RecordDetailDrawer` (`Link` + fecho), `PageTransition`, `FornecedoresManager.handleOpenChange`.
- Regra 6: `data-table.tsx`, `module-toolbar.tsx`, `useRouteScroll`; `table.tsx` (invólucro `overflow-auto` sem `tabIndex`/rótulo) e `RelatorioPreviewDialog` (invólucro duplicado).
- Regra 10: `IntegrationHub` (leitura própria + `extraCards`) e `IntegrationCollections` (`query.isPending`, `ordered`); aguardar as duas antes de desenhar a grelha, sem tocar em `stateOf` nem nas conexões.
- Dashboard: `CountUp` em `bento/BentoTile.tsx` (900 ms desde zero).
- Regras 7 e 8: `button.tsx`, menus com `IconMore`, `text-muted-foreground/60–80`.
- Lateral: classe inválida `bg-white/10/80` em `stat-strip.tsx:313`.
