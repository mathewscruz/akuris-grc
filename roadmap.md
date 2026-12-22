# Roadmap

## Integrações
- [x] Corrigir o cartão Microsoft para distinguir autorização pendente, conexão ativa e pausa
- [x] Testar todos os estados do cartão e a continuação da autorização na mesma conexão

## Canal de denúncias LEIRIDIESEL
- [x] Configurar Portugal, via externa, proteção contra retaliação e nome curto
- [x] Validar checklist e páginas públicas após a configuração
- [x] Executar teste controlado de envio, protocolo, avisos no sino, resposta e acompanhamento
- [x] Validação direta: só os dois gestores do comitê passam na regra de leitura do relato; ninguém de outra empresa; visitante anónimo sem acesso
- [x] Validação direta: nova mensagem anónima pela consulta pública gravada e avisada no sino dos dois gestores
- [x] Validação direta: e-mails "Nova denúncia" entregues aos dois gestores (estado "delivered" no serviço de envio; domínio remetente verificado)
- [x] Validação direta: documento fictício enviado e guardado em área privada; código incorreto recusado
- [ ] Abrir o painel do comitê com sessão iniciada e responder por lá — o agente não consegue iniciar sessão neste projeto (contas geridas no Supabase do cliente); os gestores ainda nunca entraram
- [ ] Aplicar logótipo oficial quando o ficheiro for fornecido

## Canal de denúncias — papéis e etapas
- [x] Regras no servidor por papel (gestor, investigador, consultoria gestora/leitora) e por etapa, testadas com 42 verificações
- [x] Ficha, lista, comité e consultoria ajustados aos papéis
- [x] Nova versão publicada em akuris.pt
- [x] Identidade do denunciante deixou de poder ser lida diretamente no servidor (só gestores, pela consulta própria)
- [x] Abas abertas antes de uma publicação atualizam-se sozinhas; lista de denúncias pede para atualizar quando o servidor recusa a leitura
- [x] Ana Rossini gestora no comité da LEIRIDIESEL; quem muda de empresa sai do comité anterior; aviso de relato novo só para quem está ativo na empresa
- [ ] Empresa "Akuris": 3 relatos sem gestor ativo — aguarda indicação de quem deve ser
- [ ] Ver o painel com sessão de gestor e de investigador — o agente não consegue iniciar sessão neste projeto

## Due Diligence
- [x] Novo relatório PDF da avaliação do fornecedor
- [x] Relatório executivo do fornecedor (capa, índice, recomendação, radar e matriz)
- [x] Tela: comprovativos, lacunas, lacunas críticas e alerta de coerência; correção da nota por pergunta
- [x] Revisão geral: notas 0–10 corrigidas e recalculadas, "Não se aplica" fora da conta, "Sem nota", IA em segundo plano lendo comprovativos, salvamento por pergunta
- [x] Perguntas: título obrigatório inclusive contra espaços, com erro no campo e foco na criação e edição
- [x] Templates: nome obrigatório com erro persistente e foco; edição não vira "Novo Template" ao fechar
- [x] Compilação sem erros; sem testes/navegador e sem gravações, conforme solicitado
- [x] Fornecedores: nome vazio ou só espaços tem erro persistente no campo e foco, inclusive na edição
- [x] Avaliações: filtro vindo do fornecedor fica explícito e removível; cancelar não apaga a pesquisa
- [x] Compilação final sem erros; sem testes/navegador e sem gravações, conforme solicitado
- [ ] Decisão formal (aprovar/ressalvas/reprovar) gravada — precisa de novos campos na base
- [ ] Pedir evidências só das perguntas fracas, com aviso no sino
- [ ] Comparação com a avaliação anterior
- [ ] Painel: avaliações vencidas/a vencer e críticos sem avaliação válida

## Teste amostral — rodada 2
- [x] Histórico do plano de ação diz o que existe (datas do plano) em vez de "Sem histórico registrado"
- [x] Plano de ação, Controle e Teste de controle não mostram o formulário em branco ao fechar
- [x] Teste de controle novo exige escolha do resultado
- [x] Nota no residual quando é igual ao inerente
- [x] Responsável e prazo do tratamento marcados como obrigatórios; mensagens em pt/en
- [ ] Gravar alterações de planos de ação e de manutenções no histórico — precisa de mudança no banco, aguarda autorização
- [ ] Distinguir residual avaliado de residual herdado — precisa de campo novo no banco, aguarda autorização
- [ ] Conferir 14 outros formulários que podem mostrar o mesmo "branco ao fechar" — aguarda decisão de incluir na próxima rodada
- [ ] Decisões pendentes: equivalência dos estados de Solicitações, rascunhos em "Riscos ativos", escopo do cartão ROPA

## Cobertura de testes de controles
- [x] Cartão explica o que conta e separa "Último teste não aplicável" de "Sem teste"
- [ ] Decisões de regra pendentes: rascunhos contam? inativos no total? último "Não aplicável" tira o controle dos testados?

