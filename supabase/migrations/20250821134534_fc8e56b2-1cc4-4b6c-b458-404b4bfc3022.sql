
-- Criar função de busca global que consulta múltiplas tabelas
CREATE OR REPLACE FUNCTION public.global_search(search_term text)
RETURNS TABLE (
  type text,
  id uuid,
  title text,
  content text,
  avatar_url text,
  created_at timestamp with time zone,
  user_id uuid,
  group_id uuid,
  display_name text
)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  RETURN QUERY
  -- Busca em posts
  SELECT 
    'post'::text as type,
    p.id,
    COALESCE(p.content_text, '')::text as title,
    p.content_text as content,
    pr.avatar_url,
    p.created_at,
    p.user_id,
    p.group_id,
    pr.display_name
  FROM posts p
  LEFT JOIN profiles pr ON p.user_id = pr.user_id
  WHERE p.content_text ILIKE '%' || search_term || '%'
    OR pr.display_name ILIKE '%' || search_term || '%'
  
  UNION ALL
  
  -- Busca em comentários
  SELECT 
    'comment'::text as type,
    c.id,
    COALESCE(c.content, '')::text as title,
    c.content,
    pr.avatar_url,
    c.created_at,
    c.user_id,
    p.group_id,
    pr.display_name
  FROM post_comments c
  LEFT JOIN profiles pr ON c.user_id = pr.user_id
  LEFT JOIN posts p ON c.post_id = p.id
  WHERE c.content ILIKE '%' || search_term || '%'
    OR pr.display_name ILIKE '%' || search_term || '%'
  
  UNION ALL
  
  -- Busca em grupos
  SELECT 
    'group'::text as type,
    g.id,
    g.name as title,
    COALESCE(g.description, '') as content,
    g.icon as avatar_url,
    g.created_at,
    g.created_by as user_id,
    NULL::uuid as group_id,
    pr.display_name
  FROM groups g
  LEFT JOIN profiles pr ON g.created_by = pr.user_id
  WHERE g.name ILIKE '%' || search_term || '%'
    OR g.description ILIKE '%' || search_term || '%'
  
  UNION ALL
  
  -- Busca em usuários
  SELECT 
    'user'::text as type,
    pr.id,
    pr.display_name as title,
    COALESCE(pr.bio, '') as content,
    pr.avatar_url,
    pr.created_at,
    pr.user_id,
    NULL::uuid as group_id,
    pr.display_name
  FROM profiles pr
  WHERE pr.display_name ILIKE '%' || search_term || '%'
    OR pr.bio ILIKE '%' || search_term || '%'
  
  ORDER BY created_at DESC
  LIMIT 50;
END;
$$;

-- Garantir que a função seja acessível para usuários autenticados
GRANT EXECUTE ON FUNCTION public.global_search TO authenticated;
