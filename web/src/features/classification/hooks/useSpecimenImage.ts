import { useState } from 'react';

export function useSpecimenImage() {
  const [selectedImageSrc, setSelectedImageSrc] = useState<string | null>(null);
  const [originalImageSrc, setOriginalImageSrc] = useState<string | null>(null);
  const [selectedFileName, setSelectedFileName] = useState<string>('');
  const [imageDimensions, setImageDimensions] = useState<{ width: number; height: number } | null>(null);

  const loadSpecimen = (
    src: string,
    fileName?: string,
    onLoaded?: (img: HTMLImageElement) => void
  ) => {
    setSelectedImageSrc(src);
    setOriginalImageSrc(src);
    const name = fileName || 'Specimen Photo';
    setSelectedFileName(name);

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      setImageDimensions({ width: img.naturalWidth || img.width, height: img.naturalHeight || img.height });
      onLoaded?.(img);
    };
    img.src = src;
  };

  const handleSelectFileOrUrl = (
    fileOrUrl: File | string,
    fileName?: string,
    onLoaded?: (img: HTMLImageElement) => void
  ) => {
    if (typeof fileOrUrl === 'string') {
      loadSpecimen(fileOrUrl, fileName, onLoaded);
    } else {
      const url = URL.createObjectURL(fileOrUrl);
      loadSpecimen(url, fileOrUrl.name, onLoaded);
    }
  };

  const resetSpecimen = () => {
    setSelectedImageSrc(null);
    setOriginalImageSrc(null);
    setSelectedFileName('');
    setImageDimensions(null);
  };

  return {
    selectedImageSrc,
    setSelectedImageSrc,
    originalImageSrc,
    selectedFileName,
    imageDimensions,
    loadSpecimen,
    handleSelectFileOrUrl,
    resetSpecimen
  };
}
