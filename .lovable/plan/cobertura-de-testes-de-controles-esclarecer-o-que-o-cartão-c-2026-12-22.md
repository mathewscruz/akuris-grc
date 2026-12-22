# Cobertura de testes de controles: esclarecer o que o cartão conta

## Limites

- Sem mudanças no banco, em dados reais, em permissões ou em integrações; sem publicação.
- Só textos e apresentação do cartão. Nenhuma regra de cálculo muda.
- Sem testes de regressão nesta rodada, a seu pedido; confiro pela compilação e pelos testes já existentes de métricas.

## O que foi confirmado (fatos)

- O cartão "Cobertura de testes" conta um controle como testado quando o **teste mais recente** dele tem resultado Eficaz, Parcialmente eficaz ou Ineficaz.
- "Não aplicável" não é um desses resultados. O controle fictício ficou fora por isso — a contagem 20 de 31 (65%) está de acordo com a regra atual.
- Não foi por ser rascunho: o cartão não olha o estado do teste (rascunho, submetido ou atestado). Rascunhos com resultado conclusivo contam.
- Não foi por estar inativo: o total (31) inclui controles inativos.
- A coluna da tabela ("1 • Não aplicável") mostra outra coisa: quantidade de testes registrados e o último resultado, qualquer que seja.
- O rótulo "Sem teste" do cartão hoje soma dois grupos diferentes: controles sem nenhum teste e controles cujo último teste foi "Não aplicável".

## Correções (só rótulos e apresentação)

1. Texto do cartão: de "20 de 31 avaliados" para "20 de 31 com resultado conclusivo", mantendo a efetividade.
2. Detalhamento do cartão em três partes, em vez de duas:
   - Testados (resultado conclusivo)
   - Último teste não aplicável
   - Sem teste
   A soma continua igual ao total; o percentual não muda.
3. Dica no cartão explicando em uma frase: conta o último teste de cada controle; "Não aplicável" não entra; rascunhos entram.
4. Textos em português e inglês.

## Dúvidas de regra (não altero sem a sua decisão)

- **Rascunhos:** o cartão conta testes em rascunho, enquanto a eficácia usada nos riscos só considera testes atestados. Devem seguir o mesmo critério?
- **Controles inativos:** entram no total do cartão. Devem sair do denominador?
- **Último teste "Não aplicável":** um controle já testado com resultado conclusivo deixa de contar como testado se o teste seguinte for "Não aplicável". É o comportamento desejado?

## Fora deste plano

- Os 14 formulários que podem mostrar o "branco ao fechar" e as pendências de banco da rodada anterior continuam aguardando sua decisão.

## Detalhes técnicos

- `src/lib/metrics/controles.ts`: `efetividadeControles` passa a devolver também `controlesComUltimoNaoAplicavel` (últimos testes com resultado `indefinido`), sem mudar `controlesTestados` nem `percentual`.
- `src/hooks/useControlesStats.tsx`: expõe o novo número.
- `src/components/governanca/ControlesContent.tsx`: `hint`, `breakdown` e dica do item `efetividade`.
- `src/i18n/modules/cards-kpi.ts` e `experience.ts`: `coberturaComEfetividade`, novo rótulo do terceiro grupo e da dica (pt/en).
