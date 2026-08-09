import React from 'react';
import { AlertTriangle, X, ShieldCheck } from 'lucide-react';

interface DisclaimerModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const DisclaimerModal: React.FC<DisclaimerModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/80 p-4 backdrop-blur-md">
      <div className="relative w-full max-w-lg overflow-hidden rounded-[4px] border border-zinc-800 bg-zinc-900 p-6 space-y-4 shadow-2xl">
        <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
          <div className="flex items-center gap-2 text-rose-400 font-medium text-base">
            <AlertTriangle className="h-5 w-5" />
            <span>Research & Safety Disclaimer</span>
          </div>
          <button
            onClick={onClose}
            className="rounded-[4px] p-1 text-zinc-400 hover:bg-zinc-800 hover:text-white transition-colors duration-300"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-3 text-xs leading-relaxed text-zinc-300">
          <div className="rounded-[4px] border border-rose-500/30 bg-rose-950/30 p-4 text-rose-200 font-medium">
            &ldquo;This model is strictly for research, academic evaluation, and edge inference demonstration only. Do NOT use its predictions to decide whether a wild mushroom is safe for human consumption.&rdquo;
          </div>

          <h4 className="font-medium text-white text-sm">Key Safety Reminders:</h4>
          <ul className="list-disc list-inside space-y-1 text-zinc-400">
            <li>Lethal look-alikes exist in nature (e.g. <em>Amanita phalloides</em> resembles edible paddy straw mushrooms).</li>
            <li>Computer vision models can misclassify specimens due to camera lighting, specimen age, or angle.</li>
            <li>Inference occurs entirely locally in your web browser. No photos are uploaded to any external server.</li>
          </ul>
        </div>

        <div className="flex justify-end pt-2">
          <button
            onClick={onClose}
            className="flex items-center justify-center gap-2 rounded-[4px] bg-[#3E6AE1] px-6 h-[40px] text-xs font-medium text-white transition-colors duration-300 hover:bg-[#3459c5]"
          >
            <ShieldCheck className="h-4 w-4" />
            <span>I Understand & Agree</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export const DisclaimerBanner: React.FC<{ onOpenModal: () => void }> = ({ onOpenModal }) => {
  return (
    <div className="flex items-center justify-between rounded-[4px] border border-rose-500/30 bg-rose-950/20 px-4 py-2.5 text-xs text-rose-300">
      <div className="flex items-center gap-2">
        <AlertTriangle className="h-4 w-4 shrink-0 text-rose-400" />
        <span className="truncate">
          <strong>Safety Warning:</strong> Research & demo classifier. Do not use for foraging decisions.
        </span>
      </div>
      <button
        onClick={onOpenModal}
        className="ml-2 shrink-0 font-medium underline hover:text-white transition-colors duration-300"
      >
        Read Disclaimer
      </button>
    </div>
  );
};
