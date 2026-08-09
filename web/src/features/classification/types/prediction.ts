import type { SpeciesMetadata } from './species';

export interface Prediction {
  label: string;
  confidence: number;
  percentage: number;
  species: SpeciesMetadata;
}

export interface InferenceResult {
  topPrediction: Prediction;
  topK: Prediction[];
  inferenceTimeMs: number;
  preprocessTimeMs: number;
  modelName: string;
  modelId: string;
  executionLocation: string;
  runtime: string;
  isMock: boolean;
  timestamp: string;
}
