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
- [ ] Decisão formal (aprovar/ressalvas/reprovar) gravada — precisa de novos campos na base
- [ ] Pedir evidências só das perguntas fracas, com aviso no sino
- [ ] Comparação com a avaliação anterior
- [ ] Painel: avaliações vencidas/a vencer e críticos sem avaliação válida
