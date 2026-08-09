import React, { useEffect } from 'react';
import { Camera, RefreshCw, AlertTriangle } from 'lucide-react';
import { useCamera } from '../hooks/useCamera';

interface DeviceCameraTabProps {
  onCapture: (dataUrl: string) => void;
}

export const DeviceCameraTab: React.FC<DeviceCameraTabProps> = ({ onCapture }) => {
  const { videoRef, stream, error, startCamera, stopStream, toggleFacingMode, captureFrame } = useCamera();

  useEffect(() => {
    startCamera();
    return () => {
      stopStream();
    };
  }, [startCamera, stopStream]);

  const handleCapture = () => {
    const dataUrl = captureFrame();
    if (dataUrl) {
      onCapture(dataUrl);
    }
  };

  return (
    <div className="space-y-4">
      {error ? (
        <div className="flex flex-col items-center justify-center p-8 text-center">
          <AlertTriangle className="h-10 w-10 text-rose-500 mb-3" />
          <p className="text-xs text-zinc-300 mb-4">{error}</p>
          <button
            onClick={startCamera}
            className="rounded-[4px] bg-zinc-800 px-4 py-2 text-xs font-medium text-white hover:bg-zinc-700"
          >
            Retry Camera
          </button>
        </div>
      ) : (
        <div className="relative overflow-hidden rounded-[4px] bg-zinc-950 aspect-video border border-zinc-800">
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className="h-full w-full object-cover"
          />
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <div className="h-44 w-44 rounded-[4px] border border-dashed border-[#3E6AE1]/60" />
          </div>
        </div>
      )}

      <div className="flex items-center justify-between pt-2">
        <button
          onClick={toggleFacingMode}
          className="flex items-center gap-1.5 rounded-[4px] border border-zinc-800 bg-zinc-950 px-3.5 h-[40px] text-xs font-medium text-zinc-300 hover:bg-zinc-800 transition-colors duration-300"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          <span>Switch Camera</span>
        </button>

        <button
          onClick={handleCapture}
          disabled={!stream}
          className="flex items-center gap-2 rounded-[4px] bg-[#3E6AE1] px-6 h-[40px] text-xs font-medium text-white hover:bg-[#3459c5] disabled:opacity-50 transition-colors duration-300"
        >
          <Camera className="h-4 w-4" />
          <span>Capture Frame</span>
        </button>
      </div>
    </div>
  );
};
