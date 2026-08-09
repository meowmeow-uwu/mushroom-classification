import React from 'react';
import type { Prediction } from '../types/model';
import { BarChart3 } from 'lucide-react';

interface TopKListProps {
  topK: Prediction[];
}

export const TopKList: React.FC<TopKListProps> = ({ topK }) => {
  return (
    <div className="rounded-[4px] border border-zinc-800 bg-zinc-900/60 p-4">
      <div className="flex items-center gap-2 mb-3">
        <BarChart3 className="h-4 w-4 text-[#3E6AE1]" />
        <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-300">Candidate Distribution</h3>
      </div>

      <div className="space-y-3">
        {topK.map((item, idx) => {
          const isTopRank = idx === 0;
          return (
            <div key={item.label} className="space-y-1">
              <div className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <span className={`flex h-4 w-4 items-center justify-center rounded-[2px] text-[10px] font-bold ${
                    isTopRank ? 'bg-[#3E6AE1] text-white' : 'bg-zinc-800 text-zinc-400'
                  }`}>
                    {idx + 1}
                  </span>
                  <span className={`font-medium ${isTopRank ? 'text-white font-semibold' : 'text-zinc-300'}`}>
                    {item.species.commonName}
                  </span>
                  <span className="text-[11px] font-serif italic text-zinc-400 hidden sm:inline">
                    ({item.species.scientificName})
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <span className={`px-2 py-0.5 rounded-[2px] text-[10px] border ${item.species.badgeColor}`}>
                    {item.species.edibility}
                  </span>
                  <span className="font-mono font-medium text-zinc-200 min-w-[42px] text-right">
                    {item.percentage}%
                  </span>
                </div>
              </div>

              {/* Progress bar */}
              <div className="h-1.5 w-full overflow-hidden rounded-[2px] bg-zinc-950">
                <div
                  className={`h-full rounded-[2px] transition-all duration-500 ${
                    isTopRank ? 'bg-[#3E6AE1]' : 'bg-zinc-700'
                  }`}
                  style={{ width: `${Math.max(4, item.percentage)}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
