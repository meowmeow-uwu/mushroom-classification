import type { InferenceRepository } from '../../domain/repositories/InferenceRepository';
import type { ModelOption } from '../../domain/entities/ModelConfig';
import type { InferenceResult, ImageTransformOptions } from '../../domain/entities/Prediction';

export class BenchmarkModelsUseCase {
  private inferenceRepo: InferenceRepository;

  constructor(inferenceRepo: InferenceRepository) {
    this.inferenceRepo = inferenceRepo;
  }

  async execute(
    imageSource: HTMLImageElement | HTMLCanvasElement | ImageData,
    models: ModelOption[],
    forceMock: boolean = false,
    transformOptions?: ImageTransformOptions
  ): Promise<Record<string, InferenceResult | null>> {
    const results: Record<string, InferenceResult | null> = {};

    for (const model of models) {
      try {
        const res = await this.inferenceRepo.classifyImage(
          imageSource,
          model.id,
          forceMock,
          transformOptions
        );
        results[model.id] = res;
      } catch (err) {
        console.error(`Benchmark error for model ${model.id}:`, err);
        results[model.id] = null;
      }
    }

    return results;
  }
}
