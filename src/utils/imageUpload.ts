/**
 * Compresses and converts an uploaded image File into a lightweight data URL
 * so product photos and store logos load fast and persist safely without
 * overflowing browser storage quotas.
 */
export async function compressImageFileToDataUrl(
  file: File,
  options?: { maxWidth?: number; maxHeight?: number; quality?: number }
): Promise<string> {
  const maxWidth = options?.maxWidth ?? 900;
  const maxHeight = options?.maxHeight ?? 900;
  const quality = options?.quality ?? 0.82;

  if (!file.type.startsWith('image/')) {
    throw new Error('Please choose a valid image file (PNG, JPG, WebP, or GIF).');
  }

  if (file.size > 15 * 1024 * 1024) {
    throw new Error('Image is too large (max 15MB). Please choose a smaller photo.');
  }

  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Could not read the selected image file.'));
      }
    };
    reader.onerror = () => reject(new Error('Failed to read the selected image file.'));
    reader.readAsDataURL(file);
  });

  // Preserve transparent PNGs/SVGs if small enough; otherwise resize/compress cleanly
  if (file.type === 'image/svg+xml' && dataUrl.length < 120_000) {
    return dataUrl;
  }

  return new Promise<string>((resolve) => {
    const img = new Image();
    img.onload = () => {
      try {
        let { width, height } = img;
        if (width > maxWidth || height > maxHeight) {
          const ratio = Math.min(maxWidth / width, maxHeight / height);
          width = Math.max(1, Math.round(width * ratio));
          height = Math.max(1, Math.round(height * ratio));
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(dataUrl);
          return;
        }

        // Preserve PNG transparency for logos/cutouts if source is PNG, else JPEG/WebP
        const keepAlpha = file.type === 'image/png' || file.type === 'image/webp';
        if (!keepAlpha) {
          ctx.fillStyle = '#09090b';
          ctx.fillRect(0, 0, width, height);
        }
        ctx.drawImage(img, 0, 0, width, height);

        const mimeType = keepAlpha ? 'image/webp' : 'image/jpeg';
        const compressed = canvas.toDataURL(mimeType, quality);

        // Fallback if WebP encoding isn't supported in the browser
        if (compressed.startsWith('data:image/webp') || !keepAlpha) {
          resolve(compressed.length < dataUrl.length ? compressed : dataUrl);
        } else {
          const pngResult = canvas.toDataURL('image/png');
          resolve(pngResult.length < dataUrl.length ? pngResult : dataUrl);
        }
      } catch {
        resolve(dataUrl);
      }
    };
    img.onerror = () => resolve(dataUrl);
    img.src = dataUrl;
  });
}

export function export function isValidImageSource(src: string): boolean {
  const trimmed = src.trim();
  if (!trimmed) return false;
  return (
    trimmed.startsWith('https://') ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('/') ||
    trimmed.startsWith('./') || // <-- just add this one line
    trimmed.startsWith('data:image/')
  );
}(src: string): boolean {
  const trimmed = src.trim();
  if (!trimmed) return false;
  return (
    trimmed.startsWith('https://') ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('/') ||
    trimmed.startsWith('data:image/')
  );
}
