-- Add is_free column to courses table
ALTER TABLE courses ADD COLUMN is_free BOOLEAN NOT NULL DEFAULT false;