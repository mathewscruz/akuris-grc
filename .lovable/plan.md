# Canal de denúncia: o que falta para operar

## O que já está pronto (verificado agora)

- Todas as 9 empresas têm o próprio canal, com link público, política de privacidade e categorias.
- As rotinas diárias estão rodando sem falhas nos últimos 3 dias: aviso de prazos às 07:00 e expurgo de denúncias vencidas às 04:30.
- A chave de envio de e-mail está configurada. Os avisos chegam no sino e por e-mail para o comitê.

## Pendências de cadastro (não exigem código)

- **LEIRIDIESEL** (plano Canal): ainda não tem nenhum usuário, então o comitê está vazio. Uma denúncia que chegasse hoje não teria ninguém para lê-la. Basta convidar o administrador: ele entra no comitê automaticamente.
- **Fast2Mine**: o canal está desligado e a empresa não tem usuários. Se ela for usar o canal, é preciso ligá-lo e convidar um administrador.
- **Denúncias paradas**: existem 3 com status "nova" desde setembro (2 na Nexure e 1 na redpost) e várias em análise ou investigação desde maio. Pode ser dado de teste, mas, se forem reais, o prazo legal já venceu.

## O que proponho testar antes de declarar pronto

Ainda não fiz um teste completo pelo lado do denunciante. Proponho um ensaio de ponta a ponta na empresa Akuris:

1. Abrir o link público e enviar uma denúncia anônima com anexo.
2. Confirmar que o comitê recebe o aviso no sino e por e-mail.
3. Consultar a denúncia pelo protocolo e trocar uma mensagem entre o denunciante e o comitê.
4. Confirmar que um usuário de outra empresa não consegue ver a denúncia.
5. Apagar a denúncia de teste no final.

Qualquer falha encontrada é corrigida na hora.

## Detalhes técnicos

- Ensaio com Playwright no link público, usando as funções create-denuncia, send-denuncia-notification e avisar-denunciante e a RPC consult_denuncia_publica.
- O isolamento é checado com a RLS de `denuncias` usando o JWT de um usuário de outra empresa.
- A limpeza remove a linha de teste em `denuncias`, os anexos e as mensagens.
