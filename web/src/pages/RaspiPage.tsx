import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Cpu, Wifi, WifiOff, Clock, Thermometer, Activity, 
  AlertTriangle, ShieldAlert, CheckCircle, 
  History, Settings, Camera, ShieldCheck
} from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { MobileBottomNav } from '../components/MobileBottomNav';
import { Footer } from '../components/Footer';
import { useScanHistory } from '../features/history/hooks/useScanHistory';
import { getSpeciesMetadata } from '../features/classification/config/speciesCatalog';
import type { SpeciesMetadata } from '../features/classification/types';

interface DetectionPayload {
  image: string;
  gradCamImage?: string;
  predictions: Array<{
    label: string;
    confidence: number;
  }>;
  inferenceTimeMs: number;
  deviceInfo?: {
    cpuTemp?: string;
    cpuLoad?: string;
  };
  timestamp: string;
  isCached?: boolean;
}

export const RaspiPage: React.FC = () => {
  const navigate = useNavigate();
  const { history: scanHistory, addRecord } = useScanHistory();

  // Connection settings
  const [wsUrl, setWsUrl] = useState<string>('ws://localhost:5001');
  const [showSettings, setShowSettings] = useState<boolean>(false);

  // States
  const [socket, setSocket] = useState<WebSocket | null>(null);
  const [isConnected, setIsConnected] = useState<boolean>(false);
  const [isReconnecting, setIsReconnecting] = useState<boolean>(false);
  const [isPiOnline, setIsPiOnline] = useState<boolean>(false);
  const [lastDetection, setLastDetection] = useState<DetectionPayload | null>(null);
  const [remoteHistory, setRemoteHistory] = useState<DetectionPayload[]>([]);
  const [showAttentionMap, setShowAttentionMap] = useState<boolean>(false);

  // Telemetry trackers
  const [fps, setFps] = useState<number>(0);
  const lastFrameTimeRef = useRef<number>(0);
  const frameCountRef = useRef<number>(0);
  const fpsIntervalRef = useRef<any>(null);

  // Auto-reconnect reference
  const reconnectTimeoutRef = useRef<any>(null);

  const connectWebSocket = (targetUrl: string) => {
    if (socket) {
      socket.close();
    }

    setIsReconnecting(true);
    console.log(`[WS] Connecting to ${targetUrl}...`);

    try {
      const ws = new WebSocket(targetUrl);

      ws.onopen = () => {
        console.log('[WS] Connected to Server');
        setIsConnected(true);
        setIsReconnecting(false);
        // Register as a web monitoring client
        ws.send(JSON.stringify({ type: 'register', role: 'web' }));
      };

      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          
          if (data.type === 'deviceStatus') {
            setIsPiOnline(data.online);
          } else if (data.type === 'detection') {
            setIsPiOnline(true);
            setLastDetection(data);
            
            // Calculate FPS
            const now = performance.now();
            if (lastFrameTimeRef.current > 0) {
              frameCountRef.current += 1;
            } else {
              lastFrameTimeRef.current = now;
            }

            // Append to remote history log
            setRemoteHistory(prev => {
              // Avoid duplicates if cached frame comes on connect
              if (prev.some(item => item.timestamp === data.timestamp)) {
                return prev;
              }
              const next = [data, ...prev];
              return next.slice(0, 10); // Keep last 10 records
            });

            // Automatically log to app-wide history database if it's a new high-confidence result
            if (!data.isCached && data.predictions && data.predictions.length > 0) {
              const top = data.predictions[0];
              if (top.confidence > 0.7) {
                const metadata = getSpeciesMetadata(top.label);
                addRecord(data.image, `Raspberry Pi: ${metadata.commonName}`, {
                  modelId: 'raspberry-pi-edge',
                  modelName: 'Pi-ResNet50',
                  topPrediction: {
                    label: top.label,
                    confidence: top.confidence,
                    percentage: Math.round(top.confidence * 1000) / 10,
                    species: metadata
                  },
                  topK: data.predictions.map((p: any) => ({
                    label: p.label,
                    confidence: p.confidence,
                    percentage: Math.round(p.confidence * 1000) / 10,
                    species: getSpeciesMetadata(p.label)
                  })),
                  inferenceTimeMs: data.inferenceTimeMs,
                  preprocessTimeMs: 0,
                  executionLocation: 'Raspberry Pi Edge Node',
                  runtime: 'ONNX Runtime',
                  isMock: false,
                  timestamp: new Date().toISOString()
                });
              }
            }
          }
        } catch (err) {
          console.error('[WS] Failed to parse message:', err);
        }
      };

      ws.onclose = () => {
        console.log('[WS] Connection closed. Attempting reconnect...');
        setIsConnected(false);
        setIsPiOnline(false);
        
        // Trigger auto reconnect after 3 seconds
        reconnectTimeoutRef.current = setTimeout(() => {
          connectWebSocket(targetUrl);
        }, 3000);
      };

      ws.onerror = (err) => {
        console.error('[WS] Connection error:', err);
        ws.close();
      };

      setSocket(ws);
    } catch (e) {
      console.error('[WS] Failed to initiate connection:', e);
      setIsReconnecting(false);
      setIsConnected(false);
    }
  };

  useEffect(() => {
    connectWebSocket(wsUrl);

    // Track FPS periodically
    fpsIntervalRef.current = setInterval(() => {
      if (frameCountRef.current > 0) {
        setFps(frameCountRef.current);
        frameCountRef.current = 0;
      } else {
        setFps(0);
      }
    }, 1000);

    return () => {
      if (socket) socket.close();
      if (reconnectTimeoutRef.current) clearTimeout(reconnectTimeoutRef.current);
      if (fpsIntervalRef.current) clearInterval(fpsIntervalRef.current);
    };
  }, [wsUrl]);

  // Extract metadata of the top prediction
  const topPrediction = lastDetection?.predictions?.[0] || null;
  const speciesMeta: SpeciesMetadata | null = topPrediction 
    ? getSpeciesMetadata(topPrediction.label) 
    : null;

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 font-sans antialiased flex flex-col selection:bg-[#3E6AE1] selection:text-white">
      <Navbar
        onOpenHistory={() => navigate('/?history=true')}
        onOpenCamera={() => navigate('/')}
        historyCount={scanHistory.length}
      />

      <main className="mx-auto w-full max-w-7xl flex-1 px-3.5 sm:px-6 py-6 pb-24 md:pb-6 space-y-6">
        
        {/* Connection status header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-800 pb-5">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Cpu className="h-6 w-6 text-[#3E6AE1]" />
              <h1 className="text-xl font-bold tracking-tight text-white sm:text-2xl">
                Raspberry Pi Remote Receiver
              </h1>
            </div>
            <p className="text-xs text-zinc-400">
              Live Edge ML telemetry and webcam stream broadcasted from embedded hardware nodes.
            </p>
          </div>

          <div className="flex items-center gap-2">
            {/* Server Connection Status */}
            <div className={`flex items-center gap-1.5 rounded-[4px] px-3 py-1.5 text-xs font-mono border ${
              isConnected 
                ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30' 
                : isReconnecting 
                  ? 'bg-amber-500/10 text-amber-300 border-amber-500/30 animate-pulse' 
                  : 'bg-rose-500/10 text-rose-400 border-rose-500/30'
            }`}>
              {isConnected ? (
                <>
                  <span className="h-2 w-2 rounded-full bg-emerald-500 animate-ping" />
                  <span>HUB: ONLINE</span>
                </>
              ) : isReconnecting ? (
                <>
                  <span className="h-2 w-2 rounded-full bg-amber-500" />
                  <span>HUB: RECONNECTING...</span>
                </>
              ) : (
                <>
                  <span className="h-2 w-2 rounded-full bg-rose-500" />
                  <span>HUB: OFFLINE</span>
                </>
              )}
            </div>

            {/* Pi Device Status */}
            <div className={`flex items-center gap-1.5 rounded-[4px] px-3 py-1.5 text-xs font-mono border ${
              isPiOnline 
                ? 'bg-cyan-500/10 text-cyan-400 border-cyan-500/30' 
                : 'bg-zinc-900 text-zinc-500 border-zinc-800'
            }`}>
              {isPiOnline ? (
                <>
                  <Wifi className="h-3.5 w-3.5 text-cyan-400" />
                  <span>NODE: ACTIVE</span>
                </>
              ) : (
                <>
                  <WifiOff className="h-3.5 w-3.5 text-zinc-600" />
                  <span>NODE: INACTIVE</span>
                </>
              )}
            </div>

            <button
              onClick={() => setShowSettings(!showSettings)}
              className="flex h-[34px] w-[34px] items-center justify-center rounded-[4px] border border-zinc-800 bg-zinc-900 text-zinc-400 hover:text-white transition-colors"
              title="Settings"
            >
              <Settings className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Server Setting panel */}
        {showSettings && (
          <div className="rounded-[4px] border border-zinc-800 bg-zinc-900/60 p-4 space-y-3 animate-in fade-in duration-200">
            <h3 className="text-xs font-bold text-white uppercase tracking-wider">Receiver Settings</h3>
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="flex-1 space-y-1">
                <label className="text-[10px] font-mono text-zinc-500 uppercase">Hub WebSocket URL</label>
                <input
                  type="text"
                  value={wsUrl}
                  onChange={(e) => setWsUrl(e.target.value)}
                  placeholder="ws://192.168.1.100:5001"
                  className="w-full rounded-[4px] border border-zinc-800 bg-zinc-950 px-3 h-[38px] text-xs font-mono text-white focus:border-[#3E6AE1] focus:outline-none"
                />
              </div>
              <div className="flex items-end">
                <button
                  onClick={() => connectWebSocket(wsUrl)}
                  className="w-full sm:w-auto px-4 h-[38px] rounded-[4px] bg-[#3E6AE1] hover:bg-[#3459c5] text-xs font-medium text-white transition-colors duration-200"
                >
                  Reconnect Client
                </button>
              </div>
            </div>
            <p className="text-[10px] text-zinc-500 font-mono">
              Note: The WebSocket receiver hub matches the Node server started by `pnpm run server` or `node server.js`.
            </p>
          </div>
        )}

        {/* Dashboard Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* Left: Stream Viewfinder and Telemetries */}
          <div className="lg:col-span-6 space-y-6">
            
            {/* Stream Box */}
            <div className="relative overflow-hidden rounded-[4px] border border-zinc-800 bg-zinc-950 aspect-video flex flex-col justify-center items-center shadow-lg group">
              {lastDetection?.image ? (
                <>
                  <img
                    src={showAttentionMap && lastDetection.gradCamImage ? lastDetection.gradCamImage : lastDetection.image}
                    alt="Live Stream Frame"
                    className="max-h-full max-w-full object-contain"
                  />
                  {/* Streaming overlay */}
                  <div className="absolute top-3 left-3 flex items-center gap-1.5 rounded-[3px] bg-red-600/90 px-2 py-0.5 text-[9px] font-bold text-white tracking-widest uppercase">
                    <span className="h-1.5 w-1.5 rounded-full bg-white animate-ping" />
                    <span>LIVE</span>
                  </div>

                  {/* Grad-CAM Heatmap Activation Map Switcher overlay */}
                  {lastDetection.gradCamImage && (
                    <div className="absolute bottom-3 left-3 z-10">
                      <button
                        onClick={() => setShowAttentionMap(!showAttentionMap)}
                        className={`flex items-center gap-1.5 rounded-[4px] px-2.5 py-1.5 text-[10px] font-mono border backdrop-blur-md transition-colors duration-300 font-semibold cursor-pointer ${
                          showAttentionMap
                            ? 'bg-cyan-500/25 text-cyan-300 border-cyan-500/40 hover:bg-cyan-500/35'
                            : 'bg-zinc-950/70 text-zinc-400 border-zinc-800 hover:text-white hover:bg-zinc-900/80'
                        }`}
                      >
                        <Activity className="h-3.5 w-3.5" />
                        <span>{showAttentionMap ? 'Hide AI Attention' : 'Show AI Attention'}</span>
                      </button>
                    </div>
                  )}

                  {/* FPS/Cached indicator */}
                  <div className="absolute top-3 right-3 rounded-[3px] bg-zinc-950/80 px-2 py-0.5 text-[9px] font-mono text-zinc-300 border border-zinc-800">
                    {lastDetection.isCached ? 'CACHED FRAME' : `${fps} FPS`}
                  </div>
                </>
              ) : (
                <div className="flex flex-col items-center justify-center p-8 text-center text-zinc-500 space-y-3">
                  <div className="relative flex items-center justify-center h-12 w-12 rounded-full bg-zinc-900 border border-zinc-800">
                    <Camera className="h-6 w-6 stroke-1 text-zinc-400 animate-pulse" />
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs font-semibold text-zinc-300">Waiting for Remote Stream</p>
                    <p className="text-[10px] text-zinc-500 max-w-xs leading-relaxed">
                      Run the Python client script on your Raspberry Pi (or simulation mode on PC) to begin broadcasting camera frames.
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Telemetry panel */}
            <div className="rounded-[4px] border border-zinc-800 bg-zinc-900/40 p-5 space-y-4 shadow-xl">
              <div className="flex items-center gap-1.5 border-b border-zinc-800/80 pb-3">
                <Activity className="h-4 w-4 text-[#3E6AE1]" />
                <h3 className="text-xs font-bold text-white uppercase tracking-wider">Node Telemetries</h3>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {/* Temp */}
                <div className="bg-zinc-950/40 border border-zinc-800/60 rounded-[4px] p-3 space-y-1.5">
                  <div className="flex items-center gap-1 text-[10px] font-mono text-zinc-500">
                    <Thermometer className="h-3.5 w-3.5" />
                    <span>CPU TEMP</span>
                  </div>
                  <p className="text-base font-bold text-white font-mono">
                    {lastDetection?.deviceInfo?.cpuTemp || '-- °C'}
                  </p>
                </div>

                {/* Load */}
                <div className="bg-zinc-950/40 border border-zinc-800/60 rounded-[4px] p-3 space-y-1.5">
                  <div className="flex items-center gap-1 text-[10px] font-mono text-zinc-500">
                    <Cpu className="h-3.5 w-3.5" />
                    <span>CPU LOAD</span>
                  </div>
                  <p className="text-base font-bold text-white font-mono">
                    {lastDetection?.deviceInfo?.cpuLoad || '-- %'}
                  </p>
                </div>

                {/* Latency */}
                <div className="bg-zinc-950/40 border border-zinc-800/60 rounded-[4px] p-3 space-y-1.5">
                  <div className="flex items-center gap-1 text-[10px] font-mono text-zinc-500">
                    <Clock className="h-3.5 w-3.5" />
                    <span>INFERENCE</span>
                  </div>
                  <p className="text-base font-bold text-cyan-400 font-mono">
                    {lastDetection?.inferenceTimeMs ? `${lastDetection.inferenceTimeMs} ms` : '-- ms'}
                  </p>
                </div>

                {/* FPS */}
                <div className="bg-zinc-950/40 border border-zinc-800/60 rounded-[4px] p-3 space-y-1.5">
                  <div className="flex items-center gap-1 text-[10px] font-mono text-zinc-500">
                    <Activity className="h-3.5 w-3.5" />
                    <span>FPS FEED</span>
                  </div>
                  <p className="text-base font-bold text-emerald-400 font-mono">
                    {isConnected ? `${fps} FPS` : '0 FPS'}
                  </p>
                </div>
              </div>
            </div>

          </div>

          {/* Right: Remote Classification details */}
          <div className="lg:col-span-6 space-y-6">
            
            {speciesMeta && topPrediction && lastDetection ? (
              <div className="space-y-4">
                {/* Result Card */}
                <div className="rounded-[4px] border border-zinc-800 bg-zinc-900/60 p-5 sm:p-6 space-y-4 shadow-xl">
                  <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
                    <div>
                      <span className="text-[10px] font-mono text-zinc-400 uppercase tracking-wider">
                        Primary Species Match
                      </span>
                      <h2 className="text-lg sm:text-2xl font-bold text-white leading-tight">
                        {speciesMeta.commonName}
                      </h2>
                      <p className="text-xs font-mono text-zinc-400 italic mt-0.5">
                        {speciesMeta.scientificName}
                      </p>
                    </div>

                    <span className={`rounded-[4px] px-2.5 py-1 text-xs font-semibold uppercase tracking-wider border font-sans ${speciesMeta.badgeColor}`}>
                      {speciesMeta.edibility}
                    </span>
                  </div>

                  {/* Confidence meter */}
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs font-mono">
                      <span className="text-zinc-400">Match Confidence:</span>
                      <span className="text-white font-bold">{Math.round(topPrediction.confidence * 1000) / 10}%</span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-zinc-950 overflow-hidden border border-zinc-850">
                      <div 
                        className="h-full bg-[#3E6AE1] rounded-full transition-all duration-500 ease-out" 
                        style={{ width: `${topPrediction.confidence * 100}%` }}
                      />
                    </div>
                  </div>

                  {/* Warning notice if toxic/deadly */}
                  {speciesMeta.warning && (
                    <div className="flex gap-2.5 items-start rounded-[4px] border border-rose-500/30 bg-rose-950/20 p-3.5 text-xs text-rose-300 animate-in shake duration-300">
                      <ShieldAlert className="h-4 w-4 shrink-0 text-rose-400 mt-0.5" />
                      <div>
                        <span className="font-bold text-rose-200">SAFETY ALERT:</span> {speciesMeta.warning}
                      </div>
                    </div>
                  )}

                  {/* Bio Description */}
                  <div className="space-y-1">
                    <h4 className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider">Botanical Profile</h4>
                    <p className="text-xs text-zinc-300 leading-relaxed">{speciesMeta.description}</p>
                  </div>

                  {/* Habitat */}
                  <div className="space-y-1">
                    <h4 className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider">Ecological Habitat</h4>
                    <p className="text-xs text-zinc-400">{speciesMeta.habitat}</p>
                  </div>

                  {/* Key Features list */}
                  <div className="space-y-1.5">
                    <h4 className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider">Key Identification Markers</h4>
                    <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1 text-[11px] text-zinc-300 font-mono">
                      {speciesMeta.keyFeatures.map((feat, i) => (
                        <li key={i} className="flex items-center gap-1.5">
                          <CheckCircle className="h-3 w-3 text-emerald-500 shrink-0" />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Timestamp info */}
                  <div className="pt-3 border-t border-zinc-850 flex justify-between text-[10px] font-mono text-zinc-500">
                    <span>Edge Device: Raspberry Pi</span>
                    <span>Received: {new Date(lastDetection.timestamp).toLocaleTimeString()}</span>
                  </div>
                </div>

                {/* Secondary classifications (Top-K) */}
                {lastDetection.predictions.length > 1 && (
                  <div className="rounded-[4px] border border-zinc-800 bg-zinc-900/40 p-4 space-y-3 shadow-md">
                    <h4 className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">
                      Alternative Predictions (Top-K logits)
                    </h4>
                    <div className="space-y-2">
                      {lastDetection.predictions.slice(1).map((pred, i) => {
                        const meta = getSpeciesMetadata(pred.label);
                        return (
                          <div key={i} className="flex items-center justify-between text-xs py-1 border-b border-zinc-850/60 last:border-b-0">
                            <div className="flex items-center gap-2">
                              <span className="text-zinc-500 font-mono">#{i + 2}</span>
                              <span className="font-semibold text-white">{meta.commonName}</span>
                              <span className="text-[10px] text-zinc-400 italic">({meta.scientificName})</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <span className={`text-[9px] px-1 rounded-sm border scale-90 ${meta.badgeColor}`}>
                                {meta.edibility}
                              </span>
                              <span className="font-mono font-bold text-zinc-300">
                                {Math.round(pred.confidence * 1000) / 10}%
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="rounded-[4px] border border-zinc-850 bg-zinc-900/40 p-6 space-y-5 shadow-xl">
                <div className="space-y-1.5">
                  <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
                    <ShieldCheck className="h-4 w-4 text-[#3E6AE1]" />
                    Connection Quickstart
                  </h3>
                  <p className="text-xs text-zinc-400 leading-relaxed">
                    Set up your local Raspberry Pi client script to communicate with this browser console:
                  </p>
                </div>

                <div className="space-y-3.5 text-xs font-mono">
                  {/* Step 1 */}
                  <div className="space-y-1 bg-zinc-950/60 border border-zinc-850 rounded-[4px] p-3">
                    <span className="text-[10px] text-[#3E6AE1] font-bold">1. SETUP WORKSPACE</span>
                    <p className="text-zinc-300">Open the `raspi/` folder inside the workspace. All required execution assets are prepared inside it.</p>
                  </div>

                  {/* Step 2 */}
                  <div className="space-y-1 bg-zinc-950/60 border border-zinc-850 rounded-[4px] p-3">
                    <span className="text-[10px] text-[#3E6AE1] font-bold">2. INSTALL PYTHON PACKAGES</span>
                    <pre className="text-emerald-400 overflow-x-auto text-[11px] pt-1">
                      pip install websocket-client requests opencv-python pillow numpy
                    </pre>
                  </div>

                  {/* Step 3 */}
                  <div className="space-y-1 bg-zinc-950/60 border border-zinc-850 rounded-[4px] p-3">
                    <span className="text-[10px] text-[#3E6AE1] font-bold">3. RUN CLIENT SCRIPT</span>
                    <pre className="text-emerald-400 overflow-x-auto text-[11px] pt-1">
                      python raspi/detect_and_send.py --server ws://localhost:5001 --mock
                    </pre>
                  </div>
                </div>

                <div className="flex gap-2 rounded-[4px] border border-zinc-800 bg-zinc-950/30 p-3 text-[11px] text-zinc-400">
                  <AlertTriangle className="h-4 w-4 shrink-0 text-amber-500 mt-0.5" />
                  <span>
                    Omit the <code className="text-zinc-200">--mock</code> flag to run true hardware ONNX predictions on the Pi. The model weights should be placed in the public models path.
                  </span>
                </div>
              </div>
            )}

          </div>

        </div>

        {/* History Log Section */}
        {remoteHistory.length > 0 && (
          <div className="rounded-[4px] border border-zinc-800 bg-zinc-900/40 p-5 space-y-4 shadow-xl">
            <div className="flex items-center gap-1.5 border-b border-zinc-800/80 pb-3">
              <History className="h-4 w-4 text-[#3E6AE1]" />
              <h3 className="text-xs font-bold text-white uppercase tracking-wider">Recent Remote Stream Logs</h3>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-zinc-800 text-zinc-500 font-mono">
                    <th className="py-2.5 font-medium">Snapshot</th>
                    <th className="py-2.5 font-medium">Detected Species</th>
                    <th className="py-2.5 font-medium">Confidence</th>
                    <th className="py-2.5 font-medium text-center">Latency</th>
                    <th className="py-2.5 font-medium text-center">Temp / Load</th>
                    <th className="py-2.5 font-medium text-right">Timestamp</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-850">
                  {remoteHistory.map((item, idx) => {
                    const top = item.predictions?.[0];
                    const meta = top ? getSpeciesMetadata(top.label) : null;
                    return (
                      <tr 
                        key={idx} 
                        onClick={() => setLastDetection(item)}
                        className="hover:bg-zinc-900/60 cursor-pointer transition-colors duration-150 group"
                      >
                        <td className="py-2">
                          <div className="h-8 w-12 rounded-[2px] overflow-hidden bg-zinc-950 border border-zinc-800 flex items-center justify-center">
                            <img src={item.image} alt="Thumb" className="max-h-full max-w-full object-cover" />
                          </div>
                        </td>
                        <td className="py-2 font-medium">
                          {meta ? (
                            <div className="flex flex-col">
                              <span className="text-white group-hover:text-[#3E6AE1] transition-colors">{meta.commonName}</span>
                              <span className="text-[10px] text-zinc-500 italic font-mono">{meta.scientificName}</span>
                            </div>
                          ) : (
                            <span className="text-zinc-500">Unclassified</span>
                          )}
                        </td>
                        <td className="py-2 font-mono">
                          {top ? (
                            <div className="flex items-center gap-1.5">
                              <span className="font-bold text-white">{Math.round(top.confidence * 1000) / 10}%</span>
                              <span className={`text-[9px] px-1 rounded-sm scale-90 border leading-none ${meta?.badgeColor}`}>
                                {meta?.edibility}
                              </span>
                            </div>
                          ) : (
                            '--'
                          )}
                        </td>
                        <td className="py-2 text-center font-mono text-cyan-400">
                          {item.inferenceTimeMs} ms
                        </td>
                        <td className="py-2 text-center font-mono text-zinc-400">
                          {item.deviceInfo?.cpuTemp || '--'} / {item.deviceInfo?.cpuLoad || '--'}
                        </td>
                        <td className="py-2 text-right font-mono text-zinc-500">
                          {new Date(item.timestamp).toLocaleTimeString()}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

      </main>

      <Footer />

      {/* Mobile bottom navigations */}
      <MobileBottomNav
        onOpenCamera={() => navigate('/')}
        onOpenHistory={() => navigate('/?history=true')}
        historyCount={scanHistory.length}
      />
    </div>
  );
};

export default RaspiPage;
