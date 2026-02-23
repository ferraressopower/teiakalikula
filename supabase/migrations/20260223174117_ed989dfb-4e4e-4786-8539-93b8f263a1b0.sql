
-- Drop the old constraint if it exists, then add the new one
DO $$
BEGIN
  -- Try to drop the constraint
  BEGIN
    ALTER TABLE public.admin_automation_actions
      DROP CONSTRAINT admin_automation_actions_action_type_check;
  EXCEPTION WHEN undefined_object THEN
    -- Constraint doesn't exist, that's fine
    NULL;
  END;
END $$;

ALTER TABLE public.admin_automation_actions
  ADD CONSTRAINT admin_automation_actions_action_type_check
  CHECK (action_type = ANY (ARRAY['webhook','notification','add_to_group','send_email']));
