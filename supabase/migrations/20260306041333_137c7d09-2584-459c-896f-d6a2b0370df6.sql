-- Reschedule pending actions for ferraressopower@gmail.com in "Boas Vindas Teia" funnel
-- Email 3: should be day 3 from trigger (03/05 06:40 UTC)
UPDATE admin_scheduled_actions 
SET scheduled_for = '2026-03-05 06:40:01.445+00'
WHERE id = '69f8721f-abf9-4049-8966-cc4aabae9000' AND status = 'pending';

-- Email 4: day 4 (03/06 06:40 UTC)
UPDATE admin_scheduled_actions 
SET scheduled_for = '2026-03-06 06:40:01.489+00'
WHERE id = '4cd0e5cb-65b5-4b1a-a400-1d1991a6cdf2' AND status = 'pending';

-- Email 5: day 5 (03/07 06:40 UTC)
UPDATE admin_scheduled_actions 
SET scheduled_for = '2026-03-07 06:40:01.517+00'
WHERE id = '604a4af8-3770-44c8-a8cf-5505b9a45ff8' AND status = 'pending';

-- Email 6: day 6 (03/08 06:40 UTC)
UPDATE admin_scheduled_actions 
SET scheduled_for = '2026-03-08 06:40:01.547+00'
WHERE id = '1e15b340-2d9d-4014-a397-261d4627b567' AND status = 'pending';

-- Email 7: day 7 (03/09 06:40 UTC)
UPDATE admin_scheduled_actions 
SET scheduled_for = '2026-03-09 06:40:01.581+00'
WHERE id = 'c5630b23-325b-49a6-b46c-e8d2196654aa' AND status = 'pending';

-- Also update the corresponding pending logs
UPDATE admin_automation_logs 
SET error_message = 'Agendado para 2026-03-05 06:40:01.445+00 (reagendado)'
WHERE automation_id = 'e8e95bcf-d25b-4a5d-98db-0931f602ace9' 
AND status = 'pending'
AND payload::text LIKE '%ferraressopower%'
AND error_message LIKE '%2026-03-06%';

UPDATE admin_automation_logs 
SET error_message = 'Agendado para 2026-03-06 06:40:01.489+00 (reagendado)'
WHERE automation_id = 'e8e95bcf-d25b-4a5d-98db-0931f602ace9' 
AND status = 'pending'
AND payload::text LIKE '%ferraressopower%'
AND error_message LIKE '%2026-03-09%';

UPDATE admin_automation_logs 
SET error_message = 'Agendado para 2026-03-07 06:40:01.517+00 (reagendado)'
WHERE automation_id = 'e8e95bcf-d25b-4a5d-98db-0931f602ace9' 
AND status = 'pending'
AND payload::text LIKE '%ferraressopower%'
AND error_message LIKE '%2026-03-13%';

UPDATE admin_automation_logs 
SET error_message = 'Agendado para 2026-03-08 06:40:01.547+00 (reagendado)'
WHERE automation_id = 'e8e95bcf-d25b-4a5d-98db-0931f602ace9' 
AND status = 'pending'
AND payload::text LIKE '%ferraressopower%'
AND error_message LIKE '%2026-03-18%';

UPDATE admin_automation_logs 
SET error_message = 'Agendado para 2026-03-09 06:40:01.581+00 (reagendado)'
WHERE automation_id = 'e8e95bcf-d25b-4a5d-98db-0931f602ace9' 
AND status = 'pending'
AND payload::text LIKE '%ferraressopower%'
AND error_message LIKE '%2026-03-24%';