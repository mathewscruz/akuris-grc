# Preparar o canal de denúncias da LEIRIDIESEL para a apresentação

## Estado confirmado

- O canal está ativo no plano Akuris Canal e o endereço público abre corretamente no site publicado.
- As páginas de apresentação, registro em quatro etapas, revisão, política de privacidade e acompanhamento por protocolo foram percorridas no navegador, sem erros de execução e sem enviar um relato.
- Existem seis categorias ativas e dois gestores no comitê, Pedro Branco e Fernando Relva, ambos com avisos por e-mail ativados.
- Os prazos configurados são 7 dias para confirmação e 90 dias para retorno, com conservação de 60 meses.
- As rotinas diárias de lembretes e conservação estão ativas e têm execuções recentes bem-sucedidas; a configuração para envio de e-mails existe.
- Não há denúncias cadastradas, portanto o envio real, o protocolo, os avisos e a resposta do comitê ainda não foram exercitados de ponta a ponta nesta empresa.

## Ajustes antes da disponibilização

1. Corrigir a jurisdição da LEIRIDIESEL de Brasil para Portugal, mantendo o canal em Português de Portugal. Isso alinha as regras e os textos à escolha confirmada pelo usuário.
2. Completar os dois itens pendentes do próprio checklist do canal:
   - nome e endereço oficial da autoridade externa adequada à operação da LEIRIDIESEL;
   - texto de proteção contra retaliação, redigido em Português de Portugal e sem promessas que o canal não possa cumprir.
3. Melhorar a apresentação da marca, sem alterar o desenho do produto:
   - usar “LEIRIDIESEL” como nome de exibição curto;
   - aplicar o logótipo oficial somente se ele for fornecido; sem o ficheiro, manter a apresentação atual da Akuris.
4. Não criar telas, módulos, tabelas ou integrações novas: a estrutura necessária já existe.

## Verificação final

- Conferir o checklist interno com todos os itens concluídos.
- Reabrir o endereço público e confirmar a autoridade externa, a proteção contra retaliação e o nome curto.
- Realizar um teste controlado, previamente comunicado aos dois gestores, com um relato identificado como teste.
- Validar o recebimento do protocolo e código, o aviso no sino, o e-mail aos gestores, a abertura pelo comitê, uma resposta ao denunciante e a consulta pública dessa resposta.
- Não apagar o teste por fora das regras de conservação; combinaremos previamente se ele ficará como caso de demonstração.

## Detalhes técnicos

- Atualizar apenas os dados da empresa `ca3aa4c2-78cf-4886-9868-362f58e5c34c`: `empresas.jurisdicao` para `PT_EU` e os campos de configuração pública em `denuncias_configuracoes`.
- Não alterar RLS, permissões do comitê, Edge Functions, rotinas agendadas ou o código das páginas.
- Como os ajustes são de configuração, o canal publicado passa a lê-los sem precisar de uma nova publicação; qualquer eventual mudança de código exigiria publicação e nova verificação no endereço público.
