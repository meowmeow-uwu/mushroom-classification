import type { ModelConfig, InferenceResult } from '../types';
import type { ImageTransformOptions } from '../../robustness/types';
import { AVAILABLE_MODELS } from '../config/models';
import { preprocessImage } from './imagePreprocess';
import { getOrLoadOnnxSession, runOnnxInference } from './onnxEngine';
import { runMockInference } from './mockEngine';

const configCache = new Map<string, { config: ModelConfig; labels: string[] }>();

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
    if (configRes.ok) config = await configRes.json();
  } catch {
    // default fallback
  }

  try {
    const labelsRes = await fetch(modelInfo.labelsFile);
    if (labelsRes.ok) labels = await labelsRes.json();
  } catch {
    // default fallback
  }

  const result = { config, labels };
  configCache.set(modelId, result);
  return result;
}

export async function classifyMushroomImage(
  imageSource: HTMLImageElement | HTMLCanvasElement | ImageData,
  modelId: string,
  forceMock: boolean = false,
  transformOptions?: ImageTransformOptions
): Promise<InferenceResult> {
  const modelInfo = AVAILABLE_MODELS.find((m) => m.id === modelId) || AVAILABLE_MODELS[0];
  const { config, labels } = await loadModelContract(modelId);

  const preprocessRes = await preprocessImage(imageSource, config);

  let isMock = forceMock;
  let predictions;
  let inferenceTimeMs = 0;

  if (!forceMock) {
    const session = await getOrLoadOnnxSession(modelInfo.modelFile, modelId);
    if (session) {
      try {
        const onnxRes = await runOnnxInference(session, preprocessRes.tensorData, preprocessRes.dims, labels, config);
        predictions = onnxRes.predictions;
        inferenceTimeMs = onnxRes.inferenceTimeMs;
      } catch (err) {
        console.warn('ONNX inference failed, falling back to mock:', err);
        isMock = true;
      }
    } else {
      isMock = true;
    }
  }

  if (isMock || !predictions) {
    const mockRes = await runMockInference(imageSource, labels, config, modelId, transformOptions);
    predictions = mockRes.predictions;
    inferenceTimeMs = mockRes.inferenceTimeMs;
  }

  return {
    topPrediction: predictions[0],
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
