# Plano Akuris Canal: só o canal de denúncia e estrutura própria

## O que verifiquei

- O plano "Akuris Canal" libera um único módulo: Canal de Denúncias. Configurações continua sempre visível, senão o cliente não conseguiria configurar o canal.
- Com o plano ligado, o menu e as páginas escondem tudo o que ele não inclui, também para o administrador do cliente.
- Quando uma empresa nova é criada, o canal é montado na hora e é só dela: link público próprio, política de privacidade, 6 categorias e o comitê.
- O comitê é preenchido quando entra o primeiro administrador da empresa. A LEIRIDIESEL (já no plano Canal) tem canal e categorias, mas ainda não tem nenhum usuário, então o comitê está vazio. Ele se preenche sozinho assim que o administrador for convidado.

## Falha encontrada

O plano só esconde módulos nas empresas criadas depois de 21/08/2026. Hoje 7 das 9 empresas são mais antigas e têm a restrição desligada. Se você mudar uma delas para o plano Canal, ela continua vendo todos os módulos.

Além disso, o canal só é montado quando a empresa é criada, e não quando o plano muda. Hoje todas as empresas já têm canal, então isso só afetaria casos futuros.

## Correção

1. Ao trocar o plano de uma empresa, a restrição de módulos passa a valer automaticamente.
2. Na mesma troca, o canal é montado se ainda faltar alguma parte. Nada do que já existe é duplicado ou apagado.
3. As empresas atuais não mudam: só passam a ser restringidas quando alguém trocar o plano delas.
4. Teste: mudar uma empresa de teste para o plano Canal, entrar como administrador dela e confirmar que o menu mostra só Canal de Denúncias e Configurações. Depois, voltar ao plano original.

## Detalhes técnicos

- Trigger BEFORE UPDATE OF plano_id em `empresas`: quando `NEW.plano_id IS DISTINCT FROM OLD.plano_id`, define `NEW.plano_restringe_modulos := true`.
- Trigger AFTER UPDATE OF plano_id: chama a lógica idempotente de `provisionar_canal_denuncia`. Para isso, cria uma função interna sem a checagem de papel, porque o gatilho já roda no contexto do super_admin que editou. A RPC pública mantém a checagem.
- Teste vitest em `autorizacao.test.ts`: com `modulosDoPlano=['denuncia']`, admin vê `denuncia` e `configuracoes` e é bloqueado em `riscos`.
