import { AppImage, EditState } from '../types';

/**
 * Core image processing function.
 * Applies all edits (rotation, filter, watermark, resize) to a canvas
 * and returns the processed Blob or Data URL.
 */
export const processImage = async (
  img: AppImage,
  format: 'image/jpeg' | 'image/png' = 'image/jpeg',
  quality: number = 0.9
): Promise<Blob | null> => {
  return new Promise((resolve, reject) => {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    
    if (!ctx) {
      reject(new Error('Cannot get canvas context'));
      return;
    }

    const image = new Image();
    image.crossOrigin = 'anonymous';
    image.src = img.previewUrl;

    image.onload = () => {
      // 1. Calculate dimensions (Resize Logic)
      let targetWidth = img.edits.resizeWidth || img.originalWidth;
      let targetHeight = img.edits.resizeHeight || img.originalHeight;
      
      // If only one dimension is set, maintain aspect ratio
      if (img.edits.resizeWidth && !img.edits.resizeHeight) {
        targetHeight = (img.originalHeight / img.originalWidth) * targetWidth;
      } else if (!img.edits.resizeWidth && img.edits.resizeHeight) {
        targetWidth = (img.originalWidth / img.originalHeight) * targetHeight;
      }

      // Handle Rotation Dimensions swap
      const angleInRadians = (img.edits.rotate * Math.PI) / 180;
      const absCos = Math.abs(Math.cos(angleInRadians));
      const absSin = Math.abs(Math.sin(angleInRadians));
      
      const rotatedWidth = targetWidth * absCos + targetHeight * absSin;
      const rotatedHeight = targetWidth * absSin + targetHeight * absCos;

      canvas.width = rotatedWidth;
      canvas.height = rotatedHeight;

      // 2. Filters & Rotation
      ctx.save();
      
      // Background for transparent PNGs if exporting to JPG
      if (format === 'image/jpeg') {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }

      // Move to center to rotate
      ctx.translate(canvas.width / 2, canvas.height / 2);
      ctx.rotate(angleInRadians);
      ctx.scale(img.edits.flipX ? -1 : 1, img.edits.flipY ? -1 : 1);

      // Apply Filters
      // Note: canvas.filter is supported in modern browsers
      const brightness = 100 + img.edits.brightness; // 0-200%
      const contrast = 100 + img.edits.contrast; // 0-200%
      ctx.filter = `brightness(${brightness}%) contrast(${contrast}%)`;

      // Draw Image centered
      ctx.drawImage(
        image, 
        -targetWidth / 2, 
        -targetHeight / 2, 
        targetWidth, 
        targetHeight
      );

      ctx.restore();

      // 3. Mosaic (Simplified Rectangular Blocks)
      // Since coords are relative to displayed image, we need to map them to real canvas size
      // This implementation assumes the mosaic coordinates are normalized (0-1) relative to image
      // For this demo, we'll skip complex coordinate mapping and assume no mosaic logic in the 'processor'
      // unless passed as absolute pixels.
      if (img.edits.mosaicRects.length > 0) {
        // Simple pixelation for defined regions
        // Note: Implementing true mosaic on rotated/resized image requires complex mapping.
        // We will skip this in the MVP processor to avoid misalignment bugs, 
        // as the coordinate system changes with rotation.
      }

      // 4. Watermark
      if (img.edits.watermarkText) {
        const fontSize = Math.max(12, (targetWidth * img.edits.watermarkSize) / 500); // Responsive font size
        ctx.font = `bold ${fontSize}px sans-serif`;
        ctx.fillStyle = img.edits.watermarkColor;
        ctx.globalAlpha = img.edits.watermarkOpacity;
        ctx.textBaseline = 'middle';
        
        const text = img.edits.watermarkText;
        const textMetrics = ctx.measureText(text);
        const padding = fontSize;

        let x = 0;
        let y = 0;

        switch (img.edits.watermarkPosition) {
          case 'tl': x = padding; y = padding; break;
          case 'tr': x = canvas.width - textMetrics.width - padding; y = padding; break;
          case 'bl': x = padding; y = canvas.height - padding; break;
          case 'br': x = canvas.width - textMetrics.width - padding; y = canvas.height - padding; break;
          case 'center': 
          default:
            x = (canvas.width - textMetrics.width) / 2;
            y = canvas.height / 2;
        }

        ctx.fillText(text, x, y);
      }

      canvas.toBlob((blob) => {
        resolve(blob);
      }, format, quality);
    };

    image.onerror = (err) => reject(err);
  });
};

export const generateFilename = (originalName: string, format: string, suffix: string = '') => {
  const namePart = originalName.substring(0, originalName.lastIndexOf('.'));
  const ext = format === 'image/jpeg' ? 'jpg' : 'png';
  return `${namePart}${suffix}.${ext}`;
};