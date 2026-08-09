import React from 'react';
import type { ImageTransformOptions } from '../types/model';
import { Sliders, Sun, EyeOff, RefreshCcw, Sparkles } from 'lucide-react';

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
  return (
    <div className="rounded-[4px] border border-zinc-800 bg-zinc-900/90 p-5 space-y-4">
      <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
        <div className="flex items-center gap-2">
          <Sliders className="h-5 w-5 text-[#3E6AE1]" />
          <div>
            <h3 className="font-medium text-white text-base">Robustness & Distortion Stress Test</h3>
            <p className="text-xs text-zinc-400">Transform specimen image in browser to evaluate model stability</p>
          </div>
        </div>

        <button
          type="button"
          onClick={onResetOptions}
          className="flex items-center gap-1 text-xs text-zinc-400 hover:text-white transition-colors duration-300"
        >
          <RefreshCcw className="h-3.5 w-3.5" />
          <span>Reset</span>
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
        {/* Blur Slider */}
        <div className="space-y-1.5 rounded-[4px] border border-zinc-800 bg-zinc-950 p-3">
          <div className="flex justify-between font-medium text-zinc-300">
            <span className="flex items-center gap-1.5"><EyeOff className="h-3.5 w-3.5 text-zinc-400" /> Gaussian Blur</span>
            <span className="font-mono text-[#3E6AE1]">{options.blur}px</span>
          </div>
          <input
            type="range"
            min="0"
            max="10"
            step="1"
            value={options.blur}
            onChange={(e) => onChangeOptions({ ...options, blur: Number(e.target.value) })}
            className="w-full accent-[#3E6AE1]"
          />
        </div>

        {/* Brightness Slider */}
        <div className="space-y-1.5 rounded-[4px] border border-zinc-800 bg-zinc-950 p-3">
          <div className="flex justify-between font-medium text-zinc-300">
            <span className="flex items-center gap-1.5"><Sun className="h-3.5 w-3.5 text-zinc-400" /> Brightness</span>
            <span className="font-mono text-amber-400">{options.brightness}%</span>
          </div>
          <input
            type="range"
            min="40"
            max="160"
            step="5"
            value={options.brightness}
            onChange={(e) => onChangeOptions({ ...options, brightness: Number(e.target.value) })}
            className="w-full accent-amber-500"
          />
        </div>

        {/* Noise Slider */}
        <div className="space-y-1.5 rounded-[4px] border border-zinc-800 bg-zinc-950 p-3">
          <div className="flex justify-between font-medium text-zinc-300">
            <span className="flex items-center gap-1.5"><Sparkles className="h-3.5 w-3.5 text-zinc-400" /> Sensor Noise</span>
            <span className="font-mono text-teal-400">{options.noise}%</span>
          </div>
          <input
            type="range"
            min="0"
            max="40"
            step="5"
            value={options.noise}
            onChange={(e) => onChangeOptions({ ...options, noise: Number(e.target.value) })}
            className="w-full accent-teal-500"
          />
        </div>

        {/* Grayscale Toggle */}
        <div className="flex items-center justify-between rounded-[4px] border border-zinc-800 bg-zinc-950 p-3">
          <span className="font-medium text-zinc-300">Monochrome</span>
          <button
            type="button"
            onClick={() => onChangeOptions({ ...options, grayscale: !options.grayscale })}
            className={`px-3 py-1 rounded-[4px] text-xs font-medium transition-colors duration-300 ${
              options.grayscale ? 'bg-[#3E6AE1] text-white' : 'bg-zinc-800 text-zinc-400'
            }`}
          >
            {options.grayscale ? 'ON' : 'OFF'}
          </button>
        </div>
      </div>

      <div className="flex justify-end">
        <button
          type="button"
          onClick={onApplyAndAnalyze}
          className="flex items-center justify-center gap-2 rounded-[4px] bg-[#3E6AE1] px-6 h-[40px] text-xs font-medium text-white transition-colors duration-300 hover:bg-[#3459c5]"
        >
          <Sliders className="h-4 w-4" />
          <span>Apply Filter & Re-evaluate</span>
        </button>
      </div>
    </div>
  );
};
