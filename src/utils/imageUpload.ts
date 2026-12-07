import { supabase } from '../lib/supabase';

const BUCKET_NAME = 'product-images';

/**
 * Resizes and compresses an image file in the browser before uploading
 * so product pages load fast on mobile and use minimal storage quota.
 */
const compressImageToWebP = (file: File, maxWidth = 900, quality = 0.82): Promise<Blob> =>
  new Promise((resolve, reject) => {
    const img = new Image();
    const objectUrl = URL.createObjectURL(file);

    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      const scale = img.width > maxWidth ? maxWidth / img.width : 1;
      const width = Math.round(img.width * scale);
      const height = Math.round(img.height * scale);

      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(file);
        return;
      }

      ctx.drawImage(img, 0, 0, width, height);
      canvas.toBlob(
        (blob) => {
          if (blob) resolve(blob);
          else resolve(file);
        },
        'image/webp',
        quality
      );
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('Could not read image file.'));
    };

    img.src = objectUrl;
  });

/**
 * Uploads a product image to Supabase Storage and returns its public CDN URL.
 */
export const uploadProductImage = async (
  file: File,
  folder = 'products'
): Promise<string> => {
  const compressedBlob = await compressImageToWebP(file);
  const safeBase = file.name
    .replace(/\.[^/.]+$/, '')
    .toLowerCase()
    .replace(/[^a-z0-9-_]/g, '-')
    .slice(0, 40);

  const filePath = `${folder}/${Date.now()}-${Math.random()
    .toString(36)
    .slice(2, 7)}-${safeBase || 'item'}.webp`;

  const { error: uploadError } = await supabase.storage
    .from(BUCKET_NAME)
    .upload(filePath, compressedBlob, {
      cacheControl: '31536000',
      contentType: 'image/webp',
      upsert: false
    });

  if (uploadError) {
    throw new Error(`Image upload failed: ${uploadError.message}`);
  }

  const { data } = supabase.storage.from(BUCKET_NAME).getPublicUrl(filePath);
  return data.publicUrl;
};
