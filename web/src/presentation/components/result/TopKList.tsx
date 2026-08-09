import React from 'react';
import { BarChart3 } from 'lucide-react';
import type { Prediction } from '../../../domain/entities/Prediction';

export const TopKList: React.FC<{ topK: Prediction[] }> = ({ topK }) => {
  return (
    <div className="rounded-[4px] border border-zinc-800 bg-zinc-900/60 p-5 space-y-4">
      <div className="flex items-center justify-between border-b border-zinc-800 pb-2.5">
        <div className="flex items-center gap-2 text-white">
          <BarChart3 className="h-4 w-4 text-[#3E6AE1]" />
          <h3 className="font-medium text-xs uppercase tracking-wider">Top-3 Species Candidate Distribution</h3>
        </div>
        <span className="text-[10px] font-mono text-zinc-500">Softmax Output</span>
      </div>

      <div className="space-y-3">
        {topK.map((item, idx) => (
          <div key={item.label} className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <div className="flex items-center gap-2 overflow-hidden">
                <span className="flex h-4 w-4 items-center justify-center rounded-[2px] bg-zinc-800 text-[10px] font-mono text-zinc-400">
                  {idx + 1}
                </span>
                <span className="font-medium text-white truncate">{item.species.commonName}</span>
                <span className="italic text-zinc-400 text-[11px] truncate">({item.species.scientificName})</span>
              </div>
              <span className="font-mono text-xs font-bold text-white shrink-0">{item.percentage}%</span>
            </div>

            <div className="h-2 w-full overflow-hidden rounded-[2px] bg-zinc-950 border border-zinc-800/80">
              <div
                className={`h-full transition-all duration-500 ${
                  idx === 0 ? 'bg-[#3E6AE1]' : idx === 1 ? 'bg-zinc-500' : 'bg-zinc-700'
                }`}
                style={{ width: `${Math.max(2, item.percentage)}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
