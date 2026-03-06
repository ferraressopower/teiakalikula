

## Plano: 1 ponto por acerto no quiz + exibir acertos no resultado

### Situacao atual

- A funcao `award_quiz_xp_bonus` so da pontos quando o usuario acerta **100%** do quiz
- Pontuacao atual: 1/2/3 pontos baseado na dificuldade (facil/medio/dificil), apenas com score perfeito
- A tela de resultado ja mostra acertos/erros/tempo, mas os pontos nao refletem o numero de acertos

### Mudancas necessarias

**1. Alterar a funcao `award_quiz_xp_bonus` no banco (migration SQL)**

Remover a restricao de "100% score" e mudar a logica para: `bonus_xp = correct_answers` (1 ponto por acerto). A funcao recebe `p_score` mas precisa tambem receber `correct_answers`, ou calcular a partir do trigger que ja tem acesso a `NEW.correct_answers`.

Abordagem: alterar o trigger `update_quiz_stats` para passar `NEW.correct_answers` diretamente como bonus, em vez de chamar a funcao complexa. Ou simplificar a funcao para aceitar correct_answers.

```sql
CREATE OR REPLACE FUNCTION public.award_quiz_xp_bonus(
  p_user_id uuid, p_quiz_id uuid, p_score integer, p_difficulty text, p_correct_answers integer DEFAULT 0
) RETURNS integer
AS $$
BEGIN
  INSERT INTO public.quiz_xp_bonuses (user_id, quiz_id, bonus_xp, difficulty, score)
  VALUES (p_user_id, p_quiz_id, p_correct_answers, p_difficulty, p_score)
  ON CONFLICT DO NOTHING;
  RETURN p_correct_answers;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
```

**2. Alterar o trigger `update_quiz_stats` para passar `correct_answers`**

```sql
bonus_xp := public.award_quiz_xp_bonus(
  NEW.user_id, NEW.quiz_id, NEW.score, NEW.difficulty, NEW.correct_answers
);
```

**3. Atualizar a tela de resultado do quiz (QuizExecutionModal.tsx)**

A tela ja mostra acertos, erros e tempo. Adicionar uma linha mostrando os pontos ganhos: "{correctAnswers} pontos adicionados ao ranking".

### Arquivos afetados

- Nova migration SQL (funcao + trigger)
- `src/components/modals/QuizExecutionModal.tsx` — adicionar mensagem de pontos ganhos

### O que NAO muda

- Logica do ranking (`useRealRanking.ts`) ja soma `bonus_xp` de `quiz_xp_bonuses` — continua funcionando
- Logica de nivel (`useRealUserLevel.ts`) — idem
- Conquistas — nao afetadas
- Nenhuma outra UI

