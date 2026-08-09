import { useState, useEffect } from 'react';
import confetti from 'canvas-confetti';
import { Navbar } from './components/Navbar';
import { ImageUploader } from './components/ImageUploader';
import { ImagePreview } from './components/ImagePreview';
import { ModelSelector } from './components/ModelSelector';
import { PredictionResult } from './components/PredictionResult';
import { TopKList } from './components/TopKList';
import { ModelInfo } from './components/ModelInfo';
import { ModelComparison } from './components/ModelComparison';
import { RobustnessDemo } from './components/RobustnessDemo';
import { CameraModal } from './components/CameraModal';
import { HistoryDrawer } from './components/HistoryDrawer';
import { DisclaimerModal, DisclaimerBanner } from './components/DisclaimerModal';

import { generateSampleImages } from './utils/sampleImages';
import type { SampleImage } from './utils/sampleImages';
import { DEFAULT_TRANSFORM_OPTIONS, applyImageTransform } from './utils/imageTransform';
import { runMushroomClassification } from './inference/engine';
import type { InferenceResult, HistoryRecord, ImageTransformOptions } from './types/model';
import { AVAILABLE_MODELS, DEFAULT_MODEL_ID } from './config/models';

export function App() {
  // Specimen & Image State
  const [selectedImageSrc, setSelectedImageSrc] = useState<string | null>(null);
  const [originalImageSrc, setOriginalImageSrc] = useState<string | null>(null);
  const [selectedFileName, setSelectedFileName] = useState<string>('');
  const [imageDimensions, setImageDimensions] = useState<{ width: number; height: number } | null>(null);

  // Model & Inference Mode State
  const [selectedModelId, setSelectedModelId] = useState<string>(DEFAULT_MODEL_ID);
  const [isMockMode, setIsMockMode] = useState<boolean>(true);
  const [isCompareMode, setIsCompareMode] = useState<boolean>(false);
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);

  // Inference Output State
  const [result, setResult] = useState<InferenceResult | null>(null);
  const [comparisonResults, setComparisonResults] = useState<Record<string, InferenceResult | null>>({});
  const [history, setHistory] = useState<HistoryRecord[]>([]);

  // Robustness Filters & Modals
  const [transformOptions, setTransformOptions] = useState<ImageTransformOptions>(DEFAULT_TRANSFORM_OPTIONS);
  const [isRobustnessActive, setIsRobustnessActive] = useState<boolean>(false);
  const [isCameraOpen, setIsCameraOpen] = useState<boolean>(false);
  const [cameraInitialTab, setCameraInitialTab] = useState<'device' | 'ip'>('device');
  const [isHistoryOpen, setIsHistoryOpen] = useState<boolean>(false);
  const [isDisclaimerOpen, setIsDisclaimerOpen] = useState<boolean>(false);

  // Sample images
  const [samples, setSamples] = useState<SampleImage[]>([]);

  useEffect(() => {
    // Generate sample mushroom specimens on mount
    const generated = generateSampleImages();
    setSamples(generated);
  }, []);

  // Helper to load image dimensions
  const loadImageWithDimensions = (src: string, fileName?: string) => {
    setSelectedImageSrc(src);
    setOriginalImageSrc(src);
    setSelectedFileName(fileName || 'Specimen Photo');
    setResult(null);
    setComparisonResults({});
    setTransformOptions(DEFAULT_TRANSFORM_OPTIONS);

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      setImageDimensions({ width: img.naturalWidth || img.width, height: img.naturalHeight || img.height });
      // Trigger automatic classification upon selecting specimen
      executeClassification(img, selectedModelId, isCompareMode, isMockMode, DEFAULT_TRANSFORM_OPTIONS);
    };
    img.src = src;
  };

  const handleImageSelected = (fileOrUrl: File | string, fileName?: string) => {
    if (typeof fileOrUrl === 'string') {
      loadImageWithDimensions(fileOrUrl, fileName);
    } else {
      const url = URL.createObjectURL(fileOrUrl);
      loadImageWithDimensions(url, fileOrUrl.name);
    }
  };

  // Run Inference Execution
  const executeClassification = async (
    imgElement: HTMLImageElement | HTMLCanvasElement,
    modelId: string,
    compareMode: boolean,
    mock: boolean,
    opts: ImageTransformOptions
  ) => {
    setIsAnalyzing(true);

    try {
      if (compareMode) {
        // Multi-model benchmark comparison
        const benchmarkResults: Record<string, InferenceResult | null> = {};
        for (const model of AVAILABLE_MODELS) {
          const res = await runMushroomClassification(imgElement, model.id, mock, opts);
          benchmarkResults[model.id] = res;
        }
        setComparisonResults(benchmarkResults);
        // Primary result is set to selected model
        const primaryRes = benchmarkResults[modelId] || Object.values(benchmarkResults)[0];
        if (primaryRes) {
          setResult(primaryRes);
          addToHistory(primaryRes);
        }
      } else {
        // Single model inference
        const res = await runMushroomClassification(imgElement, modelId, mock, opts);
        setResult(res);
        addToHistory(res);

        // Confetti for high confidence choice edible classification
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

  const handleReAnalyze = () => {
    if (!selectedImageSrc) return;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      let finalSource: HTMLImageElement | HTMLCanvasElement = img;
      if (isRobustnessActive && (transformOptions.blur > 0 || transformOptions.noise > 0 || transformOptions.grayscale || transformOptions.brightness !== 100)) {
        finalSource = applyImageTransform(img, transformOptions);
      }
      executeClassification(finalSource, selectedModelId, isCompareMode, isMockMode, transformOptions);
    };
    img.src = selectedImageSrc;
  };

  const handleApplyFilterAndAnalyze = () => {
    if (!originalImageSrc) return;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const transformedCanvas = applyImageTransform(img, transformOptions);
      setSelectedImageSrc(transformedCanvas.toDataURL('image/png'));
      executeClassification(transformedCanvas, selectedModelId, isCompareMode, isMockMode, transformOptions);
    };
    img.src = originalImageSrc;
  };

  const addToHistory = (res: InferenceResult) => {
    if (!selectedImageSrc) return;
    const record: HistoryRecord = {
      id: `${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      imageName: selectedFileName,
      imageSrc: selectedImageSrc,
      result: res
    };
    setHistory((prev) => [record, ...prev.slice(0, 19)]); // Store up to 20 session records
  };

  const handleResetSpecimen = () => {
    setSelectedImageSrc(null);
    setOriginalImageSrc(null);
    setSelectedFileName('');
    setImageDimensions(null);
    setResult(null);
    setComparisonResults({});
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans antialiased selection:bg-emerald-500 selection:text-slate-950 flex flex-col">
      {/* Top Navigation */}
      <Navbar
        isMockMode={isMockMode}
        onToggleMockMode={(mock) => {
          setIsMockMode(mock);
          if (selectedImageSrc) handleReAnalyze();
        }}
        onOpenHistory={() => setIsHistoryOpen(true)}
        onOpenDisclaimer={() => setIsDisclaimerOpen(true)}
        historyCount={history.length}
      />

      {/* Main Container */}
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 space-y-6">
        {/* Safety Disclaimer Banner */}
        <DisclaimerBanner onOpenModal={() => setIsDisclaimerOpen(true)} />

        {/* Model Selector Bar */}
        <ModelSelector
          selectedModelId={selectedModelId}
          onSelectModel={(id) => {
            setSelectedModelId(id);
            if (selectedImageSrc) handleReAnalyze();
          }}
          isCompareMode={isCompareMode}
          onToggleCompareMode={(compare) => {
            setIsCompareMode(compare);
            if (selectedImageSrc) handleReAnalyze();
          }}
        />

        {/* Core Workspace: Dual Column Layout */}
        {!selectedImageSrc ? (
          <ImageUploader
            onImageSelected={handleImageSelected}
            onOpenCamera={() => {
              setCameraInitialTab('device');
              setIsCameraOpen(true);
            }}
            onOpenIpCamera={() => {
              setCameraInitialTab('ip');
              setIsCameraOpen(true);
            }}
            sampleImages={samples}
          />
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left Column: Image Preview & Robustness Controls */}
            <div className="lg:col-span-5 space-y-4">
              <ImagePreview
                imageSrc={selectedImageSrc}
                fileName={selectedFileName}
                imageDimensions={imageDimensions || undefined}
                isAnalyzing={isAnalyzing}
                onAnalyze={handleReAnalyze}
                onReset={handleResetSpecimen}
                onToggleRobustness={() => setIsRobustnessActive(!isRobustnessActive)}
                isRobustnessActive={isRobustnessActive}
              />

              {isRobustnessActive && (
                <RobustnessDemo
                  options={transformOptions}
                  onChangeOptions={setTransformOptions}
                  onResetOptions={() => setTransformOptions(DEFAULT_TRANSFORM_OPTIONS)}
                  onApplyAndAnalyze={handleApplyFilterAndAnalyze}
                />
              )}
            </div>

            {/* Right Column: Prediction Results & Model Metadata */}
            <div className="lg:col-span-7 space-y-4">
              {isCompareMode ? (
                <ModelComparison
                  comparisonResults={comparisonResults}
                  isComparing={isAnalyzing}
                />
              ) : result ? (
                <>
                  <PredictionResult prediction={result.topPrediction} />
                  <TopKList topK={result.topK} />
                  <ModelInfo result={result} />
                </>
              ) : (
                <div className="flex h-64 items-center justify-center rounded-2xl border border-slate-800 bg-slate-900/40 p-6 text-center text-xs text-slate-500">
                  Select &ldquo;Analyze Specimen&rdquo; to execute local browser inference.
                </div>
              )}
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="w-full border-t border-slate-900 bg-slate-950 py-4 text-center text-xs text-slate-500">
        <div className="mx-auto max-w-7xl px-4 flex flex-wrap items-center justify-between gap-2">
          <span>Edge Browser AI Classification Demo • Powered by ONNX Runtime Web</span>
          <span>Execution Location: Client Device (0 Server API Calls)</span>
        </div>
      </footer>

      {/* Modals & Drawers */}
      <CameraModal
        isOpen={isCameraOpen}
        onClose={() => setIsCameraOpen(false)}
        initialTab={cameraInitialTab}
        onCapture={(dataUrl) => {
          setIsCameraOpen(false);
          loadImageWithDimensions(dataUrl, cameraInitialTab === 'ip' ? 'IP Camera Stream Frame' : 'Camera Snapshot');
        }}
      />

      <HistoryDrawer
        isOpen={isHistoryOpen}
        onClose={() => setIsHistoryOpen(false)}
        history={history}
        onSelectRecord={(rec) => {
          setSelectedImageSrc(rec.imageSrc);
          setOriginalImageSrc(rec.imageSrc);
          setSelectedFileName(rec.imageName);
          setResult(rec.result);
        }}
        onClearHistory={() => setHistory([])}
      />

      <DisclaimerModal
        isOpen={isDisclaimerOpen}
        onClose={() => setIsDisclaimerOpen(false)}
      />
    </div>
  );
}

export default App;
