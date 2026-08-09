import type { InferenceResult } from '../../classification/types';

export interface HistoryRecord {
  id: string;
  timestamp: string;
  imageName: string;
  imageSrc: string;
  result: InferenceResult;
}
