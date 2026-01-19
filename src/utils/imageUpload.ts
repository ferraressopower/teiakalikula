import { supabase } from '@/integrations/supabase/client';

export interface ImageDimensions {
  width: number;
  height: number;
}

/**
 * Resize an image to target dimensions maintaining aspect ratio and center crop
 */
async function resizeImage(
  file: File,
  targetWidth: number,
  targetHeight: number,
  quality: number = 0.9
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');

    if (!ctx) {
      reject(new Error('Could not get canvas context'));
      return;
    }

    img.onload = () => {
      // Set canvas dimensions
      canvas.width = targetWidth;
      canvas.height = targetHeight;

      // Calculate crop dimensions to maintain aspect ratio
      const targetRatio = targetWidth / targetHeight;
      const imgRatio = img.width / img.height;

      let sx = 0, sy = 0, sWidth = img.width, sHeight = img.height;

      if (imgRatio > targetRatio) {
        // Image is wider - crop width
        sWidth = img.height * targetRatio;
        sx = (img.width - sWidth) / 2;
      } else {
        // Image is taller - crop height
        sHeight = img.width / targetRatio;
        sy = (img.height - sHeight) / 2;
      }

      // Draw resized and cropped image
      ctx.drawImage(img, sx, sy, sWidth, sHeight, 0, 0, targetWidth, targetHeight);

      canvas.toBlob(
        (blob) => {
          if (blob) {
            resolve(blob);
          } else {
            reject(new Error('Could not create blob'));
          }
        },
        'image/jpeg',
        quality
      );
    };

    img.onerror = () => reject(new Error('Failed to load image'));
    img.src = URL.createObjectURL(file);
  });
}

/**
 * Upload an image to Supabase Storage with automatic resizing
 */
export async function uploadResizedImage(
  file: File,
  folder: 'banners' | 'courses',
  targetWidth: number,
  targetHeight: number
): Promise<string | null> {
  try {
    // Resize the image
    const resizedBlob = await resizeImage(file, targetWidth, targetHeight);

    // Generate unique filename
    const timestamp = Date.now();
    const randomId = Math.random().toString(36).substring(2, 9);
    const filename = `${folder}/${timestamp}-${randomId}.jpg`;

    // Upload to Supabase Storage
    const { data, error } = await supabase.storage
      .from('member_content')
      .upload(filename, resizedBlob, {
        contentType: 'image/jpeg',
        upsert: false
      });

    if (error) {
      console.error('Upload error:', error);
      return null;
    }

    // Get public URL
    const { data: urlData } = supabase.storage
      .from('member_content')
      .getPublicUrl(data.path);

    return urlData.publicUrl;
  } catch (error) {
    console.error('Error processing image:', error);
    return null;
  }
}

// Predefined dimensions
export const BANNER_DIMENSIONS: ImageDimensions = { width: 1920, height: 400 };
export const COURSE_DIMENSIONS: ImageDimensions = { width: 800, height: 450 };
