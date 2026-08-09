import React from 'react';
import { Sliders, RotateCcw, Play } from 'lucide-react';
import type { ImageTransformOptions } from '../../../domain/entities/Prediction';

interface RobustnessDemoProps {
  options: ImageTransformOptions;
  onChangeOptions: (opts: ImageTransformOptions) => void;
  onResetOptions: () => void;
  onApplyAndAnalyze: () => void;
}

export const RobustnessDemo: React.FC<RobustnessDemoProps> = ({
  options,
  onChangeOptions,
  onResetOptions,
  onApplyAndAnalyze
}) => {
  const updateOption = <K extends keyof ImageTransformOptions>(key: K, value: ImageTransformOptions[K]) => {
    onChangeOptions({
      ...options,
      [key]: value
    });
  };

  return (
    <div className="rounded-[4px] border border-zinc-800 bg-zinc-900/40 p-4 space-y-4">
      <div className="flex items-center justify-between border-b border-zinc-800 pb-2">
        <div className="flex items-center gap-2 text-white">
          <Sliders className="h-4 w-4 text-[#3E6AE1]" />
          <h4 className="font-medium text-xs">Robustness & Stress Testing</h4>
        </div>

        <button
          onClick={onResetOptions}
          className="flex items-center gap-1 text-[11px] text-zinc-400 hover:text-white transition-colors duration-300"
        >
          <RotateCcw className="h-3 w-3" />
          <span>Reset</span>
        </button>
      </div>

      <div className="space-y-3">
        <div className="space-y-1">
          <div className="flex justify-between text-[11px] text-zinc-400 font-mono">
            <span>Gaussian Blur</span>
            <span>{options.blur} px</span>
          </div>
          <input
            type="range"
            min="0"
            max="10"
            step="0.5"
            value={options.blur}
            onChange={(e) => updateOption('blur', parseFloat(e.target.value))}
            className="w-full accent-[#3E6AE1] bg-zinc-800 h-1 rounded-[2px]"
          />
        </div>

        <div className="space-y-1">
          <div className="flex justify-between text-[11px] text-zinc-400 font-mono">
            <span>Brightness</span>
            <span>{options.brightness}%</span>
          </div>
          <input
            type="range"
            min="20"
            max="200"
            step="5"
            value={options.brightness}
            onChange={(e) => updateOption('brightness', parseInt(e.target.value, 10))}
            className="w-full accent-[#3E6AE1] bg-zinc-800 h-1 rounded-[2px]"
          />
        </div>

        <div className="space-y-1">
          <div className="flex justify-between text-[11px] text-zinc-400 font-mono">
            <span>Gaussian Noise</span>
            <span>{options.noise}%</span>
          </div>
          <input
            type="range"
            min="0"
            max="100"
            step="5"
            value={options.noise}
            onChange={(e) => updateOption('noise', parseInt(e.target.value, 10))}
            className="w-full accent-[#3E6AE1] bg-zinc-800 h-1 rounded-[2px]"
          />
        </div>

        <div className="flex items-center justify-between pt-1">
          <label className="flex items-center gap-2 text-[11px] text-zinc-300 cursor-pointer">
            <input
              type="checkbox"
              checked={options.grayscale}
              onChange={(e) => updateOption('grayscale', e.target.checked)}
              className="accent-[#3E6AE1] rounded-[2px]"
            />
            <span>Grayscale Mode</span>
          </label>
        </div>
      </div>

      <button
        onClick={onApplyAndAnalyze}
        className="w-full flex items-center justify-center gap-2 rounded-[4px] border border-zinc-700 bg-zinc-800 h-[38px] text-xs font-medium text-white hover:bg-zinc-700 transition-colors duration-300"
      >
        <Play className="h-3.5 w-3.5 text-[#3E6AE1]" />
        <span>Apply Filters & Re-Evaluate</span>
      </button>
    </div>
  );
};
