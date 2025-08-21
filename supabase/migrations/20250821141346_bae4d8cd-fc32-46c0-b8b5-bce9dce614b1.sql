-- Create events table
CREATE TABLE public.events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text NOT NULL,
  date_time timestamp with time zone NOT NULL,
  location text NOT NULL,
  max_participants integer DEFAULT NULL,
  created_by uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now(),
  cover_image text DEFAULT NULL,
  requirements text DEFAULT NULL,
  details jsonb DEFAULT NULL,
  speaker text DEFAULT NULL,
  slug text UNIQUE NOT NULL
);

-- Create event registrations table
CREATE TABLE public.event_registrations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id uuid NOT NULL REFERENCES public.events(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  registered_at timestamp with time zone DEFAULT now(),
  UNIQUE(event_id, user_id)
);

-- Enable RLS
ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.event_registrations ENABLE ROW LEVEL SECURITY;

-- RLS Policies for events
CREATE POLICY "Events are viewable by everyone"
ON public.events
FOR SELECT
USING (true);

CREATE POLICY "Only admins can create events"
ON public.events
FOR INSERT
WITH CHECK (
  auth.uid() = created_by AND
  (SELECT role FROM public.profiles WHERE user_id = auth.uid()) = 'admin'
);

CREATE POLICY "Only admins can update events"
ON public.events
FOR UPDATE
USING (
  (SELECT role FROM public.profiles WHERE user_id = auth.uid()) = 'admin'
);

CREATE POLICY "Only admins can delete events"
ON public.events
FOR DELETE
USING (
  (SELECT role FROM public.profiles WHERE user_id = auth.uid()) = 'admin'
);

-- RLS Policies for event registrations
CREATE POLICY "Event registrations are viewable by everyone"
ON public.event_registrations
FOR SELECT
USING (true);

CREATE POLICY "Users can register for events"
ON public.event_registrations
FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can unregister from events"
ON public.event_registrations
FOR DELETE
USING (auth.uid() = user_id);

-- Add triggers for timestamp updates
CREATE TRIGGER update_events_updated_at
  BEFORE UPDATE ON public.events
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Enable realtime for events and registrations
ALTER TABLE public.events REPLICA IDENTITY FULL;
ALTER TABLE public.event_registrations REPLICA IDENTITY FULL;