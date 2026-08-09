import type { ModelRepository } from '../../domain/repositories/ModelRepository';
import type { ModelConfig, ModelOption } from '../../domain/entities/ModelConfig';
import type { SpeciesMetadata } from '../../domain/entities/Species';
import { getSpeciesMetadataFromCatalog } from '../datasources/SpeciesCatalogDataSource';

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

const configCache = new Map<string, { config: ModelConfig; labels: string[] }>();

export class ModelRepositoryImpl implements ModelRepository {
  getAvailableModels(): ModelOption[] {
    return AVAILABLE_MODELS;
  }

  getDefaultModelId(): string {
    return DEFAULT_MODEL_ID;
  }

  async loadModelContract(modelId: string): Promise<{ config: ModelConfig; labels: string[] }> {
    if (configCache.has(modelId)) {
      return configCache.get(modelId)!;
    }

    const modelInfo = AVAILABLE_MODELS.find((m) => m.id === modelId) || AVAILABLE_MODELS[0];

    let config: ModelConfig = {
      modelName: modelInfo.name,
      inputSize: [224, 224],
      channels: 3,
      colorFormat: 'RGB',
      layout: 'NCHW',
      mean: [0.485, 0.456, 0.406],
      std: [0.229, 0.224, 0.225],
      outputType: 'logits',
      topK: 3
    };

    let labels: string[] = [
      'Amanita_muscaria',
      'Boletus_edulis',
      'Cantharellus_cibarius',
      'Pleurotus_ostreatus',
      'Gyromitra_esculenta',
      'Agaricus_bisporus',
      'Coprinus_comatus',
      'Morchella_esculenta',
      'Lentinula_edodes',
      'Amanita_phalloides'
    ];

    try {
      const configRes = await fetch(modelInfo.configFile);
      if (configRes.ok) {
        config = await configRes.json();
      }
    } catch {
      console.info(`Using default config contract for model ${modelId}`);
    }

    try {
      const labelsRes = await fetch(modelInfo.labelsFile);
      if (labelsRes.ok) {
        labels = await labelsRes.json();
      }
    } catch {
      console.info(`Using default labels catalog for model ${modelId}`);
    }

    const result = { config, labels };
    configCache.set(modelId, result);
    return result;
  }

  getSpeciesMetadata(label: string): SpeciesMetadata {
    return getSpeciesMetadataFromCatalog(label);
  }
}
