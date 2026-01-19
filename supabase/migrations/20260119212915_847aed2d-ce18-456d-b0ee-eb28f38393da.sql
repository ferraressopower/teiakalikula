-- Add image_position column to member_banners table
ALTER TABLE public.member_banners 
ADD COLUMN image_position TEXT DEFAULT 'center 50%';