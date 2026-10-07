/**
 * Client-Side Browser Image Compression Utility
 * Resizes and compresses images using HTML5 Canvas before saving to MongoDB as Base64 Data URLs.
 * Dramatically reduces payload sizes (e.g., from 5MB -> ~60-120KB) preserving visual clarity.
 */

export function formatFileSize(bytes) {
  if (!bytes || bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
}

export async function compressImage(
  file,
  { maxWidth = 900, maxHeight = 900, quality = 0.75 } = {}
) {
  return new Promise((resolve, reject) => {
    if (!file) {
      return reject(new Error('No file provided for compression.'));
    }

    if (!file.type.startsWith('image/')) {
      return reject(new Error('Please select a valid image file (JPG, PNG, WEBP, etc.).'));
    }

    const originalSize = file.size;

    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.onload = (readerEvent) => {
      const img = new Image();
      img.onerror = () => reject(new Error('Failed to parse image for compression.'));
      img.onload = () => {
        let width = img.width;
        let height = img.height;

        // Downscale while preserving aspect ratio
        if (width > maxWidth || height > maxHeight) {
          if (width / height > maxWidth / maxHeight) {
            height = Math.round((height * maxWidth) / width);
            width = maxWidth;
          } else {
            width = Math.round((width * maxHeight) / height);
            height = maxHeight;
          }
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext('2d');
        if (!ctx) {
          return reject(new Error('Failed to create canvas context.'));
        }

        // Enable high quality image smoothing for crisp downscaling
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';

        // Draw image onto canvas
        ctx.drawImage(img, 0, 0, width, height);

        // Prefer modern WebP format for high compression ratio, fallback to JPEG
        let dataUrl = canvas.toDataURL('image/webp', quality);
        if (!dataUrl.startsWith('data:image/webp')) {
          dataUrl = canvas.toDataURL('image/jpeg', quality);
        }

        // Calculate approximate size of Base64 string in bytes: (length * 3/4)
        const headIndex = dataUrl.indexOf(',');
        const base64Length = dataUrl.length - (headIndex + 1);
        const compressedSize = Math.round((base64Length * 3) / 4);

        const reductionPercent = originalSize > compressedSize
          ? Math.round(((originalSize - compressedSize) / originalSize) * 100)
          : 0;

        resolve({
          dataUrl,
          originalSize,
          compressedSize,
          originalSizeFormatted: formatFileSize(originalSize),
          compressedSizeFormatted: formatFileSize(compressedSize),
          reductionPercent,
          width,
          height,
        });
      };

      img.src = readerEvent.target.result;
    };

    reader.readAsDataURL(file);
  });
}
