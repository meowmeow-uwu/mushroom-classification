import React from 'react';
import type { InferenceResult } from '../types/model';
import { Cpu, Clock, ShieldCheck, HardDrive, Terminal } from 'lucide-react';

interface ModelInfoProps {
  result: InferenceResult;
}

export const ModelInfo: React.FC<ModelInfoProps> = ({ result }) => {
  return (
    <div className="rounded-[4px] border border-zinc-800 bg-zinc-900/60 p-4 space-y-3">
      <div className="flex items-center gap-2 border-b border-zinc-800 pb-2">
        <Terminal className="h-4 w-4 text-[#3E6AE1]" />
        <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-300">Execution Metadata</h3>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
        <div className="rounded-[4px] border border-zinc-800 bg-zinc-950 p-2.5">
          <div className="flex items-center gap-1.5 text-zinc-400 text-[11px] mb-1 font-mono">
            <Cpu className="h-3.5 w-3.5 text-[#3E6AE1]" /> MODEL
          </div>
          <span className="font-medium text-white truncate block">
            {result.modelName}
          </span>
        </div>

        <div className="rounded-[4px] border border-zinc-800 bg-zinc-950 p-2.5">
          <div className="flex items-center gap-1.5 text-zinc-400 text-[11px] mb-1 font-mono">
            <Clock className="h-3.5 w-3.5 text-amber-400" /> LATENCY
          </div>
          <span className="font-mono font-medium text-[#3E6AE1] text-sm">
            {result.inferenceTimeMs} ms
          </span>
          <span className="text-[10px] text-zinc-500 font-mono block">
            (+{result.preprocessTimeMs}ms prep)
          </span>
        </div>

        <div className="rounded-[4px] border border-zinc-800 bg-zinc-950 p-2.5">
          <div className="flex items-center gap-1.5 text-zinc-400 text-[11px] mb-1 font-mono">
            <HardDrive className="h-3.5 w-3.5 text-indigo-400" /> RUNTIME
          </div>
          <span className="font-medium text-zinc-200 text-[11px] truncate block">
            {result.runtime}
          </span>
        </div>

        <div className="rounded-[4px] border border-zinc-800 bg-zinc-950 p-2.5">
          <div className="flex items-center gap-1.5 text-zinc-400 text-[11px] mb-1 font-mono">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" /> PRIVACY
          </div>
          <span className="font-semibold text-emerald-400 text-[11px] block font-mono">
            SERVER UPLOAD: NO
          </span>
        </div>
      </div>
    </div>
  );
};
