-- Create sample groups for testing (without conflict resolution first)
INSERT INTO groups (id, name, description, created_by) 
SELECT '11111111-1111-1111-1111-111111111111', 'Teste Grupo 1', 'Grupo de teste para desenvolvimento', '7c79d591-72e2-435b-8902-b36d366274b4'
WHERE NOT EXISTS (SELECT 1 FROM groups WHERE id = '11111111-1111-1111-1111-111111111111');

INSERT INTO groups (id, name, description, created_by) 
SELECT '22222222-2222-2222-2222-222222222222', 'Teste Grupo 2', 'Segundo grupo de teste', '7c79d591-72e2-435b-8902-b36d366274b4'
WHERE NOT EXISTS (SELECT 1 FROM groups WHERE id = '22222222-2222-2222-2222-222222222222');

-- Add unique constraint to group_members if not exists
DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'group_members_unique') THEN
        ALTER TABLE group_members ADD CONSTRAINT group_members_unique UNIQUE (group_id, user_id);
    END IF;
END $$;

-- Create sample group memberships
INSERT INTO group_members (group_id, user_id, role) 
SELECT '11111111-1111-1111-1111-111111111111', '7c79d591-72e2-435b-8902-b36d366274b4', 'admin'
WHERE NOT EXISTS (SELECT 1 FROM group_members WHERE group_id = '11111111-1111-1111-1111-111111111111' AND user_id = '7c79d591-72e2-435b-8902-b36d366274b4');

INSERT INTO group_members (group_id, user_id, role) 
SELECT '22222222-2222-2222-2222-222222222222', '7c79d591-72e2-435b-8902-b36d366274b4', 'member'
WHERE NOT EXISTS (SELECT 1 FROM group_members WHERE group_id = '22222222-2222-2222-2222-222222222222' AND user_id = '7c79d591-72e2-435b-8902-b36d366274b4');

-- Drop and recreate RLS policies for posts with better debugging
DROP POLICY IF EXISTS "Users can create their own posts" ON posts;

CREATE POLICY "Users can create their own posts" ON posts
FOR INSERT WITH CHECK (
  auth.uid() IS NOT NULL AND auth.uid() = user_id
);

-- Ensure RLS is enabled
ALTER TABLE posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE groups ENABLE ROW LEVEL SECURITY;
ALTER TABLE group_members ENABLE ROW LEVEL SECURITY;

-- Drop existing policies first
DROP POLICY IF EXISTS "Groups are viewable by everyone" ON groups;
DROP POLICY IF EXISTS "Users can create groups" ON groups;
DROP POLICY IF EXISTS "Group members are viewable by everyone" ON group_members;
DROP POLICY IF EXISTS "Users can join groups" ON group_members;

-- Create RLS policies for groups
CREATE POLICY "Groups are viewable by everyone" ON groups
FOR SELECT USING (true);

CREATE POLICY "Users can create groups" ON groups
FOR INSERT WITH CHECK (auth.uid() = created_by);

-- Create RLS policies for group_members
CREATE POLICY "Group members are viewable by everyone" ON group_members
FOR SELECT USING (true);

CREATE POLICY "Users can join groups" ON group_members
FOR INSERT WITH CHECK (auth.uid() = user_id);