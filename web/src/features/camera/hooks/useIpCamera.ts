import { useState, useRef } from 'react';

export function useIpCamera(initialUrl: string = 'https://images.unsplash.com/photo-1543852786-1cf6624b9987?w=800&auto=format&fit=crop&q=80') {
  const ipImageRef = useRef<HTMLImageElement>(null);
  const [ipUrl, setIpUrl] = useState<string>(initialUrl);
  const [activeIpStreamUrl, setActiveIpStreamUrl] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const connectStream = (url?: string) => {
    const targetUrl = (url || ipUrl).trim();
    if (!targetUrl) return;
    setError(null);
    setIsLoading(true);
    setActiveIpStreamUrl(targetUrl);
  };

  const captureFrame = (): { dataUrl: string | null; error: string | null } => {
    if (!ipImageRef.current) return { dataUrl: null, error: 'No image element ref' };

    const img = ipImageRef.current;
    const canvas = document.createElement('canvas');
    canvas.width = img.naturalWidth || img.width || 640;
    canvas.height = img.naturalHeight || img.height || 480;

    const ctx = canvas.getContext('2d');
    if (ctx) {
      try {
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/png');
        return { dataUrl, error: null };
      } catch (err) {
        console.error('IP camera canvas draw error (CORS):', err);
        const corsErr = 'CORS restriction on IP stream. Ensure the IP Camera stream allows cross-origin images or use local proxy.';
        setError(corsErr);
        return { dataUrl: null, error: corsErr };
      }
    }
    return { dataUrl: null, error: 'Context 2d error' };
  };

  return {
    ipImageRef,
    ipUrl,
    setIpUrl,
    activeIpStreamUrl,
    setActiveIpStreamUrl,
    error,
    setError,
    isLoading,
    setIsLoading,
    connectStream,
    captureFrame
  };
}
