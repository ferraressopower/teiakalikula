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