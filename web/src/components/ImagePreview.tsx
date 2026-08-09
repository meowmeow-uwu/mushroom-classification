import React from 'react';
import { Play, RotateCcw, Sliders, FileImage } from 'lucide-react';

interface ImagePreviewProps {
  imageSrc: string;
  fileName?: string;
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
    <div className="relative overflow-hidden rounded-[4px] border border-zinc-800 bg-zinc-900/80 p-4 space-y-4">
      {/* Top Header */}
      <div className="flex items-center justify-between pb-3 border-b border-zinc-800">
        <div className="flex items-center gap-2 text-xs font-medium text-zinc-300">
          <FileImage className="h-4 w-4 text-[#3E6AE1]" />
          <span className="truncate max-w-[200px] sm:max-w-xs">{fileName || 'Specimen Preview'}</span>
        </div>

        {imageDimensions && (
          <span className="rounded-[4px] bg-zinc-950 px-2 py-0.5 text-[11px] font-mono text-zinc-400 border border-zinc-800">
            {imageDimensions.width} × {imageDimensions.height} px
          </span>
        )}
      </div>

      {/* Main Image Frame */}
      <div className="relative flex aspect-video w-full items-center justify-center overflow-hidden rounded-[4px] bg-zinc-950 border border-zinc-800/60">
        <img
          src={imageSrc}
          alt="Selected Specimen"
          className="max-h-full max-w-full object-contain"
        />

        {isAnalyzing && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-zinc-950/80 backdrop-blur-sm">
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-zinc-700 border-t-[#3E6AE1]" />
            <span className="mt-3 text-xs font-medium text-[#3E6AE1]">
              Running Edge Inference...
            </span>
          </div>
        )}
      </div>

      {/* Action Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onReset}
            className="flex items-center gap-1.5 rounded-[4px] border border-zinc-800 bg-zinc-950 px-3.5 h-[40px] text-xs font-medium text-zinc-400 transition-colors duration-300 hover:bg-zinc-800 hover:text-zinc-200"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset Specimen</span>
          </button>

          <button
            type="button"
            onClick={onToggleRobustness}
            className={`flex items-center gap-1.5 rounded-[4px] border px-3.5 h-[40px] text-xs font-medium transition-colors duration-300 ${
              isRobustnessActive
                ? 'border-purple-500/40 bg-purple-950/40 text-purple-300'
                : 'border-zinc-800 bg-zinc-950 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-200'
            }`}
          >
            <Sliders className="h-3.5 w-3.5 text-purple-400" />
            <span>Robustness Filters</span>
          </button>
        </div>

        <button
          type="button"
          onClick={onAnalyze}
          disabled={isAnalyzing}
          className="flex flex-1 sm:flex-initial items-center justify-center gap-2 rounded-[4px] bg-[#3E6AE1] px-6 h-[40px] text-xs font-medium text-white transition-colors duration-300 hover:bg-[#3459c5] disabled:opacity-50"
        >
          <Play className="h-3.5 w-3.5 fill-white" />
          <span>Analyze Specimen</span>
        </button>
      </div>
    </div>
  );
};
