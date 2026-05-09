
-- Garden catalog (admin-managed)
CREATE TABLE public.garden_plants_catalog (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  image_url text,
  icon text,
  harvest_days integer NOT NULL DEFAULT 30,
  description text,
  is_active boolean NOT NULL DEFAULT true,
  display_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.garden_plants_catalog ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can view active plants" ON public.garden_plants_catalog FOR SELECT USING (is_active = true OR has_role(auth.uid(),'admin'::admin_app_role));
CREATE POLICY "Admins manage plants" ON public.garden_plants_catalog FOR ALL USING (has_role(auth.uid(),'admin'::admin_app_role)) WITH CHECK (has_role(auth.uid(),'admin'::admin_app_role));

-- Combinations
CREATE TABLE public.garden_plant_combinations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  plant_a_id uuid NOT NULL REFERENCES public.garden_plants_catalog(id) ON DELETE CASCADE,
  plant_b_id uuid NOT NULL REFERENCES public.garden_plants_catalog(id) ON DELETE CASCADE,
  combination_type text NOT NULL CHECK (combination_type IN ('positive','negative')),
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(plant_a_id, plant_b_id, combination_type)
);
ALTER TABLE public.garden_plant_combinations ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Authenticated read combinations" ON public.garden_plant_combinations FOR SELECT TO authenticated USING (true);
CREATE POLICY "Admins manage combinations" ON public.garden_plant_combinations FOR ALL USING (has_role(auth.uid(),'admin'::admin_app_role)) WITH CHECK (has_role(auth.uid(),'admin'::admin_app_role));

-- Messages
CREATE TABLE public.garden_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  category text NOT NULL,
  message_text text NOT NULL,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.garden_messages ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Authenticated read messages" ON public.garden_messages FOR SELECT TO authenticated USING (is_active = true OR has_role(auth.uid(),'admin'::admin_app_role));
CREATE POLICY "Admins manage messages" ON public.garden_messages FOR ALL USING (has_role(auth.uid(),'admin'::admin_app_role)) WITH CHECK (has_role(auth.uid(),'admin'::admin_app_role));

-- Settings (key/value)
CREATE TABLE public.garden_settings (
  key text PRIMARY KEY,
  value jsonb NOT NULL DEFAULT '{}'::jsonb,
  updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.garden_settings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Authenticated read settings" ON public.garden_settings FOR SELECT TO authenticated USING (true);
CREATE POLICY "Admins manage settings" ON public.garden_settings FOR ALL USING (has_role(auth.uid(),'admin'::admin_app_role)) WITH CHECK (has_role(auth.uid(),'admin'::admin_app_role));

INSERT INTO public.garden_settings (key, value) VALUES
  ('diversity_threshold', '{"value": 4}'::jsonb),
  ('compost_decay_per_day', '{"value": 3}'::jsonb),
  ('compost_feed_increment', '{"value": 10}'::jsonb),
  ('initial_grid_size', '{"cols": 4, "rows": 4}'::jsonb);

-- User gardens
CREATE TABLE public.user_gardens (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL UNIQUE,
  grid_cols integer NOT NULL DEFAULT 4,
  grid_rows integer NOT NULL DEFAULT 4,
  compost_level integer NOT NULL DEFAULT 50,
  compost_last_fed_at timestamptz,
  compost_last_decay_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.user_gardens ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage own garden" ON public.user_gardens FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- Cells
CREATE TABLE public.user_garden_cells (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  garden_id uuid NOT NULL REFERENCES public.user_gardens(id) ON DELETE CASCADE,
  user_id uuid NOT NULL,
  position_x integer NOT NULL,
  position_y integer NOT NULL,
  plant_id uuid REFERENCES public.garden_plants_catalog(id) ON DELETE SET NULL,
  planted_at timestamptz,
  harvested_at timestamptz,
  notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(garden_id, position_x, position_y)
);
ALTER TABLE public.user_garden_cells ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage own cells" ON public.user_garden_cells FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- Compost log
CREATE TABLE public.user_garden_compost_log (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  garden_id uuid NOT NULL REFERENCES public.user_gardens(id) ON DELETE CASCADE,
  user_id uuid NOT NULL,
  fed_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.user_garden_compost_log ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users view own compost log" ON public.user_garden_compost_log FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users insert own compost log" ON public.user_garden_compost_log FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Achievements
CREATE TABLE public.user_garden_achievements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  achievement_key text NOT NULL,
  unlocked_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(user_id, achievement_key)
);
ALTER TABLE public.user_garden_achievements ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users view own garden achievements" ON public.user_garden_achievements FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users insert own garden achievements" ON public.user_garden_achievements FOR INSERT WITH CHECK (auth.uid() = user_id);

-- updated_at triggers
CREATE TRIGGER trg_garden_plants_updated BEFORE UPDATE ON public.garden_plants_catalog FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER trg_user_gardens_updated BEFORE UPDATE ON public.user_gardens FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER trg_user_garden_cells_updated BEFORE UPDATE ON public.user_garden_cells FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Helper function: feed compost (atomic)
CREATE OR REPLACE FUNCTION public.feed_compost(p_garden_id uuid)
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user uuid := auth.uid();
  v_increment integer;
  v_new_level integer;
  v_garden_user uuid;
BEGIN
  SELECT user_id INTO v_garden_user FROM public.user_gardens WHERE id = p_garden_id;
  IF v_garden_user IS NULL OR v_garden_user <> v_user THEN
    RAISE EXCEPTION 'Not authorized';
  END IF;

  SELECT (value->>'value')::int INTO v_increment FROM public.garden_settings WHERE key = 'compost_feed_increment';
  IF v_increment IS NULL THEN v_increment := 10; END IF;

  UPDATE public.user_gardens
  SET compost_level = LEAST(100, compost_level + v_increment),
      compost_last_fed_at = now(),
      compost_last_decay_at = now()
  WHERE id = p_garden_id
  RETURNING compost_level INTO v_new_level;

  INSERT INTO public.user_garden_compost_log (garden_id, user_id) VALUES (p_garden_id, v_user);

  RETURN v_new_level;
END;
$$;
