# Corrigir o estado exibido nas integrações Microsoft

## Objetivo

Fazer o cartão de Microsoft 365 representar a etapa real da conexão, sem apresentar como “Conectado” algo que ainda aguarda autorização ou está pausado, e oferecer a ação coerente para continuar.

## O que foi confirmado

- A listagem de integrações recebe todas as conexões da empresa, inclusive pendentes e pausadas.
- A função `stateOf` escolhe uma conexão e transforma em “Conectado” qualquer estado que não seja erro, parcial ou coleta desatualizada.
- Existe uma conexão Microsoft da empresa VITRU com estado `pending`, nenhuma coleta executada e nenhuma coleta concluída; pela regra atual, seu cartão aparece como “Conectado”.
- O estado `paused` também cai na mesma regra padrão e pode ser apresentado como conectado.
- Já existem os textos “Aguardando autorização”, “Pausada” e “Continuar no fornecedor” nos dicionários em português e inglês.

## Ajustes

1. Tornar a conversão do estado da conexão para o estado do cartão explícita para todos os valores possíveis:
   - `pending`: **Aguardando autorização**.
   - `authorized` e `connected`: **Conectado**, salvo quando uma coleta agendada estiver desatualizada; nesse caso, **Revisar**.
   - `partial`: **Revisar**.
   - `error`: **Falhou**.
   - `paused`: **Pausada**.
2. Acrescentar os estados visuais de pendência e pausa ao cartão compartilhado, usando os tons semânticos já existentes, sem alterar a identidade visual.
3. Em uma conexão Microsoft ou Google ainda pendente, mostrar a ação **Continuar no fornecedor**, reutilizando a mesma conexão e o fluxo atual de autorização; manter **Desconectar** como ação secundária.
4. Não alterar os registros das conexões, as permissões, as coletas ou os estados armazenados. A correção será somente na apresentação e nas ações correspondentes.

## Detalhes técnicos

- Ajustar `stateOf` e `ConnectionActions` em `src/components/configuracoes/integrations/IntegrationCollections.tsx`.
- Estender `IntegrationState` e os mapas visuais em `IntegrationStatusButton.tsx` e `IntegrationCard.tsx`.
- Reutilizar as chaves existentes `collectionHub.status.pending`, `collectionHub.status.paused` e `collectionHub.authorizedLink` nos dois idiomas.
- Centralizar a regra de conversão em uma função pequena e testável, sem duplicar decisões entre cartão e ações.
- Não será necessária migração ou alteração de dados.

## Validação

- Atualizar `src/__tests__/integration-collections.test.tsx` com casos separados para Microsoft pendente, autorizada, conectada, parcial, com erro e pausada.
- Confirmar que o cartão Microsoft pendente mostra “Aguardando autorização”, nunca “Conectado”, e que “Continuar no fornecedor” chama a autorização com o mesmo `connection_id`.
- Confirmar que “Pausada” não aparece como “Conectado” e que os demais estados mantêm seus rótulos e ações.
- Executar os testes de integrações e a verificação de compilação.
- Conferir o cartão Microsoft em Configurações → Integrações quando houver sessão autorizada disponível; se a sessão não permitir acessar a empresa afetada, registrar essa limitação e manter a verificação pelo teste renderizado.