## Auditorias — validação e troca de controle
- [x] Nome, tipo e período revalidam ao serem corrigidos, sem novo clique em Criar
- [x] Troca de controle atualiza os campos automáticos e pede decisão antes de substituir textos editados
- [x] Verificação isolada no navegador dos cinco fluxos; sem gravações no banco e sem novos testes de regressão, conforme solicitado

## Continuidade — validação e metas de recuperação
- [x] Nome do plano e título da tarefa têm erro persistente, foco e limpeza ao corrigir
- [x] RTO/RPO identificados como metas do plano ou do processo na BIA, detalhe, lista e exportações
- [x] Verificação isolada no navegador sem gravações; nenhum novo teste de regressão, conforme solicitado
- [x] Data do teste tem erro persistente, foco e limpeza ao escolher uma data
- [x] Indicadores esclarecem que contam registros, sem exigir resultado ou exercício real; regra e registro fictício preservados

- [x] Contratos: pendências do assistente junto aos campos e listadas em conjunto; ligação fornecedor → contrato abre o detalhe uma só vez por navegação (causa do flash vazio não reproduzida — conferir no aplicativo).

## Privacidade — revalidação do registo de dados pessoais
- [x] Campos obrigatórios revalidam avisos já visíveis ao serem corrigidos, em criação e edição, sem mudar as regras
- [x] Mensagens associadas aos campos e seletores; preservada a dependência entre Categoria legal e Base legal
- [x] Compilação sem erros; sem testes, navegador, alterações de registos ou publicação, conforme solicitado

## Privacidade — ROPA: contagem, base legal legada e edição
- [x] Bases legais gravadas como rótulo são reconhecidas na lista, dossiê e filtro; sem reescrever o banco
- [x] Edição mostra base legal e titulares gravados (valor fora da lista aparece como "valor atual"); nada muda sem guardar
- [x] Cartão explica que conta só tratamentos ativos; sem flash de "Novo" ao cancelar
- [x] Sem testes nem navegador, conforme solicitado

## Privacidade — Solicitações de titular
- [x] Criação e edição internas mostram tipo e contato pendente juntos, junto aos campos e com foco; nome ou e-mail continua suficiente
- [x] Rótulos internos e orientação deixam explícito que nome e e-mail são alternativas; espaços vazios não contam
- [x] Envio e consulta no portal público têm erros junto aos campos e foco, sem mudar suas regras; função pública e RPCs conferidos sem alteração
- [x] Compilação sem erros; sem testes, navegador, alterações de registros ou publicação, conforme solicitado

## Padronização visual do sistema (plano aprovado em 22/12)
- [x] Números sem contagem intermédia (indicadores do topo, índice e blocos do Dashboard); realce discreto só quando o valor muda
- [x] Privacidade: carregamento até chegar o valor da empresa; valor anterior só durante atualização na mesma empresa
- [x] Pop-ups, painéis e confirmações devolvem o foco à origem, ao botão do menu, à linha ou ao título da página
- [x] Painel de detalhe (leitura) abre com foco no título
- [x] Tabelas largas: borda esmaecida, foco e rolagem por teclado; prévia de Relatórios com barra sempre alcançável
- [x] Due Diligence > Fornecedores: título e campos estáveis ao fechar; Templates e Jornada de Privacidade com o carregamento padrão
- [ ] Reproduzir na tela autenticada: filtro do ROPA que leva ao topo; cartões provisórios em Integrações (carga fria); sobreposição nas ligações entre módulos — o agente não consegue iniciar sessão neste projeto
- [ ] Aplicar "carregamento até chegar o valor" e o sinal de atualização às outras 15 telas com indicadores
- [ ] Onda (a) restante: níveis do ROPA, pop-ups próprios de Contratos
- [ ] Ondas (b) a (e): avaliar tela a tela e alinhar divergências (carregamentos antigos, durações fora da escala, pop-ups próprios)
- [ ] Botões, menus "..." com nome do registo e contraste, tela a tela
- [ ] Contagem animada na página pública inicial: decidir se também sai

## Piloto — área de trabalho de Incidentes (prévia e site publicado, só neste módulo)
- [x] Abrir incidente mostra lista compacta dos resultados filtrados + ficha; recolher lista; voltar à tabela com filtros, ordem, página e posição
- [x] Verificado no navegador com dados fictícios (computador e 390px) e testes dos estados vazio/carregamento/fora do filtro
- [ ] Aguardando avaliação do utilizador antes de aplicar a outros módulos; ligado também no site publicado para teste em produção (por publicar)
- [ ] Tema escuro e sessão real da empresa ainda não verificados no piloto

- [x] Dashboard: gráfico do Índice operacional com histórico mensal desde o início do uso da plataforma (valor repetido quando não mudou)
- [x] Dashboard: histórico do índice limitado aos últimos 6 meses
- [x] Dashboard: bloco "Para subir o índice" no cartão Índice operacional (opção C)
