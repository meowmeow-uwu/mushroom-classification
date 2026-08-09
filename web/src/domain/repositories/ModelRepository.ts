import type { ModelConfig, ModelOption } from '../entities/ModelConfig';
import type { SpeciesMetadata } from '../entities/Species';

export interface ModelRepository {
  getAvailableModels(): ModelOption[];
  getDefaultModelId(): string;
  loadModelContract(modelId: string): Promise<{ config: ModelConfig; labels: string[] }>;
  getSpeciesMetadata(label: string): SpeciesMetadata;
}
