-- 1) Pausa todas as automações ativas que possuem ação de envio de email
UPDATE public.admin_automations
SET is_active = false, updated_at = now()
WHERE is_active = true
  AND id IN (
    SELECT DISTINCT automation_id
    FROM public.admin_automation_actions
    WHERE action_type = 'send_email'
  );

-- 2) Cancela todas as ações agendadas pendentes (incluindo emails)
UPDATE public.admin_scheduled_actions
SET status = 'cancelled',
    error_message = 'Cancelled by admin - bulk pause',
    processed_at = now()
WHERE status = 'pending';