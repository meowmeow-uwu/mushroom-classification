import React from 'react';
import { X, ShieldAlert, CheckCircle2 } from 'lucide-react';

interface DisclaimerModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const DisclaimerModal: React.FC<DisclaimerModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/80 p-4 backdrop-blur-md">
      <div className="relative w-full max-w-lg overflow-hidden rounded-[4px] border border-zinc-800 bg-zinc-900 p-6 shadow-2xl space-y-4">
        <div className="flex items-start justify-between border-b border-zinc-800 pb-3">
          <div className="flex items-center gap-2 text-rose-400">
            <ShieldAlert className="h-6 w-6" />
            <h3 className="font-bold text-base text-white">Research & Safety Notice</h3>
          </div>
          <button
            onClick={onClose}
            className="rounded-[4px] p-1 text-zinc-400 hover:bg-zinc-800 hover:text-white transition-colors duration-300"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-3 text-xs text-zinc-300 leading-relaxed">
          <div className="rounded-[4px] border border-rose-500/30 bg-rose-950/30 p-3 text-rose-200">
            <strong>CRITICAL WARNING:</strong> Never consume wild mushrooms based solely on predictions from AI, computer vision models, or mobile applications.
          </div>

          <p>
            This application is built exclusively for <strong>academic research, edge AI benchmarking, and technical demonstration</strong> of browser-side ONNX Runtime Web WASM inference.
          </p>

          <p>
            Wild mushroom identification requires expert mycology field knowledge, microscopic analysis, spore print examination, and local environmental context. Misidentification can lead to severe poisoning, organ destruction, or death.
          </p>

          <div className="space-y-2 border-t border-zinc-800 pt-3">
            <h4 className="font-semibold text-white text-xs">Demo Scope & Commitments:</h4>
            <ul className="space-y-1 text-zinc-400">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                <span>100% Client-Side Local Browser Execution</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                <span>Zero Image Uploads to External Cloud Servers</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                <span>Open Source ONNX Model Contract Architecture</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="flex justify-end pt-2 border-t border-zinc-800">
          <button
            onClick={onClose}
            className="rounded-[4px] bg-[#3E6AE1] px-5 h-[38px] text-xs font-medium text-white hover:bg-[#3459c5] transition-colors duration-300"
          >
            I Understand & Acknowledge
          </button>
        </div>
      </div>
    </div>
  );
};
