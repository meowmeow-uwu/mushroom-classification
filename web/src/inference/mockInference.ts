import type { ModelConfig, Prediction, ImageTransformOptions } from '../types/model';
import { postprocessOutput } from './postprocess';

/**
 * Smart mock prediction engine that analyzes image color profile
 * and transforms to generate realistic, deterministic mushroom predictions.
 */
export async function runMockInference(
  imageSource: HTMLImageElement | HTMLCanvasElement | ImageData,
  labels: string[],
  config: ModelConfig,
  modelId: string,
  transformOptions?: ImageTransformOptions
): Promise<{ predictions: Prediction[]; inferenceTimeMs: number }> {
  const startTime = performance.now();

  // Create temporary canvas to calculate basic pixel color signature
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');

  let avgR = 120, avgG = 100, avgB = 80;

  if (ctx) {
    if (imageSource instanceof ImageData) {
      const tempCanvas = document.createElement('canvas');
      tempCanvas.width = imageSource.width;
      tempCanvas.height = imageSource.height;
      tempCanvas.getContext('2d')?.putImageData(imageSource, 0, 0);
      ctx.drawImage(tempCanvas, 0, 0, 64, 64);
    } else {
      ctx.drawImage(imageSource, 0, 0, 64, 64);
    }
    const imgData = ctx.getImageData(0, 0, 64, 64);
    const data = imgData.data;
    let rSum = 0, gSum = 0, bSum = 0;
    for (let i = 0; i < data.length; i += 4) {
      rSum += data[i];
      gSum += data[i + 1];
      bSum += data[i + 2];
    }
    const pixels = data.length / 4;
    avgR = rSum / pixels;
    avgG = gSum / pixels;
    avgB = bSum / pixels;
  }

  // Determine top species bias based on color profile
  let targetIndex = 0;
  if (avgR > 140 && avgR > avgG * 1.1) {
    // Reddish cap -> Amanita muscaria or Gyromitra esculenta
    targetIndex = (avgR + avgB > 220) ? 0 : 4; 
  } else if (avgR > 150 && avgG > 130 && avgB < 100) {
    // Golden / Yellow -> Cantharellus cibarius
    targetIndex = 2; 
  } else if (avgR > 80 && avgR < 140 && avgG > 60 && avgG < 110) {
    // Brown / Tan -> Boletus edulis or Shiitake
    targetIndex = 1; 
  } else if (avgR > 180 && avgG > 180 && avgB > 180) {
    // White / Pale -> Agaricus bisporus or Pleurotus ostreatus
    targetIndex = 3; 
  } else {
    // Default evenly distributed
    targetIndex = 0;
  }

  // Generate synthetic logits for the label list length
  const numClasses = labels.length > 0 ? labels.length : 10;
  const logits = new Float32Array(numClasses);

  for (let i = 0; i < numClasses; i++) {
    // Baseline noise
    logits[i] = Math.sin(i * 1.5 + avgR) * 0.5;
  }

  // Primary prediction logit boost
  let primaryBoost = 4.2;
  let secondaryBoost = 1.8;
  let tertiaryBoost = 0.9;

  // Model-specific confidence adjustments
  if (modelId === 'hybrid') {
    primaryBoost += 0.8;
  } else if (modelId === 'vit-b16') {
    primaryBoost += 0.4;
  }

  // Apply degradation if robustness filter options are applied
  if (transformOptions) {
    if (transformOptions.blur > 0) {
      primaryBoost -= transformOptions.blur * 0.25;
      secondaryBoost += transformOptions.blur * 0.15;
    }
    if (transformOptions.noise > 0) {
      primaryBoost -= transformOptions.noise * 0.05;
      secondaryBoost += transformOptions.noise * 0.04;
    }
    if (transformOptions.brightness < 70 || transformOptions.brightness > 130) {
      primaryBoost -= 0.6;
    }
  }

  // Set primary and secondary logits
  logits[targetIndex] = primaryBoost;
  const secIndex = (targetIndex + 1) % numClasses;
  const tertIndex = (targetIndex + 2) % numClasses;
  logits[secIndex] = secondaryBoost;
  logits[tertIndex] = tertiaryBoost;

  // Simulate execution latency based on model architecture
  let baseDelay = 40;
  if (modelId === 'vit-b16') baseDelay = 95;
  if (modelId === 'hybrid') baseDelay = 130;

  // Add minor jitter (+/- 5ms)
  const jitter = (Math.random() * 8) - 4;
  const simulatedDelay = Math.max(15, Math.round(baseDelay + jitter));

  await new Promise((res) => setTimeout(res, simulatedDelay));

  const predictions = postprocessOutput(logits, labels, config);
  const endTime = performance.now();

  return {
    predictions,
    inferenceTimeMs: Math.round((endTime - startTime) * 10) / 10
  };
}
