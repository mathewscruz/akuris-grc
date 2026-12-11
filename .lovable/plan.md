# Incluir Fernando Relva no comitê de denúncias da LEIRIDIESEL

## O que muda

- O Fernando Relva entra no comitê de denúncias da LEIRIDIESEL como gestor, ao lado do Pedro Branco.
- A partir disso, ele passa a ver o conteúdo das denúncias e a receber os avisos no sino e por e-mail.
- Nenhum outro usuário ou empresa é alterado.

## Verificação

- Confirmar que o comitê da LEIRIDIESEL tem 2 membros: Pedro e Fernando.

## Detalhes técnicos

- Um único insert em `denuncias_comite` (empresa_id da LEIRIDIESEL, user_id do Fernando, papel 'gestor'), com `ON CONFLICT DO NOTHING`.
