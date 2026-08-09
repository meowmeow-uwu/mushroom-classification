import { useState, useMemo } from 'react';
import confetti from 'canvas-confetti';
import { ModelRepositoryImpl } from '../../data/repositories/ModelRepositoryImpl';
import { InferenceRepositoryImpl } from '../../data/repositories/InferenceRepositoryImpl';
import { ClassifyImageUseCase } from '../../application/usecases/ClassifyImageUseCase';
import { BenchmarkModelsUseCase } from '../../application/usecases/BenchmarkModelsUseCase';
import type { InferenceResult, ImageTransformOptions } from '../../domain/entities/Prediction';

export function useClassification() {
  const modelRepo = useMemo(() => new ModelRepositoryImpl(), []);
  const inferenceRepo = useMemo(() => new InferenceRepositoryImpl(modelRepo), [modelRepo]);

  const classifyImageUseCase = useMemo(() => new ClassifyImageUseCase(inferenceRepo), [inferenceRepo]);
  const benchmarkModelsUseCase = useMemo(() => new BenchmarkModelsUseCase(inferenceRepo), [inferenceRepo]);

  const availableModels = useMemo(() => modelRepo.getAvailableModels(), [modelRepo]);
  const defaultModelId = useMemo(() => modelRepo.getDefaultModelId(), [modelRepo]);

  const [selectedModelId, setSelectedModelId] = useState<string>(defaultModelId);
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
        const benchmark = await benchmarkModelsUseCase.execute(imgElement, availableModels, isMockMode, opts);
        setComparisonResults(benchmark);
        const primary = benchmark[selectedModelId] || Object.values(benchmark)[0];
        if (primary) {
          setSingleResult(primary);
          onSuccess?.(primary);
        }
      } else {
        const res = await classifyImageUseCase.execute(imgElement, selectedModelId, isMockMode, opts);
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
    availableModels,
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
