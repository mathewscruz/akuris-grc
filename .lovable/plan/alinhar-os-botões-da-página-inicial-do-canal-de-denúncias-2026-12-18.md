# Alinhar os botões da página inicial do canal de denúncias

## Problema confirmado
Na página inicial pública do canal, “Registrar um relato” recebe `canal-cta` e uma margem superior de 28 px, enquanto “Acompanhar relato” usa apenas o tamanho `lg` do botão outline. Por isso, os botões ficam com altura e posição vertical diferentes, como mostra a captura enviada.

## Correção
- Em `src/pages/DenunciaMenu.tsx`, aplicar a mesma apresentação base aos dois botões e identificar o contêiner das ações com uma classe própria.
- Em `src/components/denuncia/canal-public.css`, mover a margem superior dos botões individuais para o contêiner, alinhar os itens no mesmo eixo e manter altura mínima, espaçamento e quebra de linha consistentes.
- Preservar os textos, os ícones, os destinos e o comportamento dos dois links; não alterar dados nem outras páginas.

## Verificação
- Abrir a página pública da LEIRIDIESEL e medir a posição vertical e a altura dos dois botões no computador.
- Conferir o alinhamento também em ecrã estreito e em inglês, garantindo que a quebra de linha não crie sobreposição.
- Acionar os dois botões para confirmar que continuam a abrir o registo e a consulta corretos.
- Revisar o resultado visual e o registo de erros antes de concluir.
