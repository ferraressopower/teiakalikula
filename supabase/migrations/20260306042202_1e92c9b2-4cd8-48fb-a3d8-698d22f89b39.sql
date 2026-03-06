
-- Reschedule ferraressopower@gmail.com: push each pending email 1 day forward
-- Email 4: 06/03 -> 07/03
UPDATE admin_scheduled_actions 
SET scheduled_for = '2026-03-07 06:40:01.489+00'
WHERE id = '4cd0e5cb-65b5-4b1a-a400-1d1991a6cdf2' AND status = 'pending';

-- Email 5: 07/03 -> 08/03
UPDATE admin_scheduled_actions 
SET scheduled_for = '2026-03-08 06:40:01.517+00'
WHERE id = '604a4af8-3770-44c8-a8cf-5505b9a45ff8' AND status = 'pending';

-- Email 6: 08/03 -> 09/03
UPDATE admin_scheduled_actions 
SET scheduled_for = '2026-03-09 06:40:01.547+00'
WHERE id = '1e15b340-2d9d-4014-a397-261d4627b567' AND status = 'pending';

-- Email 7: 09/03 -> 10/03
UPDATE admin_scheduled_actions 
SET scheduled_for = '2026-03-10 06:40:01.581+00'
WHERE id = 'c5630b23-325b-49a6-b46c-e8d2196654aa' AND status = 'pending';
