INSERT INTO public.platform_settings (key, value, description) VALUES
('feature_menu_member_area', '{"enabled": true}'::jsonb, 'Exibir menu Área de Membros'),
('feature_menu_groups', '{"enabled": true}'::jsonb, 'Exibir menu Espaços'),
('feature_menu_trending', '{"enabled": false}'::jsonb, 'Exibir menu Trending'),
('feature_menu_activity', '{"enabled": true}'::jsonb, 'Exibir menu Atividade'),
('feature_menu_learning', '{"enabled": true}'::jsonb, 'Exibir menu Aprendizado'),
('feature_menu_garden', '{"enabled": true}'::jsonb, 'Exibir menu Minha Horta'),
('feature_menu_ranking', '{"enabled": true}'::jsonb, 'Exibir menu Ranking'),
('feature_menu_saved', '{"enabled": true}'::jsonb, 'Exibir menu Salvos')
ON CONFLICT (key) DO NOTHING;