# Cartão "Índice operacional": bloco "Para subir o índice"

## Objetivo

Preencher o espaço vazio ao lado do indicador circular com a opção C escolhida: até três pendências reais dos módulos com nota mais baixa, cada uma com o número e ligação direta à tela.

```text
┌──────────────────────────────────────────────────────┐
│ Índice operacional                                   │
│                                                      │
│    ╭───────╮      PARA SUBIR O ÍNDICE                │
│   ╱         ╲     ● 2   incidentes em aberto  Abrir →│
│  │    64     │    ● 14  controles por reavaliar  →   │
│  │  de 100   │    ● 3   documentos vencidos      →   │
│   ╲         ╱                                        │
│    ╰───────╯                                         │
│  ●────●────●────●────●────●   (gráfico mensal)       │
└──────────────────────────────────────────────────────┘
```

## Situação atual (confirmada)

- À direita do indicador só existe a variação "em relação ao mês anterior", que fica oculta até haver valor guardado do mês anterior; por isso o espaço aparece vazio.
- O Dashboard já calcula, para cada módulo do índice, a nota, a pendência principal (com o número) e a tela de destino. O bloco novo usa só isso.

## O que muda

1. Ao lado do indicador, um bloco "Para subir o índice" com até três linhas: número, descrição da pendência e "Abrir", que leva à tela do módulo.
2. Ordem: módulos com dados, da nota mais baixa para a mais alta, mostrando apenas os que têm pendência.
3. Sem pendências: uma linha única "Nada pendente nos módulos avaliados".
4. A variação mensal, quando existir (a partir de janeiro), passa para uma linha discreta por baixo do indicador, para não disputar o espaço.
5. Em telemóvel, o bloco fica por baixo do indicador.
6. Linhas acessíveis por teclado, com nome completo para leitores de ecrã.

## O que não muda

- Indicador circular, gráfico mensal, regra do índice, os outros cartões, dados, permissões e integrações.
- Nenhuma consulta nova e nenhuma alteração no banco.

## Verificação

- Prévia em desktop e telemóvel: com três ou mais pendências, com uma só, sem pendências e sem dados no índice.
- Clique e teclado em cada linha a abrir a tela certa.
- Teste automático da regra de ordenação e do limite de três.
- Não publicar sem novo pedido.

## Detalhes técnicos

- Alteração em `IndiceTile` (`src/components/dashboard/bento/tiles.tsx`); função pura `pendenciasParaSubir(pontos, 3)` em `bento-utils.ts` com teste em `bento-utils.test.ts`.
- Fonte: `useRadarChartData` (`score`, `hasData`, `acao`, `link`); textos das pendências reutilizam `dashWidgets.radar.acoes.*`; novas chaves PT/EN só para o título do bloco, "Abrir" e o estado sem pendências, em `dashboard-bento.ts`.
- A ação "iniciar Due Diligence" (n = 0) fica fora da lista, por não ser pendência contável.
- Estilo com tokens existentes: ponto de aviso, texto neutro, roxo apenas em "Abrir".
