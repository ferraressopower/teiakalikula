
-- Create course_phases table
CREATE TABLE public.course_phases (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  display_order integer NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.course_phases ENABLE ROW LEVEL SECURITY;

-- Anyone can view active phases
CREATE POLICY "Anyone can view active phases"
  ON public.course_phases FOR SELECT USING (is_active = true);

-- Admins can manage phases
CREATE POLICY "Admins can manage phases"
  ON public.course_phases FOR ALL
  USING (EXISTS (
    SELECT 1 FROM profiles
    WHERE profiles.user_id = auth.uid() AND profiles.role = 'admin'::user_role
  ));

-- Add updated_at trigger
CREATE TRIGGER update_course_phases_updated_at
  BEFORE UPDATE ON public.course_phases
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Add phase_id column to courses
ALTER TABLE public.courses ADD COLUMN phase_id uuid REFERENCES public.course_phases(id);

-- Create default phase and migrate existing courses
DO $$
DECLARE
  default_phase_id uuid;
BEGIN
  INSERT INTO public.course_phases (title, display_order)
  VALUES ('Cursos Disponíveis', 1)
  RETURNING id INTO default_phase_id;

  UPDATE public.courses SET phase_id = default_phase_id;
END $$;
