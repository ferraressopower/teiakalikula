

## Adicionar +20 pontos por convite confirmado

### O que sera feito

Modificar a funcao de banco de dados `increment_invite_signups` para, alem de incrementar `total_cadastros`, tambem inserir 20 pontos na tabela `quiz_xp_bonuses` para o usuario que convidou. Isso reutiliza exatamente o mesmo mecanismo ja usado para pontos de quiz, trocas e descobertas.

### Por que funciona sem alterar nada existente

O ranking atual (`useRealRanking.ts`) ja soma todos os registros da tabela `quiz_xp_bonuses` para calcular pontos. Ao inserir nessa tabela com `difficulty = 'convite'`, os pontos serao automaticamente contabilizados no ranking sem nenhuma alteracao de codigo frontend.

### Alteracao necessaria

**Migracao SQL** -- Substituir a funcao `increment_invite_signups`:

```sql
CREATE OR REPLACE FUNCTION public.increment_invite_signups(p_slug text)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_user_id uuid;
BEGIN
  -- Incrementa cadastros e obtem o user_id do convidador
  UPDATE public.convites
  SET total_cadastros = total_cadastros + 1
  WHERE slug = p_slug
  RETURNING user_id INTO v_user_id;

  -- Se encontrou o convite, premia o convidador com 20 pontos
  IF v_user_id IS NOT NULL THEN
    INSERT INTO public.quiz_xp_bonuses (user_id, bonus_xp, quiz_id, score, difficulty)
    VALUES (v_user_id, 20, gen_random_uuid(), 100, 'convite');
  END IF;
END;
$$;
```

### Como garante idempotencia

O `increment_invite_signups` so e chamado uma vez no fluxo de cadastro (`Auth.tsx` linha 145), e logo apos a chamada o `invite_ref` e removido do `localStorage` (linha 149). Isso impede chamadas duplicadas. Cada cadastro gera exatamente 1 insercao de bonus.

### O que NAO sera alterado

- Nenhum arquivo frontend sera modificado
- Nenhuma logica de ranking, niveis, quiz ou conquistas sera tocada
- Nenhum layout sera alterado
- Apenas a funcao SQL do banco sera atualizada

### Resultado

Usuarios que trouxerem novos membros ganharao +20 pontos por cadastro confirmado, subindo automaticamente no ranking existente.

