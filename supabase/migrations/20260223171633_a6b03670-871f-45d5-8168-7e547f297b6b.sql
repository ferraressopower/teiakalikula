
SELECT cron.schedule(
  'process-scheduled-actions',
  '* * * * *',
  $$
  SELECT net.http_post(
    url := 'https://qyghtfqhrypglxyvbydz.supabase.co/functions/v1/process-scheduled-actions',
    headers := '{"Content-Type": "application/json", "Authorization": "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InF5Z2h0ZnFocnlwZ2x4eXZieWR6Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTM5NjI2NjgsImV4cCI6MjA2OTUzODY2OH0.UTu6oNJjyNsHI4ihaNnLOI9fuSrOKlgjRIw22TUnLxE"}'::jsonb,
    body := '{}'::jsonb
  ) AS request_id;
  $$
);
