import React, { useState, useRef } from 'react';
import { Upload, Camera, Image as ImageIcon, Wifi, AlertCircle, Smartphone } from 'lucide-react';
import type { SampleImage } from '../../../utils/sampleGenerator';

interface ImageUploaderProps {
  onImageSelected: (fileOrUrl: File | string, fileName?: string) => void;
  onOpenCamera: () => void;
  onOpenIpCamera: () => void;
  sampleImages: SampleImage[];
}

export const ImageUploader: React.FC<ImageUploaderProps> = ({
  onImageSelected,
  onOpenCamera,
  onOpenIpCamera,
  sampleImages
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const nativeCameraInputRef = useRef<HTMLInputElement>(null);

  const validateAndSelectFile = (file: File) => {
    setErrorMessage(null);
    if (!file.type.startsWith('image/')) {
      setErrorMessage('Please select a valid image file (PNG, JPG, WEBP, AVIF).');
      return;
    }
    if (file.size > 20 * 1024 * 1024) {
      setErrorMessage('Image size exceeds 20MB limit.');
      return;
    }
    onImageSelected(file, file.name);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      validateAndSelectFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      validateAndSelectFile(e.target.files[0]);
    }
  };

  return (
    <div className="w-full space-y-4">
      {/* Hidden Inputs */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleFileChange}
      />
      <input
        ref={nativeCameraInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        onChange={handleFileChange}
      />

      {/* Main Drag-and-Drop Area */}
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
        className={`group relative flex cursor-pointer flex-col items-center justify-center rounded-[4px] border border-dashed p-6 sm:p-12 transition-all duration-300 ${
          isDragging
            ? 'border-[#3E6AE1] bg-[#3E6AE1]/10'
            : 'border-zinc-800 bg-zinc-900/60 hover:border-zinc-700 hover:bg-zinc-900/90'
        }`}
      >
        <div className="flex h-14 w-14 items-center justify-center rounded-[4px] bg-zinc-950 border border-zinc-800 text-[#3E6AE1] transition-transform duration-300 group-hover:scale-105 shadow-inner">
          <Upload className="h-6 w-6" />
        </div>

        <div className="mt-4 text-center">
          <h3 className="text-base font-bold text-white sm:text-lg">
            Upload Specimen Image or Use Camera
          </h3>
          <p className="mt-1 text-xs text-zinc-400">
            Tap to snap a photo with your mobile camera or <span className="font-semibold text-[#3E6AE1]">browse files</span>
          </p>
          <p className="mt-1 text-[11px] text-zinc-500 font-mono">
            Optimized for Mobile Phone Camera • Live WebCam • IP Camera
          </p>
        </div>

        {/* Action Buttons Grid */}
        <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5 sm:gap-3" onClick={(e) => e.stopPropagation()}>
          {/* Mobile Native Camera Direct Capture */}
          <button
            type="button"
            onClick={() => nativeCameraInputRef.current?.click()}
            className="flex items-center justify-center gap-2 rounded-[4px] bg-[#3E6AE1] px-5 h-[42px] text-xs font-semibold text-white transition-all duration-300 hover:bg-[#3459c5] shadow-md shadow-[#3E6AE1]/20 active:scale-95"
            title="Open native mobile camera to snap photo instantly"
          >
            <Smartphone className="h-4 w-4" />
            <span>Mobile Phone Camera</span>
          </button>

          {/* Live Viewfinder Camera Modal */}
          <button
            type="button"
            onClick={onOpenCamera}
            className="flex items-center justify-center gap-2 rounded-[4px] border border-zinc-800 bg-zinc-950 px-4.5 h-[42px] text-xs font-medium text-zinc-200 transition-colors duration-300 hover:bg-zinc-800 hover:text-white"
          >
            <Camera className="h-4 w-4 text-zinc-400" />
            <span>Live Viewfinder Scanner</span>
          </button>

          {/* File Upload */}
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center justify-center gap-2 rounded-[4px] border border-zinc-800 bg-zinc-950 px-4.5 h-[42px] text-xs font-medium text-zinc-200 transition-colors duration-300 hover:bg-zinc-800 hover:text-white"
          >
            <ImageIcon className="h-4 w-4 text-zinc-400" />
            <span>Browse Gallery</span>
          </button>

          {/* IP Camera */}
          <button
            type="button"
            onClick={onOpenIpCamera}
            className="flex items-center justify-center gap-2 rounded-[4px] border border-zinc-800 bg-zinc-950 px-4.5 h-[42px] text-xs font-medium text-zinc-200 transition-colors duration-300 hover:bg-zinc-800 hover:text-white"
          >
            <Wifi className="h-4 w-4 text-[#3E6AE1]" />
            <span>IP Camera</span>
          </button>
        </div>
      </div>

      {errorMessage && (
        <div className="flex items-center gap-2 rounded-[4px] border border-rose-500/30 bg-rose-950/40 p-3 text-xs text-rose-300">
          <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Sample Specimen Images */}
      {sampleImages.length > 0 && (
        <div className="rounded-[4px] border border-zinc-800 bg-zinc-900/40 p-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-zinc-300">
              Or test with sample specimen photos:
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-5">
            {sampleImages.map((sample) => (
              <button
                key={sample.id}
                type="button"
                onClick={() => onImageSelected(sample.dataUrl, sample.name)}
                className="group relative flex flex-col items-center overflow-hidden rounded-[4px] border border-zinc-800 bg-zinc-950 p-2 text-left transition-colors duration-300 hover:border-[#3E6AE1]/60 hover:bg-zinc-900"
              >
                <div className="h-20 sm:h-24 w-full overflow-hidden rounded-[2px] bg-zinc-900">
                  <img
                    src={sample.dataUrl}
                    alt={sample.name}
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                </div>
                <span className="mt-1.5 w-full truncate text-[11px] font-medium text-zinc-300 group-hover:text-white">
                  {sample.name}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
