import React from 'react';
import { Layers, Clock, Cpu } from 'lucide-react';
import type { InferenceResult } from '../../../domain/entities/Prediction';
import { AVAILABLE_MODELS } from '../../../data/repositories/ModelRepositoryImpl';

interface ModelComparisonProps {
  comparisonResults: Record<string, InferenceResult | null>;
  isComparing: boolean;
}

export const ModelComparison: React.FC<ModelComparisonProps> = ({
  comparisonResults,
  isComparing
}) => {
  return (
    <div className="rounded-[4px] border border-zinc-800 bg-zinc-900/60 p-5 space-y-4">
      <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
        <div className="flex items-center gap-2 text-white">
          <Layers className="h-5 w-5 text-[#3E6AE1]" />
          <div>
            <h3 className="font-medium text-sm">Multi-Model Cross Benchmark</h3>
            <p className="text-[11px] text-zinc-400">Evaluating identical input tensor across export architectures</p>
          </div>
        </div>

        {isComparing && (
          <span className="flex items-center gap-1.5 text-xs text-[#3E6AE1]">
            <span className="h-2 w-2 animate-ping rounded-full bg-[#3E6AE1]" />
            Evaluating...
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {AVAILABLE_MODELS.map((model) => {
          const res = comparisonResults[model.id];

          return (
            <div
              key={model.id}
              className="flex flex-col justify-between rounded-[4px] border border-zinc-800 bg-zinc-950 p-4 space-y-3"
            >
              <div className="space-y-1 border-b border-zinc-800/80 pb-2">
                <div className="flex items-center justify-between">
                  <h4 className="font-bold text-sm text-white">{model.name}</h4>
                  <span className="rounded-[4px] bg-[#3E6AE1]/15 px-1.5 py-0.5 text-[10px] font-mono text-[#3E6AE1] border border-[#3E6AE1]/30">
                    {model.badge}
                  </span>
                </div>
                <p className="text-[11px] text-zinc-400 truncate">{model.architecture}</p>
              </div>

              {res ? (
                <div className="space-y-3">
                  <div>
                    <span className="text-[10px] font-mono text-zinc-500 uppercase">Top Prediction</span>
                    <h5 className="font-semibold text-sm text-white truncate">
                      {res.topPrediction.species.commonName}
                    </h5>
                    <p className="text-xs italic text-zinc-400 truncate">
                      {res.topPrediction.species.scientificName}
                    </p>
                  </div>

                  <div className="space-y-1">
                    <div className="flex justify-between text-xs font-mono">
                      <span className="text-zinc-400">Confidence</span>
                      <span className="font-bold text-white">{res.topPrediction.percentage}%</span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-[2px] bg-zinc-900 border border-zinc-800">
                      <div
                        className="h-full bg-[#3E6AE1]"
                        style={{ width: `${res.topPrediction.percentage}%` }}
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-[11px] font-mono text-zinc-400 pt-2 border-t border-zinc-800">
                    <span className="flex items-center gap-1">
                      <Clock className="h-3 w-3 text-zinc-400" />
                      {res.inferenceTimeMs} ms
                    </span>
                    <span className="flex items-center gap-1">
                      <Cpu className="h-3 w-3 text-zinc-400" />
                      WASM
                    </span>
                  </div>
                </div>
              ) : (
                <div className="flex h-32 items-center justify-center text-center text-xs text-zinc-500 font-mono">
                  {isComparing ? 'Processing...' : 'Awaiting Analysis'}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
