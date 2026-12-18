# Guia em PDF para apresentar o canal de denúncias à LEIRIDIESEL

## Objetivo

Entregar um PDF curto, em Português de Portugal, para conduzir uma reunião de 15 minutos: uma visão geral de como o canal funciona e de como o cliente o opera. Não altera nada na aplicação.

## Estrutura do PDF (cerca de 8 páginas)

1. Capa — "Canal de Denúncias LEIRIDIESEL", com a identidade visual do Akuris.
2. Roteiro da reunião — os blocos com o tempo sugerido de cada um (total 15 minutos).
3. O endereço do canal — imagem da página inicial pública, com os três endereços a divulgar.
4. Como alguém regista um relato — imagens das quatro etapas do formulário (o que aconteceu, identificação, documentos, revisão).
5. Protocolo e código — imagem do ecrã final, com a explicação de que são a única forma de voltar ao relato.
6. Como o denunciante acompanha — imagem da consulta do relato de teste: estado, prazos, conversa com o comité, envio de documentos e pedido de reunião.
7. Como o comité opera — passos para Pedro e Fernando: entrar no Akuris, aviso no sino e por e-mail, abrir o relato, confirmar o recebimento em 7 dias, conversar com o denunciante, dar retorno em 90 dias e encerrar.
8. Regras e próximos passos — sigilo, quem tem acesso, conservação por 60 meses, via externa (ACT), e o que a empresa deve fazer a seguir (primeiro acesso dos gestores, divulgação interna do endereço).

Cada página de imagem leva uma frase do que dizer e, no máximo, três pontos de apoio.

## Imagens

- As páginas públicas são capturadas no site publicado, no canal real da LEIRIDIESEL.
- O ecrã de protocolo e código é capturado sem enviar um novo relato real: a resposta do envio é simulada no navegador, com protocolo e código de exemplo, para não criar outro caso nem novos avisos aos gestores.
- A consulta usa o relato fictício "TESTE DE OPERAÇÃO" que já existe; o código de acompanhamento não aparece no PDF.
- Limite: não consigo iniciar sessão nas contas deste projeto, portanto a página 7 (painel do comité) será descrita em passos, sem imagens do painel. Se enviar capturas do painel, acrescento-as depois.

## Verificação

- Converter cada página do PDF em imagem e rever: texto legível, imagens nítidas e sem cortes, nada sobreposto, acentos corretos.
- Confirmar que nenhum código de acompanhamento ou dado real aparece.

## Detalhes técnicos

- Capturas com Playwright (1280 px de largura, capturas por secção) em https://akuris.pt/leiridiesel-comercio-e-reparacao-de-veiculos/denuncia; a resposta de `create-denuncia` no envio é intercetada com `page.route` apenas para a captura do ecrã final.
- PDF gerado com reportlab (A4 horizontal, navy #0a1628, roxo #7552FF, DM Sans se disponível), guardado em /mnt/documents e anexado à resposta.
- Nenhuma alteração a código, base de dados ou funções.
