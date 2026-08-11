import { useState } from 'react';
import confetti from 'canvas-confetti';
import { AVAILABLE_MODELS, DEFAULT_MODEL_ID } from '../config/models';
import { classifyMushroomImage } from '../services/classificationService';
import type { InferenceResult } from '../types';
import type { ImageTransformOptions } from '../../robustness/types';

export function useClassification() {
  const [selectedModelId, setSelectedModelId] = useState<string>(DEFAULT_MODEL_ID);
  const [isMockMode, setIsMockMode] = useState<boolean>(true);
  const [isCompareMode, setIsCompareMode] = useState<boolean>(false);
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);

  const [singleResult, setSingleResult] = useState<InferenceResult | null>(null);
  const [comparisonResults, setComparisonResults] = useState<Record<string, InferenceResult | null>>({});

  const classifySpecimen = async (
    imgElement: HTMLImageElement | HTMLCanvasElement,
    opts?: ImageTransformOptions,
    onSuccess?: (res: InferenceResult) => void
  ) => {
    setIsAnalyzing(true);
    try {
      if (isCompareMode) {
        const benchmarkResults: Record<string, InferenceResult | null> = {};
        for (const model of AVAILABLE_MODELS) {
          const res = await classifyMushroomImage(imgElement, model.id, isMockMode, opts);
          benchmarkResults[model.id] = res;
        }
        setComparisonResults(benchmarkResults);
        const primary = benchmarkResults[selectedModelId] || Object.values(benchmarkResults)[0];
        if (primary) {
          setSingleResult(primary);
          onSuccess?.(primary);
        }
      } else {
        const res = await classifyMushroomImage(imgElement, selectedModelId, isMockMode, opts);
        setSingleResult(res);
        onSuccess?.(res);

        if (res.topPrediction.confidence > 0.85 && res.topPrediction.species.edibility.includes('Edible')) {
          confetti({ particleCount: 50, spread: 60, origin: { y: 0.8 } });
        }
      }
    } catch (err) {
      console.error('Classification error:', err);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const clearResults = () => {
    setSingleResult(null);
    setComparisonResults({});
  };

  return {
    availableModels: AVAILABLE_MODELS,
    selectedModelId,
    setSelectedModelId,
    isMockMode,
    setIsMockMode,
    isCompareMode,
    setIsCompareMode,
    isAnalyzing,
    singleResult,
    setSingleResult,
    comparisonResults,
    classifySpecimen,
    clearResults
  };
}
