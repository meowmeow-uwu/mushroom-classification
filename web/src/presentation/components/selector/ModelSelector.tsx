import React from 'react';
import { Cpu, Columns } from 'lucide-react';
import { AVAILABLE_MODELS } from '../../../data/repositories/ModelRepositoryImpl';

interface ModelSelectorProps {
  selectedModelId: string;
  onSelectModel: (modelId: string) => void;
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
    <div className="rounded-[4px] border border-zinc-800 bg-zinc-900/70 p-3 shadow-md">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <Cpu className="h-4 w-4 text-[#3E6AE1]" />
          <span className="text-xs font-semibold uppercase tracking-wider text-zinc-300">
            Active Edge Model:
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {AVAILABLE_MODELS.map((model) => {
            const isSelected = selectedModelId === model.id && !isCompareMode;
            return (
              <button
                key={model.id}
                onClick={() => {
                  if (isCompareMode) onToggleCompareMode(false);
                  onSelectModel(model.id);
                }}
                className={`group relative flex items-center gap-2 rounded-[4px] border px-3.5 h-[36px] text-xs font-medium transition-all duration-300 ${
                  isSelected
                    ? 'border-[#3E6AE1] bg-[#3E6AE1] text-white shadow-md'
                    : 'border-zinc-800 bg-zinc-950 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200'
                }`}
              >
                <span>{model.name}</span>
                <span
                  className={`rounded-[2px] px-1 py-0.5 text-[9px] font-mono ${
                    isSelected
                      ? 'bg-white/20 text-white'
                      : 'bg-zinc-800 text-zinc-400 group-hover:text-zinc-300'
                  }`}
                >
                  {model.averageLatencyMs}ms
                </span>
              </button>
            );
          })}

          <button
            onClick={() => onToggleCompareMode(!isCompareMode)}
            className={`flex items-center gap-1.5 rounded-[4px] border px-3.5 h-[36px] text-xs font-medium transition-all duration-300 ${
              isCompareMode
                ? 'border-[#3E6AE1] bg-[#3E6AE1]/20 text-white'
                : 'border-zinc-800 bg-zinc-950 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200'
            }`}
            title="Compare predictions across all exported architectures simultaneously"
          >
            <Columns className="h-3.5 w-3.5 text-[#3E6AE1]" />
            <span>Benchmark All</span>
          </button>
        </div>
      </div>
    </div>
  );
};
