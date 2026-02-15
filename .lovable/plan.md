

## Ocultar usuarios com 0 pontos do Ranking

O problema e que, apos zerar as pontuacoes no banco de dados, os usuarios com 0 pontos continuam aparecendo no ranking. A solucao e filtrar esses usuarios para que so aparecam no ranking aqueles que possuem pelo menos 1 ponto.

### O que sera feito

No arquivo `src/hooks/useRealRanking.ts`, sera adicionado um filtro para remover usuarios com 0 pontos antes de ordenar e exibir o ranking. Assim:

- Usuarios com 0 pontos nao aparecerao no Top 3 nem na Classificacao Completa
- Quando alguem comecar a ganhar pontos, aparecera automaticamente no ranking
- A mensagem "Nenhum ranking disponivel" sera exibida enquanto ninguem tiver pontos

### Detalhe tecnico

Adicionar `.filter(u => u.total_points > 0)` no array de usuarios antes da ordenacao, no hook `useRealRanking.ts` (aproximadamente linha 105). Nenhuma outra alteracao sera necessaria, pois a pagina de Ranking ja possui tratamento para quando nao ha usuarios (`hasUsers` / `!hasUsers`).

