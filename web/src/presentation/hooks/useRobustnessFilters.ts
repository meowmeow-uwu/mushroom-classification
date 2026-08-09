import { useState } from 'react';
import type { ImageTransformOptions } from '../../domain/entities/Prediction';
import { DEFAULT_TRANSFORM_OPTIONS, applyImageTransform } from '../../infrastructure/image/imageTransform';

export function useRobustnessFilters() {
  const [options, setOptions] = useState<ImageTransformOptions>(DEFAULT_TRANSFORM_OPTIONS);
  const [isActive, setIsActive] = useState<boolean>(false);

  const resetFilters = () => {
    setOptions(DEFAULT_TRANSFORM_OPTIONS);
  };

  const toggleActive = () => {
    setIsActive((prev) => !prev);
  };

  const transformSource = (source: HTMLImageElement | HTMLCanvasElement): HTMLCanvasElement => {
    return applyImageTransform(source, options);
  };

  return {
    options,
    setOptions,
    isActive,
    toggleActive,
    resetFilters,
    transformSource
  };
}
