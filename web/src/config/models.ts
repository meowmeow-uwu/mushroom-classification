import type { ModelOption } from '../types/model';

export const AVAILABLE_MODELS: ModelOption[] = [
  {
    id: 'resnet50',
    name: 'ResNet-50',
    architecture: 'CNN (Deep Residual Network)',
    path: '/models/resnet50',
    modelFile: '/models/resnet50/model.onnx',
    configFile: '/models/resnet50/model-config.json',
    labelsFile: '/models/resnet50/labels.json',
    accuracyEstimate: '91.4% Top-1',
    averageLatencyMs: 42,
    badge: 'Fast & Efficient',
    description: 'Classic 50-layer deep residual network optimized for low latency edge inference.'
  },
  {
    id: 'vit-b16',
    name: 'ViT-B/16',
    architecture: 'Vision Transformer (16x16 Patches)',
    path: '/models/vit-b16',
    modelFile: '/models/vit-b16/model.onnx',
    configFile: '/models/vit-b16/model-config.json',
    labelsFile: '/models/vit-b16/labels.json',
    accuracyEstimate: '94.8% Top-1',
    averageLatencyMs: 98,
    badge: 'High Accuracy',
    description: 'Self-attention based vision transformer capturing global visual context across mushroom caps and gills.'
  },
  {
    id: 'hybrid',
    name: 'MushroomNet Hybrid',
    architecture: 'CNN-Transformer Fusion',
    path: '/models/hybrid',
    modelFile: '/models/hybrid/model.onnx',
    configFile: '/models/hybrid/model-config.json',
    labelsFile: '/models/hybrid/labels.json',
    accuracyEstimate: '96.2% Top-1',
    averageLatencyMs: 125,
    badge: 'SOTA Hybrid',
    description: 'Ensemble feature fusion model combining local texture filters with global transformer attention.'
  }
];

export const DEFAULT_MODEL_ID = 'resnet50';
