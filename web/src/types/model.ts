export interface ModelConfig {
  modelName: string;
  version?: string;
  inputSize: [number, number]; // [width, height] e.g. [224, 224]
  channels: number; // 3
  colorFormat: 'RGB' | 'BGR';
  layout: 'NCHW' | 'NHWC';
  mean: [number, number, number];
  std: [number, number, number];
  outputType: 'logits' | 'probabilities';
  topK: number;
}

export type EdibilityStatus = 
  | 'Edible' 
  | 'Choice Edible' 
  | 'Inedible' 
  | 'Toxic' 
  | 'Deadly';

export interface SpeciesMetadata {
  id: string;
  scientificName: string;
  commonName: string;
  edibility: EdibilityStatus;
  description: string;
  habitat: string;
  keyFeatures: string[];
  warning?: string;
  badgeColor: string;
}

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
  executionLocation: string; // 'Local device (Browser / WASM)'
  runtime: string; // 'ONNX Runtime Web' | 'Mock Engine'
  isMock: boolean;
  imageDimensions?: { width: number; height: number };
  timestamp: string;
}

export interface HistoryRecord {
  id: string;
  timestamp: string;
  imageName: string;
  imageSrc: string;
  result: InferenceResult;
}

export interface ImageTransformOptions {
  blur: number; // 0 to 10
  brightness: number; // 50 to 150 (% default 100)
  contrast: number; // 50 to 150 (% default 100)
  noise: number; // 0 to 50
  grayscale: boolean;
}

export interface ModelOption {
  id: string;
  name: string;
  architecture: string;
  path: string;
  modelFile: string;
  configFile: string;
  labelsFile: string;
  accuracyEstimate: string;
  averageLatencyMs: number;
  badge: string;
  description: string;
}
