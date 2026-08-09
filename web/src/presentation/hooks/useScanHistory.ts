import { useState } from 'react';
import type { HistoryRecord } from '../../domain/entities/History';
import type { InferenceResult } from '../../domain/entities/Prediction';

export function useScanHistory(maxLimit: number = 20) {
  const [history, setHistory] = useState<HistoryRecord[]>([]);

  const addRecord = (imageSrc: string, imageName: string, result: InferenceResult) => {
    const record: HistoryRecord = {
      id: `${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      imageName,
      imageSrc,
      result
    };
    setHistory((prev) => [record, ...prev.slice(0, maxLimit - 1)]);
  };

  const clearHistory = () => {
    setHistory([]);
  };

  return {
    history,
    addRecord,
    clearHistory
  };
}
