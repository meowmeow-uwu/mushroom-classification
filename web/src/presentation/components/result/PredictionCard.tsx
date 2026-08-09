import React from 'react';
import { AlertOctagon, CheckCircle2, AlertTriangle, HelpCircle } from 'lucide-react';
import type { Prediction } from '../../../domain/entities/Prediction';

export const PredictionCard: React.FC<{ prediction: Prediction }> = ({ prediction }) => {
  const { species, percentage } = prediction;

  const getEdibilityIcon = () => {
    switch (species.edibility) {
      case 'Choice Edible':
      case 'Edible':
        return <CheckCircle2 className="h-5 w-5 text-emerald-400" />;
      case 'Toxic':
        return <AlertTriangle className="h-5 w-5 text-amber-400" />;
      case 'Deadly':
        return <AlertOctagon className="h-5 w-5 text-rose-500" />;
      default:
        return <HelpCircle className="h-5 w-5 text-zinc-400" />;
    }
  };

  return (
    <div className="relative overflow-hidden rounded-[4px] border border-zinc-800 bg-zinc-900/80 p-6 shadow-xl space-y-4">
      <div className="flex items-start justify-between gap-4">
        <div>
          <span className="text-[10px] font-mono tracking-widest text-[#3E6AE1] uppercase">
            PRIMARY SPECIMEN PREDICTION
          </span>
          <h2 className="mt-0.5 text-2xl font-bold text-white tracking-tight">
            {species.commonName}
          </h2>
          <p className="text-sm italic font-serif text-zinc-400">
            {species.scientificName}
          </p>
        </div>

        <div className="text-right">
          <div className="text-3xl font-black text-white font-mono tracking-tighter">
            {percentage}%
          </div>
          <span className="text-[10px] font-mono text-zinc-400 uppercase">
            Confidence
          </span>
        </div>
      </div>

      <div className="flex items-center gap-3 pt-2">
        <div className={`flex items-center gap-2 rounded-[4px] border px-3.5 py-1.5 text-xs font-semibold ${species.badgeColor}`}>
          {getEdibilityIcon()}
          <span>{species.edibility.toUpperCase()}</span>
        </div>

        <div className="text-xs text-zinc-400 truncate">
          Habitat: <span className="text-zinc-200">{species.habitat}</span>
        </div>
      </div>

      <p className="text-xs text-zinc-300 leading-relaxed pt-1 border-t border-zinc-800/80">
        {species.description}
      </p>

      {species.warning && (
        <div className="flex items-center gap-2 rounded-[4px] border border-rose-500/30 bg-rose-950/30 p-3 text-xs text-rose-300">
          <AlertOctagon className="h-4 w-4 shrink-0 text-rose-400" />
          <span>{species.warning}</span>
        </div>
      )}
    </div>
  );
};
