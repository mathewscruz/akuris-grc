# Validar diretamente a operação do canal LEIRIDIESEL

## Objetivo

Executar a validação pelo próprio agente, sem pedir a Pedro ou Fernando que façam testes. Separar evidência de funcionamento, falhas confirmadas e limites de acesso; não declarar uma etapa concluída por dedução.

## Evidência disponível

- A consulta publicada foi repetida nesta conversa com o protocolo e código do relato de teste: mostrou andamento e as duas mensagens, sem erros de execução.
- Os dois membros do comitê têm perfil ativo, endereço de e-mail e preferência de aviso por e-mail habilitada.
- O código envia os avisos por Resend. A ferramenta de configuração de Lovable Emails informa que não há domínio configurado nela; isso, isoladamente, não comprova uma falha no Resend.
- Os logs recentes consultados não trouxeram comprovante individual de entrega dos e-mails.

## Execução

1. Solicitar uma sessão pelo mecanismo autorizado de testes para uma conta do comitê e abrir o painel no navegador. Respeitar eventual aprovação de acesso e a verificação em dois fatores; não pedir palavras-passe nem fabricar sessões. Se o mecanismo recusar, seguir apenas a alternativa que ele disponibilizar.
2. Validar a visibilidade do módulo, abertura do relato, conversa e aviso no sino. Repetir para a outra conta quando o acesso autorizado estiver disponível.
3. Testar as permissões de leitura de cada gestor e a restrição entre empresas. Quando não for possível abrir o painel, verificar as regras com testes autenticados disponíveis e identificar esse resultado como teste de autorização, não como teste visual.
4. Enviar uma mensagem identificada como teste pelo painel, sem atribuir autoria por alterações diretas nos dados. Confirmar que aparece na consulta pública e enviar uma resposta anónima de teste para verificar o caminho de volta e os avisos.
5. Reutilizar o relato fictício para testar os avisos aos destinatários já configurados. Verificar a resposta individual do Resend e, quando houver acesso aos eventos do serviço, o estado de entrega ou rejeição. Distinguir “aceite para envio” de “entregue”; não prometer confirmar inbox ou spam sem acesso a essas caixas.
6. Testar anexos com um ficheiro fictício e confirmar o acesso pelo fluxo autorizado. Testar a rejeição de código incorreto sem revelar dados do relato.
7. Corrigir somente falhas reproduzidas, acrescentar testes das regras afetadas e repetir os caminhos corrigidos. Restaurar qualquer acesso temporário de teste; manter o relato fictício identificado, sem apagar registos sujeitos a conservação.

## Limites e segurança

- Não contornar MFA, alterar contas de autenticação, conceder acesso público ou criar atalhos de entrada para completar o teste.
- Uma recusa do mecanismo de sessão pode impedir a validação visual do painel. Nesse caso, o relatório final deve nomear o limite e os testes alternativos executados, sem transferir a tarefa aos gestores e sem afirmar cobertura total.
- O teste pode gerar novos avisos no sino e e-mails de teste aos dois gestores. Não enviar conteúdo real de denúncias nem usar destinatários novos.

## Critério de conclusão

Entregar um resultado por etapa: passou, falhou ou não foi verificável, com a evidência correspondente. Considerar o fluxo completo validado somente se o painel autenticado, a conversa de ida e volta, os anexos, os avisos e a entrega de e-mail tiverem sido exercitados; explicitar qualquer cobertura parcial.
