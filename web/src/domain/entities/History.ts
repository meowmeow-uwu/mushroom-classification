import type { InferenceResult } from './Prediction';

export interface HistoryRecord {
  id: string;
  timestamp: string;
  imageName: string;
  imageSrc: string;
  result: InferenceResult;
}
