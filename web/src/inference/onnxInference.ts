import * as ort from 'onnxruntime-web';
import type { ModelConfig, Prediction } from '../types/model';
import { postprocessOutput } from './postprocess';

// Global cache for loaded ONNX sessions to avoid reloading on every image inference
const sessionCache: Map<string, ort.InferenceSession> = new Map();

/**
 * Loads or returns cached ONNX Runtime Web InferenceSession
 */
export async function getOrLoadSession(
  modelUrl: string,
  modelId: string
): Promise<ort.InferenceSession | null> {
  if (sessionCache.has(modelId)) {
    return sessionCache.get(modelId)!;
  }

  try {
    // Configure WASM execution provider options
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

/**
 * Runs ONNX Web browser inference using preprocessed float32 tensor
 */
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
  const predictions = postprocessOutput(outputData, labels, config);

  const endTime = performance.now();
  const inferenceTimeMs = Math.round((endTime - startTime) * 10) / 10;

  return {
    predictions,
    inferenceTimeMs
  };
}
