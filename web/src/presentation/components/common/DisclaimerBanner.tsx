import React from 'react';
import { AlertTriangle } from 'lucide-react';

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
