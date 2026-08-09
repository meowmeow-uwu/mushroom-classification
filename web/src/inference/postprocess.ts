import type { Prediction, ModelConfig } from '../types/model';
import { getSpeciesMetadata } from '../config/speciesCatalog';

/**
 * Numerically stable Softmax activation function
 */
export function softmax(logits: Float32Array | number[]): number[] {
  const arr = Array.from(logits);
  const maxLogit = Math.max(...arr);
  const exps = arr.map((x) => Math.exp(x - maxLogit));
  const sumExps = exps.reduce((a, b) => a + b, 0);
  return exps.map((e) => e / (sumExps || 1));
}

/**
 * Transforms model output tensor array into top-K sorted predictions with species metadata
 */
export function postprocessOutput(
  outputValues: Float32Array | number[],
  labels: string[],
  config: ModelConfig
): Prediction[] {
  let probabilities: number[];

  if (config.outputType === 'logits') {
    probabilities = softmax(outputValues);
  } else {
    // If output is already probabilities, normalize sum to 1 just in case
    const total = Array.from(outputValues).reduce((a, b) => a + b, 0);
    probabilities = Array.from(outputValues).map((v) => (total > 0 ? v / total : v));
  }

  const items = probabilities.map((prob, idx) => {
    const rawLabel = labels[idx] || `Class_${idx}`;
    return {
      label: rawLabel,
      confidence: prob,
      percentage: Math.round(prob * 1000) / 10, // 0 to 100 with 1 decimal
      species: getSpeciesMetadata(rawLabel)
    };
  });

  // Sort descending by confidence score
  items.sort((a, b) => b.confidence - a.confidence);

  // Return Top-K
  const k = Math.min(config.topK || 3, items.length);
  return items.slice(0, k);
}
