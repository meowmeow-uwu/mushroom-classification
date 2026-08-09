import type { InferenceResult, ImageTransformOptions } from '../entities/Prediction';

export interface InferenceRepository {
  classifyImage(
    imageSource: HTMLImageElement | HTMLCanvasElement | ImageData,
    modelId: string,
    forceMock?: boolean,
    transformOptions?: ImageTransformOptions
  ): Promise<InferenceResult>;
}
