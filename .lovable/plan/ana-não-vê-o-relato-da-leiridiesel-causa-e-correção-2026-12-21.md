# Ana não vê o relato da LEIRIDIESEL — causa e correção

## O que encontrei

- O relato chegou bem: protocolo DEN-20261221-D2AC32A8B54508D2, registado hoje às 14:47 UTC na LEIRIDIESEL, estado "Nova". O Pedro Branco e o Fernando Relva receberam o aviso no sino.
- A Ana (perfil de administradora) foi mudada para a LEIRIDIESEL às 13:26 UTC, mas a participação dela no comité de denúncias ficou na Órigo Energia. Na LEIRIDIESEL o comité continua só com o Pedro e o Fernando.
- No canal, ser administradora não dá acesso aos relatos: só o comité os vê. Por isso a Ana não vê nada, e também não recebeu o aviso.
- Porque não entrou sozinha: ao mudar alguém de empresa, o sistema só preenche o comité da empresa nova quando ele está vazio. O da LEIRIDIESEL já tinha duas pessoas.
- Correção ao que disse antes: a Órigo Energia não fica sem comité. Tem outro gestor ativo (uma conta Mathews Cruz da própria Órigo).

## O que vou fazer

1. Colocar a Ana como gestora no comité da LEIRIDIESEL (papel que escolheu).
2. Retirar a participação antiga dela no comité da Órigo Energia, que ficou sem efeito.
3. Enviar-lhe o aviso no sino do relato que está por tratar, já que não recebeu o original.
4. Regra nova para as próximas mudanças de empresa: ao mudar um utilizador de empresa, a participação dele no comité da empresa anterior é retirada automaticamente. Se a empresa anterior ficar sem ninguém no comité, os administradores dela entram como gestores (regra que já existe para comités vazios), para nenhum relato ficar sem leitor.
5. Não passo a incluir automaticamente no comité da empresa nova: quem lê denúncias continua a ser uma escolha de um gestor, feita em Configurações do canal.

## Verificação

- Teste no servidor, desfeito no fim: simular a mudança de empresa de um membro e confirmar que sai do comité antigo, que a empresa antiga não fica sem gestor e que ele não ganha acesso na nova sem ser adicionado.
- Confirmar pelos dados que a Ana passa a ter papel de gestora nos 2 relatos da LEIRIDIESEL e que o aviso ficou no sino dela.
- Não consigo iniciar sessão como a Ana; a confirmação final no ecrã é ela recarregar a página e abrir Denúncias.

## Fora deste trabalho (só para saber)

- A empresa "Akuris" tem 3 relatos e nenhum gestor ativo: o único membro do comité (Mathews Cruz) tem o perfil na Nexure e a empresa não tem utilizadores ativos. Já era assim; não altero sem indicação.

## Detalhes técnicos

- Migração única:
  - `INSERT` em `denuncias_comite` (LEIRIDIESEL, Ana, `gestor`) e `DELETE` da linha dela na Órigo.
  - Função `tg_profile_limpa_comite_antigo()` (`SECURITY DEFINER`, `search_path` fixo) em `AFTER UPDATE OF empresa_id ON profiles`, quando `OLD.empresa_id IS DISTINCT FROM NEW.empresa_id`: apaga as linhas do utilizador em `denuncias_comite` de outras empresas e chama `semear_comite_denuncias(OLD.empresa_id)`.
  - `tg_comite_mantem_gestor` passa a respeitar um sinal local à transação (`set_config('akuris.troca_empresa','on',true)`), para a limpeza não bloquear a mudança quando o utilizador era o último gestor; o repovoamento vem logo a seguir.
  - `denuncias_consultoria` não é tocada: é acesso entre empresas por desenho.
  - Aviso à Ana por `notificar_do_sistema` (destino `/denuncia`).
  - Bloco de verificação em subtransação revertida, que rejeita a migração se falhar.
- Guarda em `src/__tests__/canal-papeis.test.ts` sobre a existência do gatilho na última migração.
- Sem alterações às telas nem nova publicação.

## Ideias opcionais

- Na gestão de utilizadores, avisar ao mudar alguém de empresa: "Não faz parte do comité de denúncias da nova empresa".
- O indicador "canal pronto" contar só membros ativos do comité com perfil na empresa.
