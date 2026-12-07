import { supabase, BOOTSTRAPPED_ADMIN_EMAIL } from '../lib/supabase';

const BUCKET_NAME = 'product-images';
const ADMIN_EMAIL = (BOOTSTRAPPED_ADMIN_EMAIL || 'mahimsarwar14@gmail.com')
  .trim()
  .toLowerCase();

export interface CompressImageOptions {
  maxWidth?: number;
  maxHeight?: number;
  quality?: number;
}

/**
 * Validates whether a string is a usable image URL, relative path, blob URL, or data URI.
 */
export const isValidImageSource = (src?: string | null): boolean => {
  if (typeof src !== 'string') return false;
  const trimmed = src.trim();
  if (!trimmed) return false;

  return (
    trimmed.startsWith('https://') ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('data:image/') ||
    trimmed.startsWith('blob:') ||
    trimmed.startsWith('/') ||
    trimmed.startsWith('./') ||
    trimmed.startsWith('../')
  );
};

const blobToDataUrl = (blob: Blob): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Failed to convert image to data URL.'));
      }
    };
    reader.onerror = () => reject(new Error('Failed to read image blob.'));
    reader.readAsDataURL(blob);
  });

const compressImageToBlob = (
  file: File,
  maxWidth = 900,
  maxHeight = 900,
  quality = 0.82
): Promise<Blob> =>
  new Promise((resolve, reject) => {
    const img = new Image();
    const objectUrl = URL.createObjectURL(file);

    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      const widthRatio = img.width > maxWidth ? maxWidth / img.width : 1;
      const heightRatio = img.height > maxHeight ? maxHeight / img.height : 1;
      const scale = Math.min(widthRatio, heightRatio, 1);

      const width = Math.max(1, Math.round(img.width * scale));
      const height = Math.max(1, Math.round(img.height * scale));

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
  folder = 'products',
  options?: CompressImageOptions
): Promise<string> => {
  const maxWidth = options?.maxWidth ?? 900;
  const maxHeight = options?.maxHeight ?? 900;
  const quality = options?.quality ?? 0.82;

  const compressedBlob = await compressImageToBlob(file, maxWidth, maxHeight, quality);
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

/**
 * Backwards-compatible image helper used across the storefront and admin panel.
 * - If signed in as the Store Owner, uploads to Supabase Storage and returns a short public URL.
 * - Otherwise (e.g. guest payment receipt upload), returns a compact compressed WebP Data URL.
 */
export const compressImageFileToDataUrl = async (
  file: File,
  optionsOrMaxWidth?: CompressImageOptions | number,
  qualityArg?: number
): Promise<string> => {
  const maxWidth =
    typeof optionsOrMaxWidth === 'number'
      ? optionsOrMaxWidth
      : optionsOrMaxWidth?.maxWidth ?? 900;
  const maxHeight =
    typeof optionsOrMaxWidth === 'object' && optionsOrMaxWidth?.maxHeight
      ? optionsOrMaxWidth.maxHeight
      : maxWidth;
  const quality =
    typeof optionsOrMaxWidth === 'number'
      ? qualityArg ?? 0.8
      : optionsOrMaxWidth?.quality ?? 0.8;

  try {
    const { data: sessionData } = await supabase.auth.getSession();
    const userEmail = (sessionData.session?.user?.email || '').trim().toLowerCase();

    if (userEmail && userEmail === ADMIN_EMAIL) {
      return await uploadProductImage(file, 'uploads', { maxWidth, maxHeight, quality });
    }
  } catch (err) {
    console.warn('Supabase Storage upload unavailable, falling back to compressed image:', err);
  }

  const compressedBlob = await compressImageToBlob(file, maxWidth, maxHeight, quality);
  return blobToDataUrl(compressedBlob);
};
