import type { ModelConfig } from '../../domain/entities/ModelConfig';
import type { Prediction, ImageTransformOptions } from '../../domain/entities/Prediction';
import { softmax } from '../../infrastructure/math/softmax';
import { getSpeciesMetadataFromCatalog } from './SpeciesCatalogDataSource';

export async function runMockInference(
  imageSource: HTMLImageElement | HTMLCanvasElement | ImageData,
  labels: string[],
  config: ModelConfig,
  modelId: string,
  transformOptions?: ImageTransformOptions
): Promise<{ predictions: Prediction[]; inferenceTimeMs: number }> {
  const startTime = performance.now();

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

  let targetIndex = 0;
  if (avgR > 140 && avgR > avgG * 1.1) {
    targetIndex = (avgR + avgB > 220) ? 0 : 4; 
  } else if (avgR > 150 && avgG > 130 && avgB < 100) {
    targetIndex = 2; 
  } else if (avgR > 80 && avgR < 140 && avgG > 60 && avgG < 110) {
    targetIndex = 1; 
  } else if (avgR > 180 && avgG > 180 && avgB > 180) {
    targetIndex = 3; 
  } else {
    targetIndex = 0;
  }

  const numClasses = labels.length > 0 ? labels.length : 10;
  const logits = new Float32Array(numClasses);

  for (let i = 0; i < numClasses; i++) {
    logits[i] = Math.sin(i * 1.5 + avgR) * 0.5;
  }

  let primaryBoost = 4.2;
  let secondaryBoost = 1.8;
  let tertiaryBoost = 0.9;

  if (modelId === 'hybrid') {
    primaryBoost += 0.8;
  } else if (modelId === 'vit-b16') {
    primaryBoost += 0.4;
  }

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

  logits[targetIndex] = primaryBoost;
  const secIndex = (targetIndex + 1) % numClasses;
  const tertIndex = (targetIndex + 2) % numClasses;
  logits[secIndex] = secondaryBoost;
  logits[tertIndex] = tertiaryBoost;

  let baseDelay = 40;
  if (modelId === 'vit-b16') baseDelay = 95;
  if (modelId === 'hybrid') baseDelay = 130;

  const jitter = (Math.random() * 8) - 4;
  const simulatedDelay = Math.max(15, Math.round(baseDelay + jitter));

  await new Promise((res) => setTimeout(res, simulatedDelay));

  const probabilities = config.outputType === 'logits' ? softmax(logits) : Array.from(logits);
  const items = probabilities.map((prob, idx) => {
    const rawLabel = labels[idx] || `Class_${idx}`;
    return {
      label: rawLabel,
      confidence: prob,
      percentage: Math.round(prob * 1000) / 10,
      species: getSpeciesMetadataFromCatalog(rawLabel)
    };
  });

  items.sort((a, b) => b.confidence - a.confidence);

  const k = Math.min(config.topK || 3, items.length);
  const predictions = items.slice(0, k);

  const endTime = performance.now();

  return {
    predictions,
    inferenceTimeMs: Math.round((endTime - startTime) * 10) / 10
  };
}
