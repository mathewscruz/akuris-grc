# Cartão "Índice operacional": preencher o espaço ao lado do indicador

## Situação atual (confirmada no código e na imagem enviada)

No cartão, o indicador circular fica encostado à esquerda. O único conteúdo previsto à direita é a variação "em relação ao mês anterior", que só aparece quando existe valor guardado do mês anterior (a partir de janeiro). Até lá, metade do cartão fica vazia.

Todas as opções abaixo usam apenas dados que o Dashboard já calcula hoje para o índice (nota de cada módulo, faixa do índice e pendências por módulo). Nenhuma cria números novos, altera a regra do índice ou mexe nos outros cartões. O gráfico mensal por baixo fica como está.

## Opção A — Composição do índice

Mostra de onde vem o número: os módulos que entram na média, cada um com a sua nota e uma barra fina. Clicar num módulo abre-o.

```text
┌──────────────────────────────────────────────────────┐
│ Índice operacional                                   │
│                                                      │
│    ╭───────╮      Riscos          ████████░░  78     │
│   ╱         ╲     Controles       ██████░░░░  61     │
│  │    64     │    Documentos      ███████░░░  70     │
│  │  de 100   │    Incidentes      █████░░░░░  52     │
│   ╲         ╱     Gap Analysis    ██████░░░░  59     │
│    ╰───────╯      + 3 módulos                        │
│                                                      │
│  ●────●────●────●────●────●   (gráfico mensal)       │
└──────────────────────────────────────────────────────┘
```

Ponto forte: explica o número. Atenção: é a opção mais densa; com 8 módulos, mostra os 5 que mais pesam e resume o resto.

## Opção B — Leitura rápida

Três linhas curtas: a faixa do índice, o módulo mais forte e o que mais puxa a nota para baixo. Em janeiro, a variação mensal entra como quarta linha.

```text
┌──────────────────────────────────────────────────────┐
│ Índice operacional                                   │
│                                                      │
│    ╭───────╮      ● Bom                              │
│   ╱         ╲     6 de 8 módulos com dados           │
│  │    64     │                                       │
│  │  de 100   │    Mais forte     Riscos        78    │
│   ╲         ╱     A melhorar     Incidentes    52    │
│    ╰───────╯                                         │
│                                                      │
│  ●────●────●────●────●────●   (gráfico mensal)       │
└──────────────────────────────────────────────────────┘
```

Ponto forte: leve e fácil de ler de relance. Atenção: informa menos do que a A.

## Opção C — O que fazer para subir

Em vez de descrever, orienta: as três pendências dos módulos com nota mais baixa, cada uma com o número real e ligação direta à tela.

```text
┌──────────────────────────────────────────────────────┐
│ Índice operacional                                   │
│                                                      │
│    ╭───────╮      Para subir o índice                │
│   ╱         ╲     → 2 incidentes em aberto           │
│  │    64     │    → 14 controles por reavaliar       │
│  │  de 100   │    → 3 documentos vencidos            │
│   ╲         ╱                                        │
│    ╰───────╯                                         │
│                                                      │
│  ●────●────●────●────●────●   (gráfico mensal)       │
└──────────────────────────────────────────────────────┘
```

Ponto forte: transforma o cartão em ponto de partida para agir. Atenção: quando não há pendências, mostra "Nada pendente nos módulos avaliados".

## Opção D — Só reequilibrar

Sem conteúdo novo: o indicador passa para o centro do cartão, com a faixa por baixo; a variação mensal aparece ao lado quando existir.

```text
┌──────────────────────────────────────────────────────┐
│ Índice operacional                                   │
│                                                      │
│                    ╭───────╮                         │
│                   ╱         ╲                        │
│                  │    64     │                       │
│                  │  de 100   │                       │
│                   ╲         ╱                        │
│                    ╰───────╯                         │
│                      ● Bom                           │
│  ●────●────●────●────●────●   (gráfico mensal)       │
└──────────────────────────────────────────────────────┘
```

Ponto forte: o mais simples e limpo. Atenção: resolve o desequilíbrio, mas não acrescenta informação.

## Recomendação

Opção A, por explicar o número com dados que já estão no ecrã noutros pontos e manter o cartão coerente com o resto do Dashboard. Em telemóvel, o bloco passa para baixo do indicador em qualquer das opções.

## Execução (após a escolha)

1. Aplicar a opção escolhida apenas no cartão "Índice operacional".
2. Conferir na prévia em desktop e telemóvel, incluindo índice sem dados e poucos módulos com dados.
3. Não publicar sem novo pedido.

## Detalhes técnicos

- Alteração confinada a `IndiceTile` em `src/components/dashboard/bento/tiles.tsx`, com textos PT/EN em `src/i18n/modules/dashboard-bento.ts`.
- Dados: `useRadarChartData` (nota, `hasData`, `acao`, `link` por módulo) e `useGrcMaturityScore` (faixa e contagem de módulos), já carregados pelo cartão; sem novas consultas nem alterações no banco.
- Barras e cores seguem os tokens existentes (roxo só para ação; faixa com `StatusBadge`).
