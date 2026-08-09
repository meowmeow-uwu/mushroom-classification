import type { InferenceRepository } from '../../domain/repositories/InferenceRepository';
import type { InferenceResult, ImageTransformOptions } from '../../domain/entities/Prediction';

export class ClassifyImageUseCase {
  private inferenceRepo: InferenceRepository;

  constructor(inferenceRepo: InferenceRepository) {
    this.inferenceRepo = inferenceRepo;
  }

  async execute(
    imageSource: HTMLImageElement | HTMLCanvasElement | ImageData,
    modelId: string,
    forceMock: boolean = false,
    transformOptions?: ImageTransformOptions
  ): Promise<InferenceResult> {
    return this.inferenceRepo.classifyImage(imageSource, modelId, forceMock, transformOptions);
  }
}
