import React from 'react';
import type { Prediction } from '../types/model';
import { ShieldAlert, AlertTriangle, CheckCircle, Info } from 'lucide-react';

interface PredictionResultProps {
  prediction: Prediction;
}

export const PredictionResult: React.FC<PredictionResultProps> = ({ prediction }) => {
  const { species, percentage } = prediction;

  const isDeadlyOrToxic = species.edibility === 'Deadly' || species.edibility === 'Toxic';
  const isEdible = species.edibility === 'Edible' || species.edibility === 'Choice Edible';

  return (
    <div className="rounded-[4px] border border-zinc-800 bg-zinc-900/90 p-5 space-y-4">
      {/* Top Banner Status */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-800 pb-4">
        <div>
          <span className="text-[10px] font-semibold tracking-widest text-[#3E6AE1] uppercase font-mono">
            TOP EDGE PREDICTION
          </span>
          <h2 className="text-2xl font-medium text-white sm:text-3xl tracking-tight mt-0.5">
            {species.commonName}
          </h2>
          <p className="text-xs font-serif italic text-zinc-400">
            {species.scientificName}
          </p>
        </div>

        <div className="flex flex-col items-end">
          <span className="text-3xl font-medium text-white font-mono tracking-tighter">
            {percentage}%
          </span>
          <span className="text-[10px] text-zinc-400 font-mono uppercase">Confidence</span>
        </div>
      </div>

      {/* Edibility Status Card */}
      <div
        className={`flex items-start gap-3 rounded-[4px] border p-3.5 ${
          isDeadlyOrToxic
            ? 'border-rose-500/40 bg-rose-950/20 text-rose-200'
            : isEdible
            ? 'border-emerald-500/40 bg-emerald-950/20 text-emerald-200'
            : 'border-zinc-800 bg-zinc-950 text-zinc-300'
        }`}
      >
        {isDeadlyOrToxic ? (
          <ShieldAlert className="h-5 w-5 shrink-0 text-rose-400 mt-0.5" />
        ) : isEdible ? (
          <CheckCircle className="h-5 w-5 shrink-0 text-emerald-400 mt-0.5" />
        ) : (
          <AlertTriangle className="h-5 w-5 shrink-0 text-amber-400 mt-0.5" />
        )}

        <div className="flex-1 text-xs">
          <div className="flex items-center justify-between mb-1">
            <span className="font-semibold uppercase tracking-wider text-[11px]">
              Edibility Status: {species.edibility}
            </span>
          </div>
          <p className="text-zinc-300 leading-relaxed">
            {species.warning || species.description}
          </p>
        </div>
      </div>

      {/* Species Characteristics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
        <div className="rounded-[4px] border border-zinc-800/80 bg-zinc-950/60 p-3">
          <h4 className="font-medium text-zinc-200 mb-1 flex items-center gap-1.5">
            <Info className="h-3.5 w-3.5 text-[#3E6AE1]" /> Key Features
          </h4>
          <ul className="list-disc list-inside space-y-0.5 text-zinc-400 text-[11px]">
            {species.keyFeatures.map((feat, idx) => (
              <li key={idx}>{feat}</li>
            ))}
          </ul>
        </div>

        <div className="rounded-[4px] border border-zinc-800/80 bg-zinc-950/60 p-3">
          <h4 className="font-medium text-zinc-200 mb-1">Habitat & Distribution</h4>
          <p className="text-zinc-400 text-[11px] leading-relaxed">
            {species.habitat}
          </p>
        </div>
      </div>
    </div>
  );
};
