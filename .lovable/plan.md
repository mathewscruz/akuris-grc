# Plano: experiência visual do Akuris (avaliação priorizada)

Mantém a identidade atual (navy, roxo só em ação, DM Sans, AkurisPulse). Nada é implementado nem publicado até aprovação. Não altera dados, permissões nem regras de negócio.

## Como ler

- **Observado**: relatado por você na revisão.
- **Confirmado no código**: li o código nesta avaliação e a causa está lá.
- **Hipótese**: causa provável, ainda não reproduzida; o primeiro passo é reproduzir.
- **Já corrigido**: existe correção guardada; só falta revalidar na tela.

## Revalidação do que já foi tratado

| Módulo / tela | Situação | Estado |
|---|---|---|
| Due Diligence > Gerir Perguntas / Templates | "Novo Template" piscava ao fechar a edição | Já corrigido (o diálogo mantém o registo e o modo ao fechar). Revalidar na tela. |
| Privacidade > ROPA > Editar | "Novo Registo ROPA" piscava ao cancelar | Já corrigido (o registo selecionado não é limpo no fecho). Revalidar na tela. |
| Contratos > Fornecedor → Contrato | Painéis vazios na transição | Já corrigido em parte (abre uma vez por navegação, abre o detalhe). Sua amostra não mostrou flash; causa original nunca reproduzida. Sem ação nova. |
| Due Diligence > Fornecedores > Editar | Ao fechar, o registo em edição é limpo no mesmo instante | Confirmado no código: o título pode trocar para "Novo Fornecedor" durante a animação de fecho. Mesmo padrão dos casos acima, ainda não corrigido aqui. |

## Prioridade 1 — números e posição confiáveis

### 1. Privacidade > indicadores do topo: total aparece 8 e depois 13
- **Observado**: ao atualizar, "Total de dados" mostrou 8 e depois 13.
- **Confirmado no código**: os cinco indicadores vêm de uma única leitura; não existe resultado parcial a caminho. Mas o número do indicador é animado, contando do valor anterior (zero na primeira vez) até o valor final em cerca de meio segundo. Num total de 13, a contagem passa por 8.
- **Hipótese**: o "8" é um quadro intermédio dessa contagem, não um dado parcial. Hipótese alternativa a descartar: troca de empresa ativa durante a carga (há uma empresa com 8 registos nomeados e outra com 13).
- **Proposta**: enquanto a leitura não termina, mostrar só o estado de carregamento do indicador; ao chegar o valor, exibi-lo diretamente, sem contagem. Manter a contagem animada apenas em mudanças posteriores provocadas pelo próprio utilizador, ou removê-la de vez nos indicadores de contagem (decisão sua, abaixo). Durante "Atualizar", manter o valor anterior com indicação discreta de atualização, sem voltar a zero.
- **Alcance**: componente partilhado dos indicadores, logo vale para todos os módulos.
- **Validar**: recarregar Privacidade e clicar em Atualizar com gravação de tela; nenhum número diferente do final deve aparecer. Repetir em Riscos e Contratos.

### 2. Privacidade > ROPA: filtro leva a página ao topo
- **Observado**: ao aplicar filtro, a página voltou ao topo.
- **Confirmado no código**: os filtros do ROPA são locais e não mudam o endereço; a regra que reposiciona a página só atua em troca de endereço. Nada chama "ir ao topo" ao filtrar.
- **Hipótese**: ao filtrar, a lista encolhe; a página fica mais curta que a posição atual e o navegador recua sozinho. Segunda hipótese: a lista é substituída momentaneamente por um estado vazio/carregamento mais baixo.
- **Proposta**: reproduzir primeiro. Se confirmada a primeira, reservar a altura da área de resultados durante a troca e manter a barra de filtros visível no topo da área (fixa ao rolar), para que o filtro aplicado continue à vista. Não forçar posição quando o resultado realmente cabe numa tela.
- **Alcance**: tabela e barra de filtros partilhadas (Privacidade, Documentos, Planos de Ação, Projetos).
- **Validar**: rolar até o meio da lista, aplicar e limpar Status e Base legal; a barra de filtros deve permanecer no mesmo ponto da tela.

## Prioridade 2 — telas e pop-ups

### 3. Título e conteúdo estáveis ao fechar
- **Confirmado no código**: Due Diligence > Fornecedores limpa o registo no fecho. Em revisão anterior ficaram listados 14 formulários com padrão semelhante, não revalidados agora.
- **Proposta**: aplicar a mesma correção já usada em Templates e ROPA (limpar só na próxima abertura). Revalidar os 14 antes de mexer; corrigir apenas os que ainda trocam de título.
- **Validar**: abrir Editar e cancelar em cada tela; o título não muda até o painel sumir.

