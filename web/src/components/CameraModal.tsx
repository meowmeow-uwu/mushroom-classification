import React, { useRef, useState, useEffect, useCallback } from 'react';
import { Camera, X, RefreshCw, AlertTriangle, Wifi, Globe, Play } from 'lucide-react';

interface CameraModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCapture: (dataUrl: string) => void;
  initialTab?: 'device' | 'ip';
}

export const CameraModal: React.FC<CameraModalProps> = ({
  isOpen,
  onClose,
  onCapture,
  initialTab = 'device'
}) => {
  const [activeTab, setActiveTab] = useState<'device' | 'ip'>(initialTab);

  // Device Camera state
  const videoRef = useRef<HTMLVideoElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [deviceError, setDeviceError] = useState<string | null>(null);
  const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment');

  // IP Camera state
  const ipImageRef = useRef<HTMLImageElement>(null);
  const [ipUrl, setIpUrl] = useState<string>('https://images.unsplash.com/photo-1543852786-1cf6624b9987?w=800&auto=format&fit=crop&q=80');
  const [activeIpStreamUrl, setActiveIpStreamUrl] = useState<string>('');
  const [ipError, setIpError] = useState<string | null>(null);
  const [isIpLoading, setIsIpLoading] = useState<boolean>(false);

  useEffect(() => {
    if (isOpen) {
      setActiveTab(initialTab);
    }
  }, [isOpen, initialTab]);

  // Device Camera Stream Controls
  const stopStream = useCallback(() => {
    if (stream) {
      stream.getTracks().forEach((t) => t.stop());
      setStream(null);
    }
  }, [stream]);

  const startDeviceCamera = useCallback(async () => {
    setDeviceError(null);
    stopStream();

    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: facingMode,
          width: { ideal: 1280 },
          height: { ideal: 720 }
        },
        audio: false
      });
      setStream(mediaStream);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
    } catch (err: unknown) {
      console.error('Device camera access error:', err);
      setDeviceError('Could not access device camera. Please check browser permissions.');
    }
  }, [facingMode, stopStream]);

  useEffect(() => {
    if (!isOpen || activeTab !== 'device') {
      stopStream();
      return;
    }

    startDeviceCamera();

    return () => {
      stopStream();
    };
  }, [isOpen, activeTab, facingMode, startDeviceCamera, stopStream]);

  // Capture Device Camera Frame
  const handleTakeDeviceSnapshot = () => {
    if (!videoRef.current) return;

    const video = videoRef.current;
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;

    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      const dataUrl = canvas.toDataURL('image/png');
      stopStream();
      onCapture(dataUrl);
    }
  };

  // Connect IP Camera Stream
  const handleConnectIpCamera = () => {
    if (!ipUrl.trim()) return;
    setIpError(null);
    setIsIpLoading(true);
    setActiveIpStreamUrl(ipUrl.trim());
  };

  // Capture IP Camera Stream Frame
  const handleTakeIpSnapshot = () => {
    if (!ipImageRef.current) return;

    const img = ipImageRef.current;
    const canvas = document.createElement('canvas');
    canvas.width = img.naturalWidth || img.width || 640;
    canvas.height = img.naturalHeight || img.height || 480;

    const ctx = canvas.getContext('2d');
    if (ctx) {
      try {
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/png');
        onCapture(dataUrl);
      } catch (err) {
        console.error('IP camera canvas draw error (CORS):', err);
        setIpError('CORS restriction on IP stream. Ensure the IP Camera stream allows cross-origin images or use local proxy.');
      }
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/80 p-4 backdrop-blur-md">
      <div className="relative w-full max-w-xl overflow-hidden rounded-[4px] border border-zinc-800 bg-zinc-900 p-6 shadow-2xl space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
          <div className="flex items-center gap-2 text-white">
            <Camera className="h-5 w-5 text-[#3E6AE1]" />
            <h3 className="font-medium text-base">Live Camera Feeds</h3>
          </div>
          <button
            onClick={() => {
              stopStream();
              onClose();
            }}
            className="rounded-[4px] p-1 text-zinc-400 hover:bg-zinc-800 hover:text-white transition-colors duration-300"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Source Tabs */}
        <div className="flex border-b border-zinc-800">
          <button
            onClick={() => setActiveTab('device')}
            className={`flex items-center gap-2 px-4 py-2 text-xs font-medium border-b-2 transition-colors duration-300 ${
              activeTab === 'device'
                ? 'border-[#3E6AE1] text-white'
                : 'border-transparent text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <Camera className="h-3.5 w-3.5" />
            <span>Local Device Camera</span>
          </button>

          <button
            onClick={() => setActiveTab('ip')}
            className={`flex items-center gap-2 px-4 py-2 text-xs font-medium border-b-2 transition-colors duration-300 ${
              activeTab === 'ip'
                ? 'border-[#3E6AE1] text-white'
                : 'border-transparent text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <Wifi className="h-3.5 w-3.5" />
            <span>IP Network Camera</span>
          </button>
        </div>

        {/* Tab 1: Local Device Camera */}
        {activeTab === 'device' && (
          <div className="space-y-4">
            {deviceError ? (
              <div className="flex flex-col items-center justify-center p-8 text-center">
                <AlertTriangle className="h-10 w-10 text-rose-500 mb-3" />
                <p className="text-xs text-zinc-300 mb-4">{deviceError}</p>
                <button
                  onClick={startDeviceCamera}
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
                onClick={() => setFacingMode((prev) => (prev === 'environment' ? 'user' : 'environment'))}
                className="flex items-center gap-1.5 rounded-[4px] border border-zinc-800 bg-zinc-950 px-3.5 h-[40px] text-xs font-medium text-zinc-300 hover:bg-zinc-800 transition-colors duration-300"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                <span>Switch Camera</span>
              </button>

              <button
                onClick={handleTakeDeviceSnapshot}
                disabled={!stream}
                className="flex items-center gap-2 rounded-[4px] bg-[#3E6AE1] px-6 h-[40px] text-xs font-medium text-white hover:bg-[#3459c5] disabled:opacity-50 transition-colors duration-300"
              >
                <Camera className="h-4 w-4" />
                <span>Capture Frame</span>
              </button>
            </div>
          </div>
        )}

        {/* Tab 2: IP Network Camera Stream */}
        {activeTab === 'ip' && (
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
                  onClick={handleConnectIpCamera}
                  className="flex items-center gap-1.5 rounded-[4px] bg-[#3E6AE1] px-4 h-[40px] text-xs font-medium text-white hover:bg-[#3459c5] transition-colors duration-300"
                >
                  <Play className="h-3.5 w-3.5 fill-white" />
                  <span>Connect</span>
                </button>
              </div>

              {/* IP Camera Quick Examples */}
              <div className="flex items-center gap-2 text-[10px] text-zinc-500 font-mono pt-1">
                <span>Presets:</span>
                <button
                  type="button"
                  onClick={() => {
                    const preset = 'http://192.168.1.100:8080/video';
                    setIpUrl(preset);
                    setActiveIpStreamUrl(preset);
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
                    setActiveIpStreamUrl(preset);
                  }}
                  className="underline hover:text-zinc-300"
                >
                  Demo Live Stream
                </button>
              </div>
            </div>

            {/* IP Camera Video / Frame Viewport */}
            <div className="relative overflow-hidden rounded-[4px] bg-zinc-950 aspect-video border border-zinc-800 flex items-center justify-center">
              {activeIpStreamUrl ? (
                <>
                  <img
                    ref={ipImageRef}
                    src={activeIpStreamUrl}
                    alt="IP Camera Feed"
                    crossOrigin="anonymous"
                    onLoad={() => setIsIpLoading(false)}
                    onError={() => {
                      setIsIpLoading(false);
                      setIpError('Could not load IP Camera stream. Verify IP address, port, and network accessibility.');
                    }}
                    className="max-h-full max-w-full object-contain"
                  />
                  {isIpLoading && (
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

            {ipError && (
              <div className="flex items-center gap-2 rounded-[4px] border border-rose-500/30 bg-rose-950/30 p-2.5 text-xs text-rose-300">
                <AlertTriangle className="h-4 w-4 shrink-0 text-rose-400" />
                <span>{ipError}</span>
              </div>
            )}

            <div className="flex justify-end pt-2">
              <button
                onClick={handleTakeIpSnapshot}
                disabled={!activeIpStreamUrl}
                className="flex items-center gap-2 rounded-[4px] bg-[#3E6AE1] px-6 h-[40px] text-xs font-medium text-white hover:bg-[#3459c5] disabled:opacity-50 transition-colors duration-300"
              >
                <Camera className="h-4 w-4" />
                <span>Capture IP Frame & Analyze</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
