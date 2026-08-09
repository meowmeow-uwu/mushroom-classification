import React from 'react';
import type { HistoryRecord } from '../types/model';
import { History, X, Trash2, Clock } from 'lucide-react';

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
    <div className="fixed inset-0 z-50 flex justify-end bg-zinc-950/80 backdrop-blur-sm">
      <div className="flex h-full w-full max-w-md flex-col border-l border-zinc-800 bg-zinc-900 p-6 shadow-2xl">
        <div className="flex items-center justify-between border-b border-zinc-800 pb-4">
          <div className="flex items-center gap-2">
            <History className="h-5 w-5 text-[#3E6AE1]" />
            <h3 className="font-medium text-white text-base">Session Scan History</h3>
          </div>
          <button
            onClick={onClose}
            className="rounded-[4px] p-1 text-zinc-400 hover:bg-zinc-800 hover:text-white transition-colors duration-300"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-4 flex-1 overflow-y-auto space-y-3 pr-1">
          {history.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center text-zinc-500">
              <Clock className="h-10 w-10 stroke-1 mb-2 opacity-50" />
              <p className="text-xs">No specimens scanned yet in this session.</p>
            </div>
          ) : (
            history.map((record) => {
              const species = record.result.topPrediction.species;
              return (
                <div
                  key={record.id}
                  onClick={() => {
                    onSelectRecord(record);
                    onClose();
                  }}
                  className="flex cursor-pointer items-center gap-3 rounded-[4px] border border-zinc-800 bg-zinc-950 p-3 transition-colors duration-300 hover:border-[#3E6AE1]/60 hover:bg-zinc-900"
                >
                  <img
                    src={record.imageSrc}
                    alt={record.imageName}
                    className="h-12 w-12 rounded-[2px] object-cover bg-zinc-900"
                  />
                  <div className="flex-1 min-w-0">
                    <h4 className="font-medium text-zinc-200 text-xs truncate">
                      {species.commonName}
                    </h4>
                    <p className="text-[11px] font-serif italic text-zinc-400 truncate">
                      {species.scientificName}
                    </p>
                    <div className="mt-1 flex items-center justify-between text-[10px] text-zinc-500 font-mono">
                      <span>{record.timestamp}</span>
                      <span className="font-medium text-[#3E6AE1]">
                        {record.result.topPrediction.percentage}%
                      </span>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {history.length > 0 && (
          <div className="mt-4 border-t border-zinc-800 pt-4">
            <button
              onClick={onClearHistory}
              className="flex w-full items-center justify-center gap-2 rounded-[4px] border border-rose-900/40 bg-rose-950/20 py-2.5 text-xs font-medium text-rose-300 hover:bg-rose-900/40 transition-colors duration-300"
            >
              <Trash2 className="h-4 w-4" />
              <span>Clear History</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
