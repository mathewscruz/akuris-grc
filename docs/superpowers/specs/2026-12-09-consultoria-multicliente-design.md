# Modo Consultoria (multicliente) — desenho

Data: 09/12/2026 · Estado: para aprovação

## 1. Intenção

Vender o Akuris por dois canais com o mesmo produto:

- **B2B direto** — a empresa usa o Akuris para si (o modelo de hoje).
- **Consultorias (plano Partner)** — a consultoria compra o Akuris e usa-o
  como ferramenta de trabalho nos seus próprios clientes. Abaixo da conta da
  consultoria ficam **espaços de cliente**, um por cliente, onde a equipa da
  consultoria faz riscos, gap analysis, evidências, políticas, etc.

Se um cliente da consultoria quiser usar o Akuris diretamente, **o espaço dele
vira uma conta B2B comum** (a "virada"), levando tudo o que já foi feito.

## 2. Decisões do Mathews

1. Só a consultoria cria e opera os espaços de cliente. Pessoas do cliente
   **não** entram no espaço — não há convite, utilizador do cliente nem acesso
   limitado.
2. Cliente que quer usar a ferramenta vira cliente B2B comum.
3. Na virada, **o espaço vira a conta dele** (os dados vão junto).
4. **Só a equipa Akuris faz a virada** (super-admin, no /admin-akuris). A
   consultoria não tem esse poder.
5. Depois da virada, **a consultoria deixa de ver o cliente** — sem opção de
   manter acesso.
6. Abordagem técnica: **A — "entrar no cliente" troca a empresa ativa do
   utilizador** (ver secção 5).
7. Novo plano **Partner** para consultorias. Valor e franquia de créditos de
   IA **ainda por definir**.
8. Espaços seguem o plano da consultoria de forma viva; créditos de IA saem do
   saldo da consultoria; consultores ocupam assento só na consultoria;
   consultoria suspensa/cancelada bloqueia os seus espaços.
9. Encerrar sem virada = **arquivar** (ver 6.6).

## 3. Objetivos, não-objetivos, anti-objetivos

**Objetivos**

- Uma empresa no plano Partner tem N espaços de cliente abaixo dela, até um
  limite definido pelo Akuris.
- A equipa da consultoria entra em qualquer espaço a que tenha acesso e usa
  **todos os módulos do plano**, exatamente como um utilizador normal.
- A consultoria tem um **painel de carteira**: os seus clientes numa lista, com
  indicadores-chave de cada um, e entrada num clique.
- A consultoria arquiva espaços quando o trabalho acaba.
- O super-admin Akuris faz a virada de um espaço para conta B2B.

**Não-objetivos (agora)**

- Utilizadores do cliente dentro do espaço; convites; portal do cliente.
- White-label (marca da consultoria no lugar da Akuris).
- Cobrança automática do plano Partner (Stripe). Valores ficam por definir.
- Ver dois clientes ao mesmo tempo em abas diferentes (abordagem B).
- Unificar o acesso multicliente do canal de denúncias
  (`denuncias_consultoria`) com este modelo — continua a funcionar como está.

**Anti-objetivos (falha mesmo que "funcione")**

- Qualquer dado de um espaço visível noutro espaço, na consultoria-mãe fora do
  painel de carteira, ou numa empresa B2B.
- Uma consultoria conseguir entrar numa empresa que não é espaço seu ativo
  (cliente B2B, espaço já virado).
- Mudar a semântica de `get_user_empresa_id()` ou reescrever as políticas RLS
  existentes.
- Clientes B2B atuais verem qualquer diferença.

## 4. Como funciona hoje (o que o desenho aproveita)

- Cada utilizador tem **um** `profiles` (`user_id` UNIQUE) com `empresa_id`,
  `role` (`super_admin|admin|user|readonly`) e `permission_profile_id`. Existe
  também `user_roles` (por utilizador, não por empresa), lida por
  `has_role(...)` / `has_admin_role()`.
- `get_user_empresa_id()` lê `profiles.empresa_id` do utilizador autenticado e
  é a base de centenas de políticas RLS (≈ 800 referências em 147 migrations).
  A migration `20260821220000_canal_consultoria_multicliente.sql` documenta a
  decisão de não mexer nela.
- As edge functions resolvem a empresa do chamador pelo perfil — logo seguem o
  mesmo `profiles.empresa_id`.
- `DevelopmentCompanySwitcher` + `AuthProvider.selectDevelopmentCompany` já
  trocam de empresa atualizando `profiles.empresa_id` e invalidando o cache do
  React Query — **só em ambiente local e só para super-admin**. É a prova de
  conceito da abordagem A.