### 4. Foco ao abrir e ao fechar
- **Confirmado no código**: o invólucro partilhado dos pop-ups não define para onde o foco vai ao abrir nem ao fechar; fica o comportamento padrão.
- **Hipótese**: em painéis abertos por menu "..." ou por ligação entre módulos, o foco pode não voltar ao elemento de origem.
- **Proposta**: regra única no invólucro: ao abrir, foco no primeiro campo editável (ou no título, em painéis só de leitura); ao fechar, foco de volta ao botão ou linha de origem; Esc fecha, respeitando o aviso de alterações não guardadas que já existe.
- **Validar**: só com teclado, abrir e fechar criação, edição e detalhe em Privacidade, Due Diligence e Contratos.

### 5. Transições
- **Confirmado no código**: pop-ups, painéis laterais e menus já partilham as mesmas animações e respeitam "reduzir movimento".
- **Proposta**: sem mudança de estilo. Apenas garantir que o conteúdo não muda durante a animação de saída (item 3).

## Prioridade 3 — consistência e leitura

### 6. Hierarquia de botões
- **Confirmado no código**: os estilos "contorno" e "secundário" são hoje idênticos; a ação principal dos pop-ups já é única e roxa.
- **Hipótese**: em cabeçalhos de página com várias ações, há mais de um botão com o mesmo peso.
- **Proposta**: uma ação principal por tela (roxa); as demais em contorno; ações raras no menu "..."; destrutivas só em vermelho dentro de confirmação. Levantar por tela antes de alterar e mexer apenas nos cabeçalhos fora da regra.
- **Validar**: percorrer cabeçalhos de Privacidade, Due Diligence, Contratos, Riscos e Documentos; no máximo um botão roxo por área.

### 7. Menus "..."
- **Confirmado no código**: 33 telas usam o menu; quase todas já têm nome acessível. Em Projetos há dois menus e só um nome. A qualidade do nome (genérico "Ações" ou com o registo, por exemplo "Ações de ROPA-003") não foi conferida uma a uma.
- **Proposta**: nome padrão "Ações de {registo}" em PT e EN, aplicado onde for genérico ou ausente; dica ao passar o rato igual ao nome.
- **Validar**: leitor de ecrã ou inspeção de acessibilidade numa linha de cada módulo.

### 8. Contraste dos textos secundários
- **Confirmado no código**: a cor secundária base é adequada no tema claro e escuro. Existem 17 usos com opacidade reduzida (60–80%) e alguns textos muito pequenos nos indicadores, que ficam abaixo do recomendado.
- **Proposta**: remover a opacidade reduzida em texto informativo (manter só em decoração e marcas d'água); não alterar a paleta.
- **Validar**: medir contraste (mínimo 4,5:1) nos dois temas em legendas de indicadores, dicas de campo e rodapés de tabela.

## Ordem de execução

1. Reproduzir itens 1 e 2 na tela e confirmar a hipótese.
2. Corrigir itens 1 e 2 nos componentes partilhados.
3. Itens 3 e 4 (fecho e foco).
4. Itens 6, 7 e 8, por módulo: Privacidade, Due Diligence, Contratos, depois os restantes.
5. Verificação visual nos dois temas e em telemóvel; publicação só a seu pedido.

## Decisão em aberto

- Indicadores do topo: retirar a contagem animada por completo, ou mantê-la apenas quando o valor muda depois de carregado. O plano assume a segunda opção.

## Detalhes técnicos

- Item 1: `AnimatedMetricValue` em `src/components/ui/stat-strip.tsx` parte de `previous = 0`; `Privacidade.tsx` passa `loading={isLoading}` e usa zeros como reserva. Proposta: primeiro valor sem animação (inicializar `previous` com o alvo) e sinal de atualização com `isFetching`.
- Item 2: `RopaTab.tsx` usa `useState` para filtros; `useRouteScroll` (em `Layout`) só reage a `location.key`. Correção provável em `data-table.tsx`/`module-toolbar.tsx` (altura mínima durante a troca, barra `sticky`).
- Item 3: `FornecedoresManager.handleOpenChange` chama `setEditingFornecedor(null)` e `resetForm()` no fecho; mover para a abertura.
- Item 4: `dialog-shell.tsx` sem `onOpenAutoFocus`/`onCloseAutoFocus`.
- Item 6: variantes `outline` e `secondary` iguais em `button.tsx`.
- Item 8: `text-muted-foreground/60|70|75|80` e classes `band-muted`/`text-micro`.
- Achado lateral: `stat-strip.tsx:313` tem a classe inválida `bg-white/10/80` (sem efeito visual; já acusada por um teste existente). Corrigir junto com o item 1.
- Sem migração, sem alteração de banco. Textos novos em PT e EN.
