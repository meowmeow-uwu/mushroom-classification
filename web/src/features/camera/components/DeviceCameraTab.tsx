import React, { useEffect } from 'react';
import { Camera, RefreshCw, AlertTriangle, Zap, ZapOff, Check, RotateCcw, Sliders } from 'lucide-react';
import { useCamera } from '../hooks/useCamera';

interface DeviceCameraTabProps {
  onCapture: (dataUrl: string) => void;
}

export const DeviceCameraTab: React.FC<DeviceCameraTabProps> = ({ onCapture }) => {
  const {
    videoRef,
    stream,
    error,
    facingMode,
    devices,
    selectedDeviceId,
    hasTorch,
    isTorchOn,
    capturedPreview,
    startCamera,
    stopStream,
    toggleFacingMode,
    selectDevice,
    toggleTorch,
    takeSnapshot,
    clearSnapshot,
    confirmSnapshot
  } = useCamera();

  useEffect(() => {
    startCamera();
    return () => {
      stopStream();
    };
  }, []);

  const handleTakeSnapshot = () => {
    takeSnapshot();
  };

  const handleConfirm = () => {
    const dataUrl = confirmSnapshot();
    if (dataUrl) {
      onCapture(dataUrl);
    }
  };

  return (
    <div className="space-y-4">
      {error ? (
        <div className="flex flex-col items-center justify-center p-6 text-center border border-zinc-800 rounded-[4px] bg-zinc-950">
          <AlertTriangle className="h-10 w-10 text-rose-500 mb-3" />
          <p className="text-xs text-zinc-300 mb-4 max-w-md">{error}</p>
          <button
            onClick={() => startCamera()}
            className="rounded-[4px] bg-[#3E6AE1] px-5 py-2 text-xs font-medium text-white hover:bg-[#3459c5] transition-colors"
          >
            Retry Camera Access
          </button>
        </div>
      ) : capturedPreview ? (
        /* Snapshot Preview Mode */
        <div className="space-y-3">
          <div className="relative overflow-hidden rounded-[4px] bg-zinc-950 aspect-[4/3] sm:aspect-video border border-zinc-800 shadow-inner flex items-center justify-center">
            <img
              src={capturedPreview}
              alt="Captured Specimen Snapshot"
              className="h-full w-full object-contain bg-black"
            />
            <div className="absolute top-3 left-3 rounded-[4px] bg-emerald-500/80 px-2.5 py-1 text-[11px] font-mono text-white backdrop-blur-sm border border-emerald-400/40 flex items-center gap-1.5">
              <Check className="h-3.5 w-3.5" />
              <span>Snapshot Captured</span>
            </div>
          </div>

          <div className="flex items-center justify-between gap-3 pt-1">
            <button
              type="button"
              onClick={clearSnapshot}
              className="flex-1 flex items-center justify-center gap-2 rounded-[4px] border border-zinc-800 bg-zinc-950 h-[44px] text-xs font-medium text-zinc-300 hover:bg-zinc-800 transition-colors"
            >
              <RotateCcw className="h-4 w-4 text-zinc-400" />
              <span>Retake Photo</span>
            </button>

            <button
              type="button"
              onClick={handleConfirm}
              className="flex-1 flex items-center justify-center gap-2 rounded-[4px] bg-[#3E6AE1] h-[44px] text-xs font-medium text-white hover:bg-[#3459c5] shadow-lg shadow-[#3E6AE1]/20 transition-colors"
            >
              <Check className="h-4 w-4" />
              <span>Analyze Specimen</span>
            </button>
          </div>
        </div>
      ) : (
        /* Live Camera Stream Mode */
        <div className="space-y-3">
          {/* Camera Viewfinder */}
          <div className="relative overflow-hidden rounded-[4px] bg-zinc-950 aspect-[4/3] sm:aspect-video border border-zinc-800 shadow-2xl">
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className={`h-full w-full object-cover ${facingMode === 'user' ? 'scale-x-[-1]' : ''}`}
            />

            {/* Viewfinder Target Reticle Overlay */}
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
              <div className="relative h-44 w-44 sm:h-52 sm:w-52 rounded-[4px] border-2 border-dashed border-[#3E6AE1]/70 bg-[#3E6AE1]/5">
                <div className="absolute -top-1 -left-1 h-3 w-3 border-t-2 border-l-2 border-[#3E6AE1]" />
                <div className="absolute -top-1 -right-1 h-3 w-3 border-t-2 border-r-2 border-[#3E6AE1]" />
                <div className="absolute -bottom-1 -left-1 h-3 w-3 border-b-2 border-l-2 border-[#3E6AE1]" />
                <div className="absolute -bottom-1 -right-1 h-3 w-3 border-b-2 border-r-2 border-[#3E6AE1]" />
              </div>
            </div>

            {/* Camera Status Overlay */}
            <div className="absolute top-3 left-3 flex items-center gap-2">
              <span className="rounded-[4px] bg-zinc-900/80 px-2.5 py-1 text-[10px] font-mono text-zinc-300 backdrop-blur-md border border-zinc-700/60 uppercase">
                {facingMode === 'environment' ? '📷 Rear Camera' : '🤳 Front Camera'}
              </span>
            </div>

            {/* Torch Control Button on Viewfinder */}
            {hasTorch && (
              <button
                type="button"
                onClick={toggleTorch}
                className={`absolute top-3 right-3 rounded-[4px] p-2 text-xs font-medium backdrop-blur-md transition-colors border ${
                  isTorchOn
                    ? 'bg-amber-500 text-zinc-950 border-amber-400'
                    : 'bg-zinc-900/80 text-zinc-300 border-zinc-700 hover:bg-zinc-800'
                }`}
                title="Toggle Torch Flashlight"
              >
                {isTorchOn ? <Zap className="h-4 w-4 fill-zinc-950" /> : <ZapOff className="h-4 w-4" />}
              </button>
            )}
          </div>

          {/* Lens Selector (if multiple video inputs detected) */}
          {devices.length > 1 && (
            <div className="flex items-center gap-2 text-xs text-zinc-400 bg-zinc-950 p-2 rounded-[4px] border border-zinc-800">
              <Sliders className="h-3.5 w-3.5 text-[#3E6AE1] shrink-0" />
              <span className="shrink-0 font-mono text-[11px]">Lens:</span>
              <select
                value={selectedDeviceId}
                onChange={(e) => selectDevice(e.target.value)}
                className="w-full bg-zinc-900 text-white rounded-[2px] px-2 py-1 text-xs border border-zinc-800 focus:outline-none focus:border-[#3E6AE1]"
              >
                <option value="">Default ({facingMode === 'environment' ? 'Rear' : 'Front'})</option>
                {devices.map((device, idx) => (
                  <option key={device.deviceId} value={device.deviceId}>
                    {device.label || `Camera Lens ${idx + 1}`}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Action Controls */}
          <div className="flex items-center justify-between gap-3 pt-1">
            <button
              type="button"
              onClick={toggleFacingMode}
              className="flex items-center gap-1.5 rounded-[4px] border border-zinc-800 bg-zinc-950 px-3.5 h-[44px] text-xs font-medium text-zinc-300 hover:bg-zinc-800 transition-colors"
              title="Switch between front & rear camera"
            >
              <RefreshCw className="h-4 w-4 text-zinc-400" />
              <span className="hidden sm:inline">Switch Lens</span>
            </button>

            <button
              type="button"
              onClick={handleTakeSnapshot}
              disabled={!stream}
              className="flex-1 flex items-center justify-center gap-2 rounded-[4px] bg-[#3E6AE1] h-[44px] text-xs font-medium text-white hover:bg-[#3459c5] disabled:opacity-50 shadow-lg shadow-[#3E6AE1]/20 transition-colors"
            >
              <Camera className="h-4 w-4" />
              <span>Snap Specimen Photo</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
