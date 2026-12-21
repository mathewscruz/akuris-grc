# Denúncias deixaram de aparecer — causa e correção

## O que aconteceu

Hoje às 13:07 UTC ativei no servidor o bloqueio da identidade do denunciante (nome, e-mail, telefone, IP). A partir daí, a lista só pode pedir os campos permitidos.

A versão nova do site já pede só esses campos. Mas quem tinha o Akuris aberto numa aba desde antes da publicação continuou com a versão antiga em memória, que pede "todos os campos" — e o servidor passou a recusar esse pedido. Resultado: lista de denúncias vazia/erro nessas abas.

Confirmado nos registos do servidor:

- Só houve 2 pedidos recusados, ambos às 14:54 UTC, na empresa Nexure, vindos de akuris.pt, com o pedido antigo ("todos os campos").
- No mesmo período, os pedidos da versão nova foram aceites (Nexure e LEIRIDIESEL).
- O site publicado (akuris.pt e akuris-grc.lovable.app) contém a versão nova; todos os campos que ela pede estão liberados.
- Comparei quem via cada relato antes e quem vê agora: ninguém perdeu acesso pelas regras novas. (O Mathews Cruz não vê os 3 relatos da empresa "Akuris" porque o perfil dele está na Nexure — já era assim antes.)

Falha minha: publiquei e ativei o bloqueio sem garantir que as abas já abertas se atualizavam.

## Correção imediata (sem mexer em nada)

Recarregar a página (Ctrl+Shift+R / Cmd+Shift+R) em qualquer aba aberta antes das 13:07 UTC. As denúncias voltam a aparecer.

## Correção definitiva (o que vou construir)

1. Aviso de versão nova em toda a aplicação
   - O site publicado passa a ter um identificador de versão.
   - A aplicação verifica-o ao voltar à aba e ao mudar de página; se houver versão nova, atualiza sozinha na próxima mudança de página (sem perder formulários abertos) e mostra o aviso "Nova versão disponível — Atualizar".
   - Se uma página não conseguir carregar por ser de uma versão antiga, a aplicação recarrega uma vez automaticamente.

2. Lista de denúncias com mensagem clara
   - Se o servidor recusar a leitura por permissão, a lista mostra "A sua sessão está numa versão antiga. Atualize a página." com botão Atualizar, em vez de aparecer vazia ou com erro genérico.

3. Verificação
   - Teste automático do aviso de versão e da mensagem da lista.
   - Conferir nos registos do servidor que, após publicar, não há novos pedidos recusados em denúncias.
   - Publicar o site (a correção só protege a partir da próxima publicação; as abas atuais precisam do recarregar manual desta vez).

## Detalhes técnicos

- Causa: `REVOKE SELECT ON public.denuncias` + `GRANT SELECT (colunas)`; `select=*` devolve 403 / 42501. Bundle antigo: `select=*,categoria:denuncias_categorias(nome,cor)`.
- Não reverto o bloqueio por coluna: reabrir `SELECT` na tabela voltaria a expor a identidade a todos os que veem o caso.
- Versão: plugin pequeno no `vite.config.ts` que emite `version.json` com o id do build e define `__APP_VERSION__`; hook `useVersaoPublicada` (fetch `no-store` em `visibilitychange` e mudança de rota, só em produção); recarga na navegação seguinte; ouvinte `vite:preloadError` com recarga única (guarda em sessionStorage contra ciclos).
- `DenunciasDashboard`: tratar `error.code === '42501'` com estado próprio; textos pt/en em `src/i18n/modules/denuncias.ts`; aviso via Sonner.
- Sem alterações à base de dados.
