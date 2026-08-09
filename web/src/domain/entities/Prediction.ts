import type { SpeciesMetadata } from './Species';

export interface Prediction {
  label: string;
  confidence: number; // 0 to 1
  percentage: number; // 0 to 100
  species: SpeciesMetadata;
}

export interface InferenceResult {
  topPrediction: Prediction;
  topK: Prediction[];
  inferenceTimeMs: number;
  preprocessTimeMs: number;
  modelName: string;
  modelId: string;
  executionLocation: string; // 'Local device (Client Browser)'
  runtime: string; // 'ONNX Runtime Web' | 'Mock Engine'
  isMock: boolean;
  imageDimensions?: { width: number; height: number };
  timestamp: string;
}

export interface ImageTransformOptions {
  blur: number;
  brightness: number;
  contrast: number;
  noise: number;
  grayscale: boolean;
}