- `prevent_profile_self_escalation` impede utilizadores comuns (não admins) de
  mudar a própria `empresa_id`, `role` e `permission_profile_id`.
- MFA (`has_valid_mfa_session`) está ligado à sessão de auth, **não** à
  empresa — trocar de empresa não invalida o MFA.
- Permissões de módulo vêm só de perfis de permissão
  (`permission_profiles`, por empresa); `user_module_permissions` é derivado
  (regra do AGENTS.md).
- Plano: `empresas.plano_id → planos` (`codigo`, `creditos_franquia`,
  `modulos_habilitados`, preços). `modulos_da_empresa()` lê o plano da empresa
  ativa. Créditos de IA: `planos.creditos_franquia` × `empresas.creditos_consumidos`.
- Assentos: `limite_usuarios` conta `profiles WHERE empresa_id = X`
  (`USER_LIMIT_REACHED`).
- Licença: `status_licenca`, trial e `check_trial_expiration` por empresa.
- Avisos a admins (incidentes, contratos, licenças, chaves, integrações,
  aderência, `daily-reminder-processor`) escolhem destinatários por
  `profiles.empresa_id` + papel. `notifications` é só por `user_id`.

## 5. Abordagens consideradas

| | Abordagem | Troca | Decisão |
|---|---|---|---|
| A | "Entrar no cliente" troca `profiles.empresa_id` via RPC validada | Tudo (RLS, edge functions, storage, realtime) obedece sem alteração, porque tudo lê a empresa do mesmo sítio. Limite: um cliente por vez por utilizador (todas as abas seguem). Listas de utilizadores, avisos, créditos e assentos precisam de ajustes pontuais. | **Escolhida** |
| B | Cada pedido envia a empresa (cabeçalho) e `get_user_empresa_id()` valida | Permite clientes diferentes em abas diferentes, mas edge functions, realtime e storage não recebem o cabeçalho sozinhos — cada ponto esquecido grava na empresa errada. Muda a função base de toda a RLS. | Rejeitada agora; evolução possível |
| C | Reescrever RLS para conjunto de empresas (`empresa_id IN (...)`) | Centenas de políticas reescritas; risco máximo de fuga entre inquilinos. | Rejeitada |
| D | Um login por cliente | Zero código, mas um e-mail por cliente por consultor. | Rejeitada |

## 6. Desenho

### 6.1 Plano Partner e modelo de dados

**Plano Partner** — nova linha em `planos` (`codigo = 'partner'`, nome
"Partner") com uma flag nova `planos.permite_espacos_cliente = true`.
**Uma empresa é consultoria quando o seu plano tem essa flag.** Valor e
`creditos_franquia` ficam por definir: criar com valores neutros (0) e
editáveis no /admin-akuris; o plano não aparece em nenhuma oferta pública
(landing, autosserviço) enquanto não estiver definido.

**`empresas`** (colunas novas):

- `limite_espacos_cliente integer` — quantos espaços **ativos** a consultoria
  pode ter. Ajustado no /admin-akuris.
- `consultoria_id uuid NULL REFERENCES empresas(id)` — preenchido = esta
  empresa é **espaço de cliente** dessa consultoria.
- `espaco_arquivado_em timestamptz NULL` — espaço arquivado (ver 6.6).
- Restrições: um espaço não pode ser consultoria nem ter espaços; a
  consultoria referida tem de estar num plano com `permite_espacos_cliente`
  no momento da criação.

**`consultoria_acessos`** (nova) — quem da consultoria entra em que espaço e
com que poderes lá dentro:

- `user_id`, `empresa_id` (o espaço), `role` (user_role sem `super_admin`),
  `permission_profile_id` (perfil de permissão **do espaço**), `concedido_por`,
  `created_at`; UNIQUE (`user_id`, `empresa_id`).
- O admin da consultoria tem acesso implícito a todos os espaços ativos da sua
  consultoria (papel `admin`); os restantes consultores só aos espaços que
  lhes forem atribuídos.

**Contexto de origem** — o consultor tem a sua empresa "casa" (a consultoria)
com o seu papel e perfil de permissão. Ao entrar num espaço, o perfil ativo
recebe o papel/perfil do espaço; ao voltar, recupera os de origem. Guardar a
origem de forma que não se perca (ex.: `profiles.empresa_origem_id`,
`role_origem`, `permission_profile_origem_id`, preenchidas na primeira saída
de casa e limpas no regresso). Formato exato com o construtor.

**Auditoria** — cada entrada/saída de espaço, criação, concessão/remoção de
acesso, arquivamento e virada fica em `audit_logs` (quem, de onde, para onde,
quando).

### 6.2 Trocar de empresa (o coração)

RPC `entrar_empresa(p_empresa_id uuid)`, `SECURITY DEFINER`, exige MFA válido.
Permite apenas:

