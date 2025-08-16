-- Create a dedicated bucket for group cover images
INSERT INTO storage.buckets (id, name, public) 
VALUES ('groups', 'groups', true);

-- Create RLS policies for group images bucket
CREATE POLICY "Public access to group images" 
ON storage.objects 
FOR SELECT 
USING (bucket_id = 'groups');

CREATE POLICY "Authenticated users can upload group images" 
ON storage.objects 
FOR INSERT 
WITH CHECK (bucket_id = 'groups' AND auth.uid() IS NOT NULL);

CREATE POLICY "Users can update group images they uploaded" 
ON storage.objects 
FOR UPDATE 
USING (bucket_id = 'groups' AND auth.uid()::text = owner);

CREATE POLICY "Users can delete group images they uploaded" 
ON storage.objects 
FOR DELETE 
USING (bucket_id = 'groups' AND auth.uid()::text = owner);