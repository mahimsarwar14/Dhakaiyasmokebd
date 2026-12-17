import { uploadProductImage, isValidImageSource } from '../../utils/imageUpload';
import { supabase } from '../lib/supabase';

const BUCKET = 'product-images';

export function isValidImageSource(src: unknown): src is string {
  if (typeof src !== 'string') return false;
  const trimmed = src.trim();
  if (!trimmed) return false;
  return (
    trimmed.startsWith('http://') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('data:image/') ||
    trimmed.startsWith('/')
  );
}

function dataUrlToBlob(dataUrl: string): Blob {
  const [header, base64Data] = dataUrl.split(',');
  const mimeMatch = header?.match(/data:([^;]+);base64/);
  const mimeType = mimeMatch?.[1] || 'image/webp';
  const binaryString = atob(base64Data || '');
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return new Blob([bytes], { type: mimeType });
}

export async function compressToWebP(
  source: File | Blob | string,
  maxDimension = 900,
  quality = 0.82
): Promise<Blob> {
  const normalizedSource: File | Blob | string =
    typeof source === 'string' && source.startsWith('data:image/')
      ? dataUrlToBlob(source)
      : source;

  const img = new Image();
  if (typeof normalizedSource === 'string') {
    img.crossOrigin = 'anonymous';
  }

  const objectUrl =
    typeof normalizedSource === 'string'
      ? normalizedSource
      : URL.createObjectURL(normalizedSource);

  try {
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error('Failed to decode image'));
      img.src = objectUrl;
    });

    let { width, height } = img;
    if (width > maxDimension || height > maxDimension) {
      if (width >= height) {
        height = Math.round((height * maxDimension) / width);
        width = maxDimension;
      } else {
        width = Math.round((width * maxDimension) / height);
        height = maxDimension;
      }
    }

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas unavailable');

    ctx.drawImage(img, 0, 0, width, height);

    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, 'image/webp', quality)
    );
    if (!blob) throw new Error('Image compression failed');
    return blob;
  } finally {
    if (typeof normalizedSource !== 'string') {
      URL.revokeObjectURL(objectUrl);
    }
  }
}

export async function uploadProductImage(
  fileOrDataUrl: File | Blob | string,
  folder = 'products',
  maxDimension = 900,
  quality = 0.82
): Promise<string> {
  if (
    typeof fileOrDataUrl === 'string' &&
    (fileOrDataUrl.startsWith('https://') || fileOrDataUrl.startsWith('http://'))
  ) {
    return fileOrDataUrl;
  }

  const webpBlob = await compressToWebP(fileOrDataUrl, maxDimension, quality);
  const contentType = webpBlob.type || 'image/webp';
  const ext = contentType.includes('webp') ? 'webp' : contentType.includes('png') ? 'png' : 'jpg';
  const fileName = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;

  const uploadResult = await supabase.storage
    .from(BUCKET)
    .upload(fileName, webpBlob, {
      contentType,
      cacheControl: '31536000',
      upsert: true,
    });

  if (uploadResult.error) {
    throw new Error(`Image upload failed: ${uploadResult.error.message}`);
  }

  const publicUrlResult = supabase.storage.from(BUCKET).getPublicUrl(fileName);
  return publicUrlResult.data.publicUrl;
}

/**
 * Replaces base64 conversion with direct WebP compression + Storage upload,
 * returning a hosted URL instead of a `data:image/...` string.
 */
export async function compressImageFileToUrl(
  file: File | Blob,
  folder = 'products',
  maxDimension = 900,
  quality = 0.82
): Promise<string> {
  return uploadProductImage(file, folder, maxDimension, quality);
}
