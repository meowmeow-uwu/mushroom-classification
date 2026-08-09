import React from 'react';
import { Camera, Wifi, Globe, Play, AlertTriangle } from 'lucide-react';
import { useIpCamera } from '../hooks/useIpCamera';

interface IpCameraTabProps {
  onCapture: (dataUrl: string) => void;
}

export const IpCameraTab: React.FC<IpCameraTabProps> = ({ onCapture }) => {
  const {
    ipImageRef,
    ipUrl,
    setIpUrl,
    activeIpStreamUrl,
    error,
    setError,
    isLoading,
    setIsLoading,
    connectStream,
    captureFrame
  } = useIpCamera();

  const handleCapture = () => {
    const { dataUrl } = captureFrame();
    if (dataUrl) {
      onCapture(dataUrl);
    }
  };

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <label className="text-xs font-medium text-zinc-300 flex items-center gap-1.5">
          <Globe className="h-3.5 w-3.5 text-[#3E6AE1]" />
          IP Camera MJPEG / Stream URL
        </label>

        <div className="flex gap-2">
          <input
            type="url"
            value={ipUrl}
            onChange={(e) => setIpUrl(e.target.value)}
            placeholder="http://192.168.1.100:8080/video or http://..."
            className="flex-1 rounded-[4px] border border-zinc-800 bg-zinc-950 px-3 h-[40px] text-xs font-mono text-white placeholder:text-zinc-600 focus:border-[#3E6AE1] focus:outline-none"
          />
          <button
            onClick={() => connectStream()}
            className="flex items-center gap-1.5 rounded-[4px] bg-[#3E6AE1] px-4 h-[40px] text-xs font-medium text-white hover:bg-[#3459c5] transition-colors duration-300"
          >
            <Play className="h-3.5 w-3.5 fill-white" />
            <span>Connect</span>
          </button>
        </div>

        <div className="flex items-center gap-2 text-[10px] text-zinc-500 font-mono pt-1">
          <span>Presets:</span>
          <button
            type="button"
            onClick={() => {
              const preset = 'http://192.168.1.100:8080/video';
              setIpUrl(preset);
              connectStream(preset);
            }}
            className="underline hover:text-zinc-300"
          >
            Android IP Webcam (8080/video)
          </button>
          <span>•</span>
          <button
            type="button"
            onClick={() => {
              const preset = 'https://images.unsplash.com/photo-1543852786-1cf6624b9987?w=800&auto=format&fit=crop&q=80';
              setIpUrl(preset);
              connectStream(preset);
            }}
            className="underline hover:text-zinc-300"
          >
            Demo Live Stream
          </button>
        </div>
      </div>

      <div className="relative overflow-hidden rounded-[4px] bg-zinc-950 aspect-video border border-zinc-800 flex items-center justify-center">
        {activeIpStreamUrl ? (
          <>
            <img
              ref={ipImageRef}
              src={activeIpStreamUrl}
              alt="IP Camera Feed"
              crossOrigin="anonymous"
              onLoad={() => setIsLoading(false)}
              onError={() => {
                setIsLoading(false);
                setError('Could not load IP Camera stream. Verify IP address, port, and network accessibility.');
              }}
              className="max-h-full max-w-full object-contain"
            />
            {isLoading && (
              <div className="absolute inset-0 flex items-center justify-center bg-zinc-950/80">
                <div className="h-6 w-6 animate-spin rounded-full border-2 border-zinc-700 border-t-[#3E6AE1]" />
              </div>
            )}
          </>
        ) : (
          <div className="flex flex-col items-center justify-center text-center p-6 text-zinc-500">
            <Wifi className="h-8 w-8 stroke-1 mb-2 opacity-50 text-zinc-400" />
            <p className="text-xs">Enter an IP Camera URL above and click Connect</p>
          </div>
        )}
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-[4px] border border-rose-500/30 bg-rose-950/30 p-2.5 text-xs text-rose-300">
          <AlertTriangle className="h-4 w-4 shrink-0 text-rose-400" />
          <span>{error}</span>
        </div>
      )}

      <div className="flex justify-end pt-2">
        <button
          onClick={handleCapture}
          disabled={!activeIpStreamUrl}
          className="flex items-center gap-2 rounded-[4px] bg-[#3E6AE1] px-6 h-[40px] text-xs font-medium text-white hover:bg-[#3459c5] disabled:opacity-50 transition-colors duration-300"
        >
          <Camera className="h-4 w-4" />
          <span>Capture IP Frame & Analyze</span>
        </button>
      </div>
    </div>
  );
};
