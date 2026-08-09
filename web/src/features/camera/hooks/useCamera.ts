import { useState, useCallback, useRef, useEffect } from 'react';

export function useCamera() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment');
  const [devices, setDevices] = useState<MediaDeviceInfo[]>([]);
  const [selectedDeviceId, setSelectedDeviceId] = useState<string>('');
  const [hasTorch, setHasTorch] = useState<boolean>(false);
  const [isTorchOn, setIsTorchOn] = useState<boolean>(false);
  const [capturedPreview, setCapturedPreview] = useState<string | null>(null);

  // Enumerate available camera devices
  const updateDeviceList = useCallback(async () => {
    try {
      if (!navigator.mediaDevices?.enumerateDevices) return;
      const allDevices = await navigator.mediaDevices.enumerateDevices();
      const videoInputs = allDevices.filter((d) => d.kind === 'videoinput');
      setDevices(videoInputs);
    } catch (err) {
      console.warn('Could not enumerate media devices:', err);
    }
  }, []);

  const stopStream = useCallback(() => {
    if (stream) {
      stream.getTracks().forEach((track) => {
        track.stop();
      });
      setStream(null);
    }
    setIsTorchOn(false);
    setHasTorch(false);
  }, [stream]);

  const startCamera = useCallback(
    async (overrideDeviceId?: string, overrideFacingMode?: 'environment' | 'user') => {
      setError(null);
      setCapturedPreview(null);

      // Stop existing stream tracks
      if (stream) {
        stream.getTracks().forEach((t) => t.stop());
        setStream(null);
      }

      const targetFacingMode = overrideFacingMode || facingMode;
      const targetDeviceId = overrideDeviceId !== undefined ? overrideDeviceId : selectedDeviceId;

      try {
        const videoConstraints: MediaTrackConstraints = targetDeviceId
          ? { deviceId: { exact: targetDeviceId } }
          : {
              facingMode: { ideal: targetFacingMode },
              width: { ideal: 1920, max: 3840 },
              height: { ideal: 1080, max: 2160 }
            };

        const mediaStream = await navigator.mediaDevices.getUserMedia({
          video: videoConstraints,
          audio: false
        });

        setStream(mediaStream);

        if (videoRef.current) {
          videoRef.current.srcObject = mediaStream;
        }

        // Check torch support on mobile video track
        const videoTrack = mediaStream.getVideoTracks()[0];
        if (videoTrack && typeof videoTrack.getCapabilities === 'function') {
          const capabilities = videoTrack.getCapabilities() as { torch?: boolean };
          setHasTorch(Boolean(capabilities.torch));
        } else {
          setHasTorch(false);
        }

        // Update list of camera devices now that permission is granted
        updateDeviceList();
      } catch (err: unknown) {
        console.error('Camera access error:', err);
        setError('Could not access phone camera. Please grant camera permission in your mobile browser settings.');
      }
    },
    // We intentionally exclude 'stream' from dependencies to prevent infinite loop re-renders
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [facingMode, selectedDeviceId, updateDeviceList]
  );

  const toggleFacingMode = useCallback(() => {
    const nextMode = facingMode === 'environment' ? 'user' : 'environment';
    setFacingMode(nextMode);
    setSelectedDeviceId(''); // Reset specific device selection to trigger facingMode search
    startCamera('', nextMode);
  }, [facingMode, startCamera]);

  const selectDevice = useCallback(
    (deviceId: string) => {
      setSelectedDeviceId(deviceId);
      startCamera(deviceId);
    },
    [startCamera]
  );

  const toggleTorch = useCallback(async () => {
    if (!stream || !hasTorch) return;
    const videoTrack = stream.getVideoTracks()[0];
    if (!videoTrack) return;

    try {
      const nextState = !isTorchOn;
      // TS error workaround for torch property in MediaTrackConstraints
      await (videoTrack.applyConstraints as (constraints: unknown) => Promise<void>)({
        advanced: [{ torch: nextState }]
      });
      setIsTorchOn(nextState);
    } catch (err) {
      console.warn('Failed to toggle torch:', err);
    }
  }, [stream, hasTorch, isTorchOn]);

  const takeSnapshot = (): string | null => {
    if (!videoRef.current) return null;
    const video = videoRef.current;
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth || 1280;
    canvas.height = video.videoHeight || 720;

    const ctx = canvas.getContext('2d');
    if (ctx) {
      // Mirror image if using front camera
      if (facingMode === 'user') {
        ctx.translate(canvas.width, 0);
        ctx.scale(-1, 1);
      }
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      const dataUrl = canvas.toDataURL('image/png');
      setCapturedPreview(dataUrl);
      return dataUrl;
    }
    return null;
  };

  const clearSnapshot = () => {
    setCapturedPreview(null);
  };

  const confirmSnapshot = (): string | null => {
    if (capturedPreview) {
      const result = capturedPreview;
      stopStream();
      return result;
    }
    return takeSnapshot();
  };

  useEffect(() => {
    updateDeviceList();
  }, [updateDeviceList]);

  return {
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
  };
}
