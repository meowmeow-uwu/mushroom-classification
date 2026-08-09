import React from 'react';
import { X, Trash2, History as HistoryIcon, ArrowRight } from 'lucide-react';
import type { HistoryRecord } from '../../../domain/entities/History';

interface HistoryDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  history: HistoryRecord[];
  onSelectRecord: (record: HistoryRecord) => void;
  onClearHistory: () => void;
}

export const HistoryDrawer: React.FC<HistoryDrawerProps> = ({
  isOpen,
  onClose,
  history,
  onSelectRecord,
  onClearHistory
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-zinc-950/80 backdrop-blur-sm">
      <div className="absolute inset-y-0 right-0 flex max-w-full pl-10">
        <div className="w-screen max-w-md border-l border-zinc-800 bg-zinc-900 shadow-2xl flex flex-col">
          <div className="flex items-center justify-between border-b border-zinc-800 p-4">
            <div className="flex items-center gap-2 text-white">
              <HistoryIcon className="h-5 w-5 text-[#3E6AE1]" />
              <h3 className="font-bold text-sm">Session Classification Log</h3>
            </div>
            <button
              onClick={onClose}
              className="rounded-[4px] p-1 text-zinc-400 hover:bg-zinc-800 hover:text-white transition-colors duration-300"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {history.length === 0 ? (
              <div className="flex h-64 flex-col items-center justify-center text-center text-zinc-500 text-xs">
                <HistoryIcon className="h-8 w-8 stroke-1 mb-2 opacity-50 text-zinc-400" />
                <span>No classifications run during this session yet.</span>
              </div>
            ) : (
              history.map((record) => (
                <div
                  key={record.id}
                  onClick={() => {
                    onSelectRecord(record);
                    onClose();
                  }}
                  className="group flex cursor-pointer items-center justify-between overflow-hidden rounded-[4px] border border-zinc-800 bg-zinc-950 p-3 transition-colors duration-300 hover:border-[#3E6AE1]/60 hover:bg-zinc-900"
                >
                  <div className="flex items-center gap-3 overflow-hidden">
                    <div className="h-12 w-12 shrink-0 overflow-hidden rounded-[2px] bg-zinc-900 border border-zinc-800">
                      <img
                        src={record.imageSrc}
                        alt={record.imageName}
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="overflow-hidden">
                      <h4 className="font-medium text-xs text-white truncate">
                        {record.result.topPrediction.species.commonName}
                      </h4>
                      <p className="text-[11px] text-zinc-400 truncate font-mono">
                        {record.result.topPrediction.percentage}% • {record.result.inferenceTimeMs}ms
                      </p>
                      <span className="text-[10px] text-zinc-500 font-mono">
                        {record.timestamp}
                      </span>
                    </div>
                  </div>

                  <ArrowRight className="h-4 w-4 text-zinc-600 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:text-[#3E6AE1]" />
                </div>
              ))
            )}
          </div>

          {history.length > 0 && (
            <div className="border-t border-zinc-800 p-4">
              <button
                onClick={onClearHistory}
                className="w-full flex items-center justify-center gap-2 rounded-[4px] border border-zinc-800 bg-zinc-950 h-[38px] text-xs font-medium text-rose-400 hover:bg-rose-950/40 transition-colors duration-300"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Clear Session History</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