- voltar à empresa de origem; ou
- entrar num espaço **ativo** (não arquivado) cuja `consultoria_id` é a
  empresa de origem do utilizador **e** (é admin da consultoria **ou** existe
  linha em `consultoria_acessos`); com a consultoria com licença válida.

Faz, numa transação: atualiza `profiles.empresa_id`, `role`,
`permission_profile_id` e tudo o que é derivado deles
(`user_module_permissions`, `user_roles`), regista a origem quando sai de
casa, escreve o audit log. Qualquer outra tentativa → erro 42501.

É **o único caminho** para mudar `profiles.empresa_id` de um utilizador de
consultoria. O construtor tem de confirmar (e provar com teste) que um admin
de inquilino não consegue mover o seu próprio perfil, ou o de outro, para
outra empresa pelas políticas de UPDATE de `profiles` — o
`prevent_profile_self_escalation` isenta admins.

O `DevelopmentCompanySwitcher` continua a existir para QA local de
super-admin, sem mudanças.

### 6.3 Plano, créditos, assentos e licença dos espaços

- **Plano vivo**: tudo o que lê o plano da empresa ativa (módulos, limites,
  `modulos_da_empresa()`) usa, para um espaço, **o plano da consultoria**.
  Mudar o plano da consultoria muda os espaços. O espaço não tem plano próprio
  enquanto for espaço.
- **Créditos de IA**: consumo num espaço debita o saldo da **consultoria**
  (`creditos_consumidos` da consultoria contra a franquia do Partner). O
  registo de uso (`ia_uso_modelos`, `creditos_consumo`) continua a guardar em
  que espaço foi gasto, para a consultoria ver o consumo por cliente.
- **Assentos**: consultores contam **só na consultoria**. Estar dentro de um
  espaço não ocupa nem liberta assento. A contagem de `limite_usuarios` passa
  a contar pela empresa de origem para utilizadores de consultoria.
- **Licença**: o espaço herda o estado de licença da consultoria. Consultoria
  suspensa, cancelada ou com trial expirado → os espaços ficam bloqueados
  (ninguém entra; quem estiver dentro volta à casa) e o
  `check_trial_expiration` não desativa espaços por conta própria.

### 6.4 Frontend

- **Seletor de cliente** no cabeçalho (`Layout`), visível só para utilizadores
  de consultoria: "Minha consultoria" + lista dos espaços ativos a que tem
  acesso, com pesquisa. Trocar chama a RPC e depois **recarrega a aplicação**
  (limpa cache, canais de realtime e rascunhos em memória).
- **Faixa de contexto** fixa quando se está num espaço: "Você está no espaço
  do cliente **X** · Consultoria **Y** · Voltar para a consultoria".
- **Outras abas**: ao trocar, avisar as outras abas abertas (BroadcastChannel
  / evento de storage) para recarregarem.
- **Listas de utilizadores** (responsável, dono de risco, aprovador,
  atribuição de tarefas): num espaço, mostram os consultores com acesso a esse
  espaço (admins da consultoria + `consultoria_acessos`), mesmo que não
  estejam "dentro" dele no momento. Nomes já atribuídos continuam a aparecer.
  Via função `usuarios_da_empresa()` ou ajuste da leitura de `profiles` —
  escolha do construtor, sem expor consultores fora da consultoria.

### 6.5 Avisos e notificações (decisão de Claude)

- Avisos de um espaço (incidentes, denúncias, contratos, vencimentos,
  tarefas, aderência, lembretes diários) vão **sempre** para os admins da
  consultoria e para os consultores atribuídos ao espaço, **onde quer que
  estejam** no momento. Avisos da consultoria vão para os admins da
  consultoria mesmo que estejam dentro de um espaço.
- Os destinatários passam a ser resolvidos por uma função comum
  ("admins/membros da empresa X", incluindo consultores com acesso), usada
  pelas edge functions de aviso no lugar do filtro direto por
  `profiles.empresa_id`.
- `notifications` ganha `empresa_id`. O sino mostra a que cliente pertence
  cada aviso, e **clicar num aviso de outro espaço troca para esse espaço**
  (pela RPC) antes de abrir o link. Os links de e-mail fazem o mesmo.

### 6.6 Área da consultoria (na empresa-mãe)

Nova página/aba da consultoria (fora do /admin-akuris, porque é cliente):

- **Painel de carteira**: uma linha por espaço com indicadores medidos (nunca
  estimados), por exemplo: aderência do gap analysis principal, riscos acima
  do apetite, incidentes abertos, tarefas atrasadas, créditos de IA gastos,
  última atividade. Botão "Entrar". Os números vêm de uma RPC
  `SECURITY DEFINER` que só devolve agregados dos espaços da consultoria do
  chamador. Usa o DataTable partilhado (exportação CSV/PDF incluída).
  Mostra "x de y espaços usados".
