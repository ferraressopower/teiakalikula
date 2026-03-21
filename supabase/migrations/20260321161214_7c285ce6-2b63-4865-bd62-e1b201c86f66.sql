
-- Repair: re-queue the next email for stuck users in automation e8e95bcf
-- These users completed their old pre-scheduled sequence but never got the new emails
-- The chain scheduling will take over from here and schedule subsequent emails automatically
INSERT INTO admin_scheduled_actions (automation_id, action_type, action_config, user_id, trigger_event, payload, scheduled_for, status)
SELECT 
    'e8e95bcf-d25b-4a5d-98db-0931f602ace9',
    aa.action_type,
    aa.config,
    u.user_id,
    u.trigger_event,
    jsonb_build_object(
        'event', u.trigger_event,
        'user_id', u.user_id::text,
        'data', null::jsonb,
        '_action_id', aa.id::text,
        '_execution_order', aa.execution_order,
        '_cumulative_delay', 0
    ),
    now() + interval '5 minutes',
    'pending'
FROM (VALUES
    ('d01f415e-eba2-46ed-b626-1ab941713ee5'::uuid, 6, 'user_registered'::text),
    ('2ec7e619-e039-4bde-bcf9-dfe2f52596b5'::uuid, 6, 'user_registered'::text),
    ('5abda578-29e9-4156-a746-64650e466757'::uuid, 6, 'user_registered'::text),
    ('146666e0-e324-457c-94ba-f4ce05ef41a8'::uuid, 6, 'user_registered'::text),
    ('066a3d27-1b89-4102-a685-e3ef560d9b22'::uuid, 6, 'user_registered'::text),
    ('6485600f-0b12-4c6b-8c41-301de0b59c6c'::uuid, 6, 'user_registered'::text),
    ('eb650544-0b3b-4e32-95eb-858ef6e21bf0'::uuid, 6, 'user_registered'::text),
    ('becf9aa8-6c29-42e7-89f2-4a6110bb2b4d'::uuid, 6, 'user_registered'::text),
    ('422193e2-5d91-4385-81f8-94dada44a14a'::uuid, 6, 'user_registered'::text),
    ('ab2dc44c-354d-46a9-8f69-1ab2715aea4f'::uuid, 6, 'user_registered'::text),
    ('68a2de31-285e-40c0-9a7b-9d463546d61e'::uuid, 1, 'user_registered'::text),
    ('a8355667-fd88-494f-a90e-7318223e0d8b'::uuid, 1, 'user_registered'::text),
    ('f35ac0fe-2129-4c9a-8982-a127a86a08f2'::uuid, 1, 'user_registered'::text)
) AS u(user_id, next_order, trigger_event)
JOIN admin_automation_actions aa 
    ON aa.automation_id = 'e8e95bcf-d25b-4a5d-98db-0931f602ace9'
    AND aa.execution_order = u.next_order;
