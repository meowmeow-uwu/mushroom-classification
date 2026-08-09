import type { ImageTransformOptions } from '../types/model';

export const DEFAULT_TRANSFORM_OPTIONS: ImageTransformOptions = {
  blur: 0,
  brightness: 100,
  contrast: 100,
  noise: 0,
  grayscale: false
};

/**
 * Applies visual filters (blur, brightness, contrast, noise, grayscale) on an offscreen canvas
 */
export function applyImageTransform(
  sourceImage: HTMLImageElement | HTMLCanvasElement,
  options: ImageTransformOptions
): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  const width = sourceImage instanceof HTMLImageElement ? sourceImage.naturalWidth || sourceImage.width : sourceImage.width;
  const height = sourceImage instanceof HTMLImageElement ? sourceImage.naturalHeight || sourceImage.height : sourceImage.height;

  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  if (!ctx) return canvas;

  // Build CSS filter string
  const filters: string[] = [];
  if (options.blur > 0) filters.push(`blur(${options.blur}px)`);
  if (options.brightness !== 100) filters.push(`brightness(${options.brightness}%)`);
  if (options.contrast !== 100) filters.push(`contrast(${options.contrast}%)`);
  if (options.grayscale) filters.push(`grayscale(100%)`);

  ctx.filter = filters.length > 0 ? filters.join(' ') : 'none';
  ctx.drawImage(sourceImage, 0, 0, width, height);

  // Apply pixel noise if noise > 0
  if (options.noise > 0) {
    const imageData = ctx.getImageData(0, 0, width, height);
    const data = imageData.data;
    const noiseFactor = options.noise * 2.5;

    for (let i = 0; i < data.length; i += 4) {
      const rand = (Math.random() - 0.5) * noiseFactor;
      data[i] = Math.min(255, Math.max(0, data[i] + rand));
      data[i + 1] = Math.min(255, Math.max(0, data[i + 1] + rand));
      data[i + 2] = Math.min(255, Math.max(0, data[i + 2] + rand));
    }

    ctx.putImageData(imageData, 0, 0);
  }

  return canvas;
}
