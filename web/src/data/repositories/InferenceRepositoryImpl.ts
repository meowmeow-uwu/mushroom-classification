import type { InferenceRepository } from '../../domain/repositories/InferenceRepository';
import type { InferenceResult, ImageTransformOptions } from '../../domain/entities/Prediction';
import type { ModelRepository } from '../../domain/repositories/ModelRepository';
import { preprocessImage } from '../../infrastructure/image/imagePreprocess';
import { getOrLoadOnnxSession, runOnnxInference } from '../datasources/OnnxModelDataSource';
import { runMockInference } from '../datasources/MockModelDataSource';

export class InferenceRepositoryImpl implements InferenceRepository {
  private modelRepo: ModelRepository;

  constructor(modelRepo: ModelRepository) {
    this.modelRepo = modelRepo;
  }

  async classifyImage(
    imageSource: HTMLImageElement | HTMLCanvasElement | ImageData,
    modelId: string,
    forceMock: boolean = false,
    transformOptions?: ImageTransformOptions
  ): Promise<InferenceResult> {
    const models = this.modelRepo.getAvailableModels();
    const modelInfo = models.find((m) => m.id === modelId) || models[0];
    const { config, labels } = await this.modelRepo.loadModelContract(modelId);

    const preprocessRes = await preprocessImage(imageSource, config);

    let isMock = forceMock;
    let predictions;
    let inferenceTimeMs = 0;

    if (!forceMock) {
      const session = await getOrLoadOnnxSession(modelInfo.modelFile, modelId);
      if (session) {
        try {
          const onnxRes = await runOnnxInference(
            session,
            preprocessRes.tensorData,
            preprocessRes.dims,
            labels,
            config
          );
          predictions = onnxRes.predictions;
          inferenceTimeMs = onnxRes.inferenceTimeMs;
        } catch (err) {
          console.warn('ONNX inference failed, falling back to mock engine:', err);
          isMock = true;
        }
      } else {
        isMock = true;
      }
    }

    if (isMock || !predictions) {
      const mockRes = await runMockInference(
        imageSource,
        labels,
        config,
        modelId,
        transformOptions
      );
      predictions = mockRes.predictions;
      inferenceTimeMs = mockRes.inferenceTimeMs;
    }

    const topPrediction = predictions[0];

    return {
      topPrediction,
      topK: predictions,
      inferenceTimeMs,
      preprocessTimeMs: preprocessRes.preprocessTimeMs,
      modelName: config.modelName || modelInfo.name,
      modelId: modelInfo.id,
      executionLocation: 'Local Device (Client Browser)',
      runtime: isMock ? 'Simulated Local Engine (Mock Mode)' : 'ONNX Runtime Web (WASM)',
      isMock,
      timestamp: new Date().toLocaleTimeString()
    };
  }
}
