import React from 'react';
import { Play, RotateCcw, Sliders, Layers } from 'lucide-react';

interface ImagePreviewProps {
  imageSrc: string;
  fileName: string;
  imageDimensions?: { width: number; height: number };
  isAnalyzing: boolean;
  onAnalyze: () => void;
  onReset: () => void;
  onToggleRobustness: () => void;
  isRobustnessActive: boolean;
}

export const ImagePreview: React.FC<ImagePreviewProps> = ({
  imageSrc,
  fileName,
  imageDimensions,
  isAnalyzing,
  onAnalyze,
  onReset,
  onToggleRobustness,
  isRobustnessActive
}) => {
  return (
    <div className="relative overflow-hidden rounded-[4px] border border-zinc-800 bg-zinc-900/60 p-4 shadow-xl space-y-4">
      <div className="flex items-center justify-between border-b border-zinc-800/80 pb-3">
        <div className="flex items-center gap-2 overflow-hidden">
          <Layers className="h-4 w-4 text-[#3E6AE1] shrink-0" />
          <h3 className="font-medium text-sm text-white truncate" title={fileName}>
            {fileName}
          </h3>
        </div>

        {imageDimensions && (
          <span className="shrink-0 rounded-[4px] bg-zinc-950 border border-zinc-800 px-2 py-0.5 text-[10px] font-mono text-zinc-400">
            {imageDimensions.width} × {imageDimensions.height} px
          </span>
        )}
      </div>

      <div className="relative flex aspect-square w-full items-center justify-center overflow-hidden rounded-[4px] bg-zinc-950 border border-zinc-800">
        <img
          src={imageSrc}
          alt="Specimen Preview"
          className="h-full w-full object-contain"
        />

        {isAnalyzing && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-zinc-950/80 backdrop-blur-sm">
            <div className="relative flex h-12 w-12 items-center justify-center">
              <div className="absolute h-full w-full animate-spin rounded-full border-2 border-zinc-700 border-t-[#3E6AE1]" />
            </div>
            <span className="mt-3 text-xs font-medium text-zinc-200">
              Running Local ONNX Inference...
            </span>
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
        <div className="flex items-center gap-2">
          <button
            onClick={onReset}
            className="flex items-center gap-1.5 rounded-[4px] border border-zinc-800 bg-zinc-950 px-3.5 h-[40px] text-xs font-medium text-zinc-300 transition-colors duration-300 hover:bg-zinc-800 hover:text-white"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Change</span>
          </button>

          <button
            onClick={onToggleRobustness}
            className={`flex items-center gap-1.5 rounded-[4px] border px-3.5 h-[40px] text-xs font-medium transition-colors duration-300 ${
              isRobustnessActive
                ? 'border-[#3E6AE1] bg-[#3E6AE1]/20 text-white'
                : 'border-zinc-800 bg-zinc-950 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-200'
            }`}
          >
            <Sliders className="h-3.5 w-3.5" />
            <span>Filters</span>
          </button>
        </div>

        <button
          onClick={onAnalyze}
          disabled={isAnalyzing}
          className="flex items-center gap-2 rounded-[4px] bg-[#3E6AE1] px-6 h-[40px] text-xs font-medium text-white shadow-md transition-colors duration-300 hover:bg-[#3459c5] disabled:opacity-50"
        >
          <Play className="h-3.5 w-3.5 fill-white" />
          <span>Analyze Specimen</span>
        </button>
      </div>
    </div>
  );
};