- **Criar espaço de cliente** (admin da consultoria): nome, país/jurisdição,
  moeda. Respeita `limite_espacos_cliente` (conta só espaços ativos). Cria a
  empresa com `consultoria_id` e passa pelos mesmos passos de provisionamento
  de uma empresa nova (matriz de risco padrão, perfis de permissão padrão,
  slug, canal de denúncia…).
- **Equipa por cliente** (admin da consultoria): atribuir/retirar
  consultores a espaços, com papel e perfil de permissão dentro do espaço.
- **Arquivar espaço** (admin da consultoria): antes de arquivar, oferece a
  exportação dos dados para entregar ao cliente. Arquivado = só leitura para
  a consultoria a partir da carteira (sem entrar para editar), sai do
  seletor, liberta a vaga no limite, quem estiver dentro volta à casa. Pode
  ser reativado se houver vaga. Exclusão definitiva só pela equipa Akuris, a
  pedido, com o `delete-empresa-safe` existente.
- **Limite abaixo do número de espaços ativos** (Akuris baixou o limite):
  apenas impede criar/reativar até haver vaga; nada é arquivado
  automaticamente.

### 6.7 Virada para conta B2B (só equipa Akuris)

Ação no /admin-akuris, só super-admin, com confirmação explícita. O diálogo
pede:

- o **plano e licença** da nova conta (como em qualquer cliente novo);
- e-mail e nome do primeiro administrador do cliente (recebe convite pelo
  fluxo existente `create-user`).

Efeito, numa transação:

- `consultoria_id` passa a NULL; a empresa ganha o plano e a licença
  escolhidos e créditos próprios a partir daí;
- todas as linhas de `consultoria_acessos` desse espaço são apagadas;
- qualquer consultor que esteja lá dentro é **devolvido à casa**;
- a empresa sai do seletor e do painel de carteira da consultoria;
- os avisos deixam de ir para a consultoria;
- tudo fica no audit log.

Os registos feitos pelos consultores (responsável, autor, aprovador)
**mantêm o nome como histórico** (decisão de Claude): foi quem fez o trabalho
e o cliente conhece a consultoria. Os consultores não aparecem nas listas
para novas atribuições e não têm qualquer acesso.

### 6.8 /admin-akuris

- Atribuir o plano Partner a uma empresa; definir `limite_espacos_cliente`;
  editar valor e franquia do plano Partner quando forem definidos.
- Ver as consultorias, os seus espaços (ativos e arquivados) e consumo.
- Fazer a virada (6.7).
- Excluir definitivamente um espaço arquivado, a pedido.

## 7. Decisões tomadas por Claude (para o Mathews conferir)

- Avisos e notificações conforme 6.5.
- Nomes dos consultores ficam nos registos após a virada (6.7).
- Uma empresa é consultoria pela flag do plano (Partner), não por uma marca
  separada na empresa.
- Arquivado é só leitura via carteira e liberta vaga (6.6).
- Plano Partner fica fora de ofertas públicas até ter valor definido.

## 8. Riscos e verificações obrigatórias

- **Fuga entre inquilinos** — testes SQL (no estilo de `supabase/tests/`) que
  provem: consultor sem acesso não entra no espaço; consultoria não entra em
  B2B nem em espaço arquivado/virado; admin de inquilino não consegue alterar
  `empresa_id` de perfis para fora da sua empresa; RPC do painel não devolve
  espaços de outra consultoria; após a virada, nenhum consultor vê ou recebe
  nada do cliente.
- **Escrita no cliente errado** — faixa de contexto + recarregar ao trocar +
  aviso às outras abas.
- **Produção** — migrations aditivas (colunas com default, tabelas e funções
  novas). Nenhuma empresa existente muda de comportamento enquanto não estiver
  no plano Partner. As alterações às funções de crédito, assentos e
  destinatários de avisos têm de dar exatamente o mesmo resultado para
  empresas que não são consultoria nem espaço (provar com teste).
- Regras do AGENTS.md mantêm-se: permissões só por perfis de permissão,
  ferramentas da equipa Akuris só no /admin-akuris, DataTable com exportação,
  progresso só medido.

## 9. O que fica com o construtor

Nomes finais de colunas/funções, formato do contexto de origem, como derivar
`user_module_permissions` e `user_roles` na troca, escolha entre função ou
política para as listas de utilizadores, lista exata das edge functions de
aviso a migrar, indicadores exatos do painel (desde que medidos), e layout das
telas seguindo os componentes partilhados existentes.
