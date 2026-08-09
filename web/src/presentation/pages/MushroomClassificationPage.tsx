import { useState, useEffect } from 'react';
import { Navbar } from '../components/common/Navbar';
import { DisclaimerBanner } from '../components/common/DisclaimerBanner';
import { ImageUploader } from '../components/input/ImageUploader';
import { CameraModal } from '../components/input/CameraModal';
import { ImagePreview } from '../components/preview/ImagePreview';
import { RobustnessDemo } from '../components/preview/RobustnessDemo';
import { PredictionCard } from '../components/result/PredictionCard';
import { TopKList } from '../components/result/TopKList';
import { ModelInfo } from '../components/result/ModelInfo';
import { ModelComparison } from '../components/result/ModelComparison';
import { ModelSelector } from '../components/selector/ModelSelector';
import { DisclaimerModal } from '../components/modals/DisclaimerModal';
import { HistoryDrawer } from '../components/modals/HistoryDrawer';

import { useClassification } from '../hooks/useClassification';
import { useScanHistory } from '../hooks/useScanHistory';
import { useRobustnessFilters } from '../hooks/useRobustnessFilters';

import { generateSampleImages } from '../../infrastructure/samples/sampleGenerator';
import type { SampleImage } from '../../infrastructure/samples/sampleGenerator';

export function MushroomClassificationPage() {
  const {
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
  } = useClassification();

  const { history, addRecord, clearHistory } = useScanHistory();
  const { options: transformOptions, setOptions: setTransformOptions, isActive: isRobustnessActive, toggleActive: toggleRobustnessActive, resetFilters: resetTransformFilters, transformSource } = useRobustnessFilters();

  const [selectedImageSrc, setSelectedImageSrc] = useState<string | null>(null);
  const [originalImageSrc, setOriginalImageSrc] = useState<string | null>(null);
  const [selectedFileName, setSelectedFileName] = useState<string>('');
  const [imageDimensions, setImageDimensions] = useState<{ width: number; height: number } | null>(null);

  const [isCameraOpen, setIsCameraOpen] = useState<boolean>(false);
  const [cameraInitialTab, setCameraInitialTab] = useState<'device' | 'ip'>('device');
  const [isHistoryOpen, setIsHistoryOpen] = useState<boolean>(false);
  const [isDisclaimerOpen, setIsDisclaimerOpen] = useState<boolean>(false);
  const [samples, setSamples] = useState<SampleImage[]>([]);

  useEffect(() => {
    setSamples(generateSampleImages());
  }, []);

  const loadImageWithDimensions = (src: string, fileName?: string) => {
    setSelectedImageSrc(src);
    setOriginalImageSrc(src);
    const name = fileName || 'Specimen Photo';
    setSelectedFileName(name);
    clearResults();
    resetTransformFilters();

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      setImageDimensions({ width: img.naturalWidth || img.width, height: img.naturalHeight || img.height });
      classifySpecimen(img, undefined, (res) => {
        addRecord(src, name, res);
      });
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

  const handleReAnalyze = () => {
    if (!selectedImageSrc) return;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      let finalSource: HTMLImageElement | HTMLCanvasElement = img;
      if (isRobustnessActive && (transformOptions.blur > 0 || transformOptions.noise > 0 || transformOptions.grayscale || transformOptions.brightness !== 100)) {
        finalSource = transformSource(img);
      }
      classifySpecimen(finalSource, transformOptions, (res) => {
        addRecord(selectedImageSrc, selectedFileName, res);
      });
    };
    img.src = selectedImageSrc;
  };

  const handleApplyFilterAndAnalyze = () => {
    if (!originalImageSrc) return;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const transformedCanvas = transformSource(img);
      const newSrc = transformedCanvas.toDataURL('image/png');
      setSelectedImageSrc(newSrc);
      classifySpecimen(transformedCanvas, transformOptions, (res) => {
        addRecord(newSrc, selectedFileName, res);
      });
    };
    img.src = originalImageSrc;
  };

  const handleResetSpecimen = () => {
    setSelectedImageSrc(null);
    setOriginalImageSrc(null);
    setSelectedFileName('');
    setImageDimensions(null);
    clearResults();
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 font-sans antialiased flex flex-col selection:bg-[#3E6AE1] selection:text-white">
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

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 space-y-6">
        <DisclaimerBanner onOpenModal={() => setIsDisclaimerOpen(true)} />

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
            <div className="lg:col-span-5 space-y-4">
              <ImagePreview
                imageSrc={selectedImageSrc}
                fileName={selectedFileName}
                imageDimensions={imageDimensions || undefined}
                isAnalyzing={isAnalyzing}
                onAnalyze={handleReAnalyze}
                onReset={handleResetSpecimen}
                onToggleRobustness={toggleRobustnessActive}
                isRobustnessActive={isRobustnessActive}
              />

              {isRobustnessActive && (
                <RobustnessDemo
                  options={transformOptions}
                  onChangeOptions={setTransformOptions}
                  onResetOptions={resetTransformFilters}
                  onApplyAndAnalyze={handleApplyFilterAndAnalyze}
                />
              )}
            </div>

            <div className="lg:col-span-7 space-y-4">
              {isCompareMode ? (
                <ModelComparison
                  comparisonResults={comparisonResults}
                  isComparing={isAnalyzing}
                />
              ) : singleResult ? (
                <>
                  <PredictionCard prediction={singleResult.topPrediction} />
                  <TopKList topK={singleResult.topK} />
                  <ModelInfo result={singleResult} />
                </>
              ) : (
                <div className="flex h-64 items-center justify-center rounded-[4px] border border-zinc-800 bg-zinc-900/40 p-6 text-center text-xs text-zinc-500">
                  Select &ldquo;Analyze Specimen&rdquo; to execute local browser inference.
                </div>
              )}
            </div>
          </div>
        )}
      </main>

      <footer className="w-full border-t border-zinc-900 bg-zinc-950 py-4 text-center text-xs text-zinc-500 font-mono">
        <div className="mx-auto max-w-7xl px-4 flex flex-wrap items-center justify-between gap-2">
          <span>Edge Browser AI Classification Demo • Powered by ONNX Runtime Web</span>
          <span>Execution Location: Client Device (0 Server API Calls)</span>
        </div>
      </footer>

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
          setSingleResult(rec.result);
        }}
        onClearHistory={clearHistory}
      />

      <DisclaimerModal
        isOpen={isDisclaimerOpen}
        onClose={() => setIsDisclaimerOpen(false)}
      />
    </div>
  );
}
