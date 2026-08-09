import type { ModelConfig } from '../types/model';

export interface PreprocessResult {
  tensorData: Float32Array;
  dims: number[]; // e.g. [1, 3, 224, 224]
  preprocessTimeMs: number;
}

/**
 * Preprocesses an HTML Image/Canvas element to match model-config specifications:
 * 1. Resizes image to target input size (e.g. 224x224) using an offscreen canvas
 * 2. Extracts RGB values
 * 3. Normalizes using mean & std per channel
 * 4. Layouts tensor according to NCHW or NHWC format
 */
export async function preprocessImage(
  imageSource: HTMLImageElement | HTMLCanvasElement | ImageData,
  config: ModelConfig
): Promise<PreprocessResult> {
  const startTime = performance.now();

  const [targetWidth, targetHeight] = config.inputSize;
  const canvas = document.createElement('canvas');
  canvas.width = targetWidth;
  canvas.height = targetHeight;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });

  if (!ctx) {
    throw new Error('Failed to get 2D rendering context from offscreen canvas.');
  }

  // Draw & resize image to offscreen canvas
  if (imageSource instanceof ImageData) {
    // Put imageData then resize using another canvas
    const tempCanvas = document.createElement('canvas');
    tempCanvas.width = imageSource.width;
    tempCanvas.height = imageSource.height;
    const tempCtx = tempCanvas.getContext('2d');
    tempCtx?.putImageData(imageSource, 0, 0);
    ctx.drawImage(tempCanvas, 0, 0, targetWidth, targetHeight);
  } else {
    ctx.drawImage(imageSource, 0, 0, targetWidth, targetHeight);
  }

  const imageData = ctx.getImageData(0, 0, targetWidth, targetHeight);
  const { data } = imageData; // RGBA uint8 array (size: width * height * 4)

  const numPixels = targetWidth * targetHeight;
  const tensorData = new Float32Array(3 * numPixels);

  const mean = config.mean || [0.485, 0.456, 0.406];
  const std = config.std || [0.229, 0.224, 0.225];

  if (config.layout === 'NCHW') {
    // Planar format: Channel by channel [1, 3, H, W]
    const redOffset = 0;
    const greenOffset = numPixels;
    const blueOffset = numPixels * 2;

    for (let i = 0; i < numPixels; i++) {
      const r = data[i * 4] / 255.0;
      const g = data[i * 4 + 1] / 255.0;
      const b = data[i * 4 + 2] / 255.0;

      // Handle RGB vs BGR format
      if (config.colorFormat === 'BGR') {
        tensorData[redOffset + i] = (b - mean[0]) / std[0];
        tensorData[greenOffset + i] = (g - mean[1]) / std[1];
        tensorData[blueOffset + i] = (r - mean[2]) / std[2];
      } else {
        tensorData[redOffset + i] = (r - mean[0]) / std[0];
        tensorData[greenOffset + i] = (g - mean[1]) / std[1];
        tensorData[blueOffset + i] = (b - mean[2]) / std[2];
      }
    }
  } else {
    // Interleaved format [1, H, W, 3]
    for (let i = 0; i < numPixels; i++) {
      const r = data[i * 4] / 255.0;
      const g = data[i * 4 + 1] / 255.0;
      const b = data[i * 4 + 2] / 255.0;

      if (config.colorFormat === 'BGR') {
        tensorData[i * 3] = (b - mean[0]) / std[0];
        tensorData[i * 3 + 1] = (g - mean[1]) / std[1];
        tensorData[i * 3 + 2] = (r - mean[2]) / std[2];
      } else {
        tensorData[i * 3] = (r - mean[0]) / std[0];
        tensorData[i * 3 + 1] = (g - mean[1]) / std[1];
        tensorData[i * 3 + 2] = (b - mean[2]) / std[2];
      }
    }
  }

  const endTime = performance.now();
  const dims = config.layout === 'NCHW' 
    ? [1, 3, targetHeight, targetWidth] 
    : [1, targetHeight, targetWidth, 3];

  return {
    tensorData,
    dims,
    preprocessTimeMs: Math.round((endTime - startTime) * 100) / 100
  };
}
