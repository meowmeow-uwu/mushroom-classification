import * as ort from 'onnxruntime-web';
import type { ModelConfig } from '../../domain/entities/ModelConfig';
import type { Prediction } from '../../domain/entities/Prediction';
import { softmax } from '../../infrastructure/math/softmax';
import { getSpeciesMetadataFromCatalog } from './SpeciesCatalogDataSource';

const sessionCache: Map<string, ort.InferenceSession> = new Map();

export async function getOrLoadOnnxSession(
  modelUrl: string,
  modelId: string
): Promise<ort.InferenceSession | null> {
  if (sessionCache.has(modelId)) {
    return sessionCache.get(modelId)!;
  }

  try {
    ort.env.wasm.numThreads = Math.min(4, navigator.hardwareConcurrency || 2);
    
    const session = await ort.InferenceSession.create(modelUrl, {
      executionProviders: ['wasm'],
      graphOptimizationLevel: 'all'
    });

    sessionCache.set(modelId, session);
    return session;
  } catch (err) {
    console.warn(`[ONNX Web] Could not load ONNX model from ${modelUrl}:`, err);
    return null;
  }
}

export async function runOnnxInference(
  session: ort.InferenceSession,
  tensorData: Float32Array,
  dims: number[],
  labels: string[],
  config: ModelConfig
): Promise<{ predictions: Prediction[]; inferenceTimeMs: number }> {
  const startTime = performance.now();

  const inputName = session.inputNames[0] || 'input';
  const inputTensor = new ort.Tensor('float32', tensorData, dims);

  const feeds: Record<string, ort.Tensor> = { [inputName]: inputTensor };
  const results = await session.run(feeds);

  const outputName = session.outputNames[0] || Object.keys(results)[0];
  const outputTensor = results[outputName];

  if (!outputTensor || !outputTensor.data) {
    throw new Error('ONNX model returned empty or invalid output tensor.');
  }

  const outputData = outputTensor.data as Float32Array;
  const probabilities = config.outputType === 'logits' ? softmax(outputData) : Array.from(outputData);

  const items = probabilities.map((prob, idx) => {
    const rawLabel = labels[idx] || `Class_${idx}`;
    return {
      label: rawLabel,
      confidence: prob,
      percentage: Math.round(prob * 1000) / 10,
      species: getSpeciesMetadataFromCatalog(rawLabel)
    };
  });

  items.sort((a, b) => b.confidence - a.confidence);

  const k = Math.min(config.topK || 3, items.length);
  const predictions = items.slice(0, k);

  const endTime = performance.now();
  const inferenceTimeMs = Math.round((endTime - startTime) * 10) / 10;

  return {
    predictions,
    inferenceTimeMs
  };
}
