# Permissões e visões por papel e por etapa no canal de denúncias

## Objetivo
Cada pessoa passa a ver e a tratar apenas o que lhe cabe em cada caso e em cada etapa. As regras ficam no servidor (base de dados); as telas apenas refletem o que o servidor permite.

## Situação atual (confirmada nesta análise)
- Os papéis gestor, investigador (comité) e gestor, leitor (consultoria) existem nos dados, mas nenhuma regra os consulta. As telas gravam sempre "gestor"; os 15 membros existentes são gestores.
- Uma única regra (`pode_ver_denuncia`) decide leitura e alteração: quem vê, altera tudo, em qualquer etapa.
- Nome, e-mail, telefone e IP do denunciante são devolvidos a todos os que veem o caso.
- Qualquer membro pode apagar o impedimento de outro ou declarar impedimento em nome de outro.
- Quatro regras antigas de ficheiros dão acesso aos anexos a qualquer administrador da empresa, mesmo fora do comité ou impedido.
- A regra nova de ficheiros exige que a pasta seja a da empresa do próprio utilizador, o que exclui a consultoria dos anexos do cliente.
- Qualquer utilizador da empresa pode alterar as categorias do canal.
- Isolamento entre empresas e exigência de MFA estão corretos e não mudam.

## Referência de mercado
- FaceUp: acesso a todos os casos, por categoria ou só aos atribuídos; permissões separadas para ver, gerir, exportar, apagar, comentar e responder.
- SpeakUp: Issue Manager (comunica, gere acessos, fecha e anonimiza), Issue Handler (comunica e edita detalhes), Issue Viewer (só leitura); o administrador do sistema não acede aos casos.
- OpenWhistle: o gestor de caso só conta e vê os seus próprios casos.
Conclusão aplicada: menor privilégio — o investigador vê só o que lhe foi atribuído, decisões sensíveis ficam com o gestor, administração do sistema não dá acesso a casos.

## Matriz proposta

```text
Ação                               Gestor  Investigador   Consultoria  Consultoria  Admin fora   Impedido
                                           (atribuído)    gestor       leitor       do comité
Ver o caso                         todos   só os seus     todos        todos        não          não
Ver identidade (confidencial)      sim     não            não          não          não          não
Ver anexos, conversa, trilha       sim     sim            sim          sim          não          não
Responder ao denunciante           sim     sim            sim          não          não          não
Notas internas e anexar provas     sim     sim            sim          não          não          não
Marcar e registar reuniões         sim     sim            sim          não          não          não
Mover Nova → Análise → Investig.   sim     sim            sim          não          não          não
Propor parecer e resultado         sim     sim            sim          não          não          não
Atribuir ou trocar responsável     sim     não            sim          não          não          não
Concluir, arquivar, reabrir        sim     não            sim          não          não          não
Suspender conservação              sim     não            não          não          não          não
Declarar o próprio impedimento     sim     sim            sim          sim          —            —
Levantar impedimento de outro      sim     não            não          não          não          não
Configurar canal, comité, categ.   admin da empresa (não dá acesso a casos)
```

Por etapa:
- Nova: só gestores veem (ainda não há responsável); o gestor atribui.
- Em análise / Em investigação: gestor e investigador atribuído tratam.
- Resolvida / Arquivada: só leitura para todos; apenas o gestor reabre.

Identidade: escolhido "só os gestores" para relatos confidenciais. Relatos identificados seguem a mesma regra (mais simples e mais protetor); relatos anónimos não têm identidade.
Decisões (atribuir, concluir, arquivar): assumido "só os gestores", conforme o mercado, enquanto a pergunta em aberto não for respondida.

## Passos
1. Verificar nos ficheiros existentes qual o formato de pasta em uso, para remover as quatro regras antigas sem deixar anexos inacessíveis.
2. Migração única com as novas regras (detalhe abaixo).
3. Ajustar as telas do painel: lista, ficha do caso, apuração, conversa, reuniões, anexos e conservação mostram, desativam ou escondem cada ação conforme as capacidades devolvidas pelo servidor; identidade substituída por "Restrito aos gestores".
4. Configuração do comité e da consultoria: permitir escolher o papel (gestor/investigador; gestor/leitor) e alterá-lo.
5. Avisos no sino e por e-mail: novos relatos vão para gestores; mensagens e prazos de um caso vão para gestores e para o responsável.
6. Textos novos em pt e en.
7. Validação: executar cada regra como cada papel (transação revertida) sobre o relato de teste, incluindo utilizador de outra empresa; testes automáticos; verificação visual do painel onde for possível sem sessão de gestor.

## Detalhes técnicos
- Funções `SECURITY DEFINER`, `search_path` fixo:
  - `papel_no_caso(denuncia_id)` → gestor | investigador | leitor | null (impedimento devolve null).
  - `pode_ver_denuncia` reescrita sobre ela (investigador só com `responsavel_id = auth.uid()`).
  - `pode_tratar_denuncia` (gestor, investigador atribuído, consultoria gestor) e `pode_decidir_denuncia` (gestores).
  - `capacidades_no_caso(denuncia_id)` devolve um JSON usado pelas telas.
- Políticas: SELECT continua em `pode_ver_denuncia`; INSERT/UPDATE/DELETE de mensagens, movimentações, reuniões e anexos passam a `pode_tratar_denuncia`.
- Gatilho BEFORE UPDATE em `denuncias`: alteração de `responsavel_id`, passagem para/saída de resolvida/arquivada e campos de conservação exigem `pode_decidir_denuncia`; caso encerrado rejeita outras alterações. Chamadas de serviço (crons, funções) continuam isentas.
- Identidade: retirar SELECT das colunas `nome_denunciante`, `email_denunciante`, `denunciante_telefone`, `ip_origem`, `user_agent` ao papel autenticado (permissões por coluna) e servir esses dados por `identidade_do_denunciante(denuncia_id)`, só para gestores. As consultas das telas deixam de usar `select('*')` nessa tabela.
- Impedimentos: INSERT só com `user_id = auth.uid()` (ou gestor); DELETE só gestor e nunca o próprio.
- Comité: gatilho que impede ficar sem nenhum gestor; `responsavel_id` tem de pertencer ao comité ou à consultoria da empresa.
- Ficheiros: remover as quatro políticas antigas; nas novas, comparar a pasta com a empresa do próprio caso, não com a do utilizador.
- Categorias: leitura para a empresa, escrita só para administradores.
- `avisar_o_comite` passa a filtrar por papel.
- Teste de guarda em vitest sobre a última definição das funções e políticas, no modelo de `deliberacao-nao-sai-do-comite.test.ts`, mais teste da matriz em `autorizacao.test.ts`.
- Dados existentes: os 15 membros mantêm "gestor", portanto ninguém perde acesso ao publicar.

## Ideias opcionais
- Registar na trilha cada consulta à identidade do denunciante.
- Acesso por categoria (ex.: assédio só para determinados gestores).
- Acesso pontual de um convidado a um único caso.
