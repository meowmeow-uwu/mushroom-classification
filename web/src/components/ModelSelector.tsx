import React from 'react';
import { AVAILABLE_MODELS } from '../config/models';
import type { ModelOption } from '../types/model';
import { Layers, GitCompare, Zap, Check } from 'lucide-react';

interface ModelSelectorProps {
  selectedModelId: string;
  onSelectModel: (id: string) => void;
  isCompareMode: boolean;
  onToggleCompareMode: (compare: boolean) => void;
}

export const ModelSelector: React.FC<ModelSelectorProps> = ({
  selectedModelId,
  onSelectModel,
  isCompareMode,
  onToggleCompareMode
}) => {
  return (
    <div className="rounded-[4px] border border-zinc-800 bg-zinc-900/60 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2">
          <Layers className="h-4 w-4 text-[#3E6AE1]" />
          <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-300">Model Selection</h3>
        </div>

        <button
          type="button"
          onClick={() => onToggleCompareMode(!isCompareMode)}
          className={`flex items-center gap-1.5 rounded-[4px] border px-3 py-1 text-xs font-medium transition-colors duration-300 ${
            isCompareMode
              ? 'border-[#3E6AE1] bg-[#3E6AE1]/20 text-[#3E6AE1]'
              : 'border-zinc-800 bg-zinc-950 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-200'
          }`}
        >
          <GitCompare className="h-3.5 w-3.5" />
          <span>Compare All Models</span>
        </button>
      </div>

      {!isCompareMode ? (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {AVAILABLE_MODELS.map((model: ModelOption) => {
            const isSelected = selectedModelId === model.id;
            return (
              <button
                key={model.id}
                type="button"
                onClick={() => onSelectModel(model.id)}
                className={`relative flex flex-col justify-between rounded-[4px] border p-3.5 text-left transition-colors duration-300 ${
                  isSelected
                    ? 'border-[#3E6AE1] bg-zinc-900 text-white'
                    : 'border-zinc-800/80 bg-zinc-950/60 text-zinc-400 hover:border-zinc-700 hover:bg-zinc-900/40'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-medium text-sm text-zinc-100">{model.name}</span>
                    {isSelected && <Check className="h-4 w-4 text-[#3E6AE1]" />}
                  </div>
                  <p className="text-[11px] text-zinc-400 line-clamp-2 leading-relaxed">{model.description}</p>
                </div>

                <div className="mt-3 flex items-center justify-between border-t border-zinc-800/60 pt-2 text-[11px]">
                  <span className="font-mono text-zinc-300">
                    {model.accuracyEstimate}
                  </span>
                  <span className="flex items-center gap-1 font-mono text-[#3E6AE1]">
                    <Zap className="h-3 w-3" /> ~{model.averageLatencyMs}ms
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      ) : (
        <div className="rounded-[4px] border border-[#3E6AE1]/40 bg-[#3E6AE1]/10 p-3 text-xs text-zinc-200">
          <p className="font-semibold text-white">Multi-Model Comparison Mode Active</p>
          <p className="mt-0.5 text-zinc-400">
            Analyzing a specimen will execute inference across <strong>ResNet-50</strong>, <strong>ViT-B/16</strong>, and <strong>MushroomNet Hybrid</strong> simultaneously to compare top species and latency.
          </p>
        </div>
      )}
    </div>
  );
};
