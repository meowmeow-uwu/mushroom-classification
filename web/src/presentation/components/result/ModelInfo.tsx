import React from 'react';
import { Cpu, Clock, Layers, ShieldCheck, Zap } from 'lucide-react';
import type { InferenceResult } from '../../../domain/entities/Prediction';

export const ModelInfo: React.FC<{ result: InferenceResult }> = ({ result }) => {
  return (
    <div className="rounded-[4px] border border-zinc-800 bg-zinc-900/40 p-4 space-y-3">
      <div className="flex items-center justify-between border-b border-zinc-800 pb-2">
        <span className="text-[10px] font-mono text-zinc-400 uppercase tracking-widest">
          SYSTEM EXECUTION METRICS
        </span>
        <span className="rounded-[4px] bg-emerald-500/10 px-2 py-0.5 text-[10px] font-mono text-emerald-400 border border-emerald-500/20">
          0 SERVER CALLS
        </span>
      </div>

      <div className="grid grid-cols-2 gap-3 text-xs sm:grid-cols-4">
        <div className="rounded-[4px] border border-zinc-800 bg-zinc-950 p-2.5 space-y-1">
          <div className="flex items-center gap-1.5 text-zinc-400">
            <Clock className="h-3.5 w-3.5 text-[#3E6AE1]" />
            <span className="text-[10px] font-mono uppercase">Inference Time</span>
          </div>
          <p className="text-base font-bold font-mono text-white">
            {result.inferenceTimeMs} <span className="text-xs font-normal text-zinc-400">ms</span>
          </p>
        </div>

        <div className="rounded-[4px] border border-zinc-800 bg-zinc-950 p-2.5 space-y-1">
          <div className="flex items-center gap-1.5 text-zinc-400">
            <Zap className="h-3.5 w-3.5 text-amber-400" />
            <span className="text-[10px] font-mono uppercase">Preprocess</span>
          </div>
          <p className="text-base font-bold font-mono text-white">
            {result.preprocessTimeMs} <span className="text-xs font-normal text-zinc-400">ms</span>
          </p>
        </div>

        <div className="rounded-[4px] border border-zinc-800 bg-zinc-950 p-2.5 space-y-1">
          <div className="flex items-center gap-1.5 text-zinc-400">
            <Layers className="h-3.5 w-3.5 text-purple-400" />
            <span className="text-[10px] font-mono uppercase">Model Name</span>
          </div>
          <p className="text-xs font-semibold text-white truncate">
            {result.modelName}
          </p>
        </div>

        <div className="rounded-[4px] border border-zinc-800 bg-zinc-950 p-2.5 space-y-1">
          <div className="flex items-center gap-1.5 text-zinc-400">
            <Cpu className="h-3.5 w-3.5 text-emerald-400" />
            <span className="text-[10px] font-mono uppercase">Runtime</span>
          </div>
          <p className="text-xs font-semibold text-white truncate">
            {result.runtime}
          </p>
        </div>
      </div>

      <div className="flex items-center justify-between text-[11px] text-zinc-400 pt-1 border-t border-zinc-800/60 font-mono">
        <span className="flex items-center gap-1">
          <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
          Location: {result.executionLocation}
        </span>
        <span>Mode: {result.isMock ? 'Mock Simulation' : 'ONNX Engine'}</span>
      </div>
    </div>
  );
};
