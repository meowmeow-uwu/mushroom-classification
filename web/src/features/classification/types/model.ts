export interface ModelConfig {
  modelName: string;
  version?: string;
  inputSize: [number, number];
  channels: number;
  colorFormat: 'RGB' | 'BGR';
  layout: 'NCHW' | 'NHWC';
  mean: [number, number, number];
  std: [number, number, number];
  outputType: 'logits' | 'probabilities';
  topK: number;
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
