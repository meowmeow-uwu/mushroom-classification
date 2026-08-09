import type { ModelConfig, InferenceResult, ImageTransformOptions } from '../types/model';
import { AVAILABLE_MODELS } from '../config/models';
import { preprocessImage } from './preprocess';
import { getOrLoadSession, runOnnxInference } from './onnxInference';
import { runMockInference } from './mockInference';

// In-memory cache for fetched model-config and labels
const configCache = new Map<string, { config: ModelConfig; labels: string[] }>();

/**
 * Loads model-config.json and labels.json for a model
 */
export async function loadModelContract(modelId: string): Promise<{ config: ModelConfig; labels: string[] }> {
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

/**
 * Main inference runner function: Executes edge browser inference (ONNX or Mock)
 */
export async function runMushroomClassification(
  imageSource: HTMLImageElement | HTMLCanvasElement | ImageData,
  modelId: string,
  forceMock: boolean = false,
  transformOptions?: ImageTransformOptions
): Promise<InferenceResult> {
  const modelInfo = AVAILABLE_MODELS.find((m) => m.id === modelId) || AVAILABLE_MODELS[0];
  const { config, labels } = await loadModelContract(modelId);

  // 1. Preprocess Image
  const preprocessRes = await preprocessImage(imageSource, config);

  let isMock = forceMock;
  let predictions;
  let inferenceTimeMs = 0;

  if (!forceMock) {
    // Attempt ONNX Web inference
    const session = await getOrLoadSession(modelInfo.modelFile, modelId);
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

  // 2. Fallback to Mock Engine if forced or ONNX unavailable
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
