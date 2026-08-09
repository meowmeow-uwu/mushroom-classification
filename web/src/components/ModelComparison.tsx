import React from 'react';
import type { InferenceResult } from '../types/model';
import { GitCompare, Zap } from 'lucide-react';

interface ModelComparisonProps {
  comparisonResults: Record<string, InferenceResult | null>;
  isComparing: boolean;
}

export const ModelComparison: React.FC<ModelComparisonProps> = ({
  comparisonResults,
  isComparing
}) => {
  const modelIds = Object.keys(comparisonResults);

  return (
    <div className="rounded-[4px] border border-zinc-800 bg-zinc-900/90 p-5 space-y-4">
      <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
        <div className="flex items-center gap-2">
          <GitCompare className="h-5 w-5 text-[#3E6AE1]" />
          <h3 className="font-medium text-white text-base">Multi-Model Cross-Evaluation</h3>
        </div>
        {isComparing && (
          <span className="flex items-center gap-2 text-xs font-mono text-[#3E6AE1]">
            <div className="h-3 w-3 animate-spin rounded-full border-2 border-[#3E6AE1] border-t-transparent" />
            Benchmarking...
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {modelIds.map((id) => {
          const res = comparisonResults[id];
          if (!res) {
            return (
              <div key={id} className="flex h-48 items-center justify-center rounded-[4px] border border-zinc-800 bg-zinc-950 p-4 text-xs text-zinc-500 font-mono">
                Evaluating {id}...
              </div>
            );
          }

          const species = res.topPrediction.species;

          return (
            <div key={id} className="flex flex-col justify-between rounded-[4px] border border-zinc-800 bg-zinc-950 p-4 space-y-3">
              <div>
                <div className="flex items-center justify-between border-b border-zinc-800 pb-2 mb-2">
                  <span className="font-medium text-zinc-200 text-sm">{res.modelName}</span>
                  <span className="flex items-center gap-1 font-mono text-xs font-medium text-[#3E6AE1]">
                    <Zap className="h-3.5 w-3.5" /> {res.inferenceTimeMs}ms
                  </span>
                </div>

                <div className="space-y-1">
                  <span className="text-[10px] uppercase font-mono tracking-wider text-zinc-500">Top Specimen</span>
                  <h4 className="font-medium text-white text-base leading-snug">
                    {species.commonName}
                  </h4>
                  <p className="text-xs font-serif italic text-zinc-400">
                    {species.scientificName}
                  </p>
                </div>
              </div>

              {/* Confidence & Badge */}
              <div className="space-y-2 border-t border-zinc-800/80 pt-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-zinc-400 font-mono">Confidence</span>
                  <span className="font-mono font-medium text-[#3E6AE1] text-base">
                    {res.topPrediction.percentage}%
                  </span>
                </div>

                <div className="h-1.5 w-full rounded-[2px] bg-zinc-900 overflow-hidden">
                  <div
                    className="h-full bg-[#3E6AE1] rounded-[2px]"
                    style={{ width: `${res.topPrediction.percentage}%` }}
                  />
                </div>

                <div className="flex items-center justify-between pt-1">
                  <span className={`px-2 py-0.5 rounded-[2px] text-[10px] font-medium border ${species.badgeColor}`}>
                    {species.edibility}
                  </span>
                  <span className="text-[10px] text-zinc-500 font-mono">
                    {res.runtime.includes('ONNX') ? 'ONNX WASM' : 'Mock Engine'}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
