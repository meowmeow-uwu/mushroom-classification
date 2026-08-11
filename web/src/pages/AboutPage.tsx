import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Navbar } from '../components/Navbar';
import { MobileBottomNav } from '../components/MobileBottomNav';
import { Footer } from '../components/Footer';
import { CameraModal } from '../features/camera/components/CameraModal';
import { HistoryDrawer } from '../features/history/components/HistoryDrawer';
import { useScanHistory } from '../features/history/hooks/useScanHistory';
import { Cpu, ShieldCheck, Layers, Zap, CheckCircle2 } from 'lucide-react';

export const AboutPage: React.FC = () => {
  const navigate = useNavigate();
  const { history, clearHistory } = useScanHistory();
  const [isCameraOpen, setIsCameraOpen] = useState<boolean>(false);
  const [isHistoryOpen, setIsHistoryOpen] = useState<boolean>(false);

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 font-sans antialiased flex flex-col selection:bg-[#3E6AE1] selection:text-white">
      <Navbar
        onOpenHistory={() => setIsHistoryOpen(true)}
        onOpenCamera={() => setIsCameraOpen(true)}
        historyCount={history.length}
      />

      <main className="mx-auto w-full max-w-7xl flex-1 px-3.5 sm:px-6 py-6 pb-24 md:pb-6 space-y-8">
        {/* Header Title */}
        <div className="space-y-2 border-b border-zinc-800 pb-6">
          <div className="flex items-center gap-2">
            <Cpu className="h-6 w-6 text-[#3E6AE1]" />
            <h1 className="text-xl font-bold tracking-tight text-white sm:text-3xl">
              Edge AI Technology Architecture
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-zinc-400 max-w-3xl">
            Technical demonstration of executing computer vision neural networks 100% locally in client web browsers using ONNX Runtime Web and WebAssembly SIMD.
          </p>
        </div>

        {/* Execution Flow Steps */}
        <div className="space-y-4">
          <h2 className="text-base sm:text-lg font-bold text-white tracking-tight flex items-center gap-2">
            <Layers className="h-5 w-5 text-[#3E6AE1]" />
            Local Browser Inference Pipeline
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-3 text-xs font-mono">
            <div className="rounded-[4px] border border-zinc-800 bg-zinc-900/60 p-4 space-y-2">
              <span className="text-[#3E6AE1] font-bold text-xs sm:text-sm">01. Capture</span>
              <h3 className="font-bold text-white font-sans text-sm">Image Input</h3>
              <p className="text-zinc-400 font-sans text-[11px]">
                User snaps phone camera photo, captures live webcam frame, or connects IP camera stream.
              </p>
            </div>

            <div className="rounded-[4px] border border-zinc-800 bg-zinc-900/60 p-4 space-y-2">
              <span className="text-[#3E6AE1] font-bold text-xs sm:text-sm">02. Decode</span>
              <h3 className="font-bold text-white font-sans text-sm">Canvas Preprocessing</h3>
              <p className="text-zinc-400 font-sans text-[11px]">
                Offscreen canvas resizes image to 224x224, extracts RGB channels, and normalizes.
              </p>
            </div>

            <div className="rounded-[4px] border border-zinc-800 bg-zinc-900/60 p-4 space-y-2">
              <span className="text-[#3E6AE1] font-bold text-xs sm:text-sm">03. Tensor</span>
              <h3 className="font-bold text-white font-sans text-sm">Float32 Tensor</h3>
              <p className="text-zinc-400 font-sans text-[11px]">
                Preprocessed pixels converted to NCHW shape [1, 3, 224, 224] Float32Array.
              </p>
            </div>

            <div className="rounded-[4px] border border-zinc-800 bg-zinc-900/60 p-4 space-y-2">
              <span className="text-[#3E6AE1] font-bold text-xs sm:text-sm">04. WASM</span>
              <h3 className="font-bold text-white font-sans text-sm">ONNX Inference</h3>
              <p className="text-zinc-400 font-sans text-[11px]">
                ONNX Runtime Web executes WASM SIMD threads on device CPU/GPU without server.
              </p>
            </div>

            <div className="rounded-[4px] border border-zinc-800 bg-zinc-900/60 p-4 space-y-2 sm:col-span-2 md:col-span-1">
              <span className="text-[#3E6AE1] font-bold text-xs sm:text-sm">05. Output</span>
              <h3 className="font-bold text-white font-sans text-sm">Top-K Predictions</h3>
              <p className="text-zinc-400 font-sans text-[11px]">
                Softmax calculates species probabilities, ranking top candidate species.
              </p>
            </div>
          </div>
        </div>

        {/* Key Architectural Pillars */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
          <div className="rounded-[4px] border border-zinc-800 bg-zinc-900/40 p-5 sm:p-6 space-y-3">
            <div className="flex items-center gap-2 text-emerald-400">
              <ShieldCheck className="h-5 w-5" />
              <h3 className="font-bold text-base text-white">0 Server API Calls Guarantee</h3>
            </div>
            <p className="text-xs text-zinc-300 leading-relaxed">
              Traditional AI applications send user photos to cloud servers (e.g. AWS, FastAPI, Python backends) for inference. In contrast, this application downloads the compiled ONNX model graph once into browser cache and executes inference entirely on the client device.
            </p>
            <ul className="space-y-1.5 text-xs text-zinc-400 pt-2">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                <span>Total user privacy — images never leave your computer or phone</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                <span>Works offline once model files are cached</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                <span>Zero server cloud compute costs or API rate limits</span>
              </li>
            </ul>
          </div>

          <div className="rounded-[4px] border border-zinc-800 bg-zinc-900/40 p-5 sm:p-6 space-y-3">
            <div className="flex items-center gap-2 text-[#3E6AE1]">
              <Zap className="h-5 w-5" />
              <h3 className="font-bold text-base text-white">Hardware Acceleration via WASM SIMD</h3>
            </div>
            <p className="text-xs text-zinc-300 leading-relaxed">
              Leveraging WebAssembly SIMD (Single Instruction Multiple Data) multi-threading, modern web browsers execute matrix multiplication and convolutional operations with near-native hardware speed (~40ms inference latency).
            </p>
            <ul className="space-y-1.5 text-xs text-zinc-400 pt-2">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 text-[#3E6AE1] shrink-0" />
                <span>Multi-threaded Web Worker execution (`navigator.hardwareConcurrency`)</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 text-[#3E6AE1] shrink-0" />
                <span>Support for ResNet, Vision Transformers, and Hybrid architectures</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 text-[#3E6AE1] shrink-0" />
                <span>Real-time precision timing (`performance.now()`) metrics</span>
              </li>
            </ul>
          </div>
        </div>
      </main>

      <Footer />

      {/* Mobile Bottom Bar */}
      <MobileBottomNav
        onOpenCamera={() => setIsCameraOpen(true)}
        onOpenHistory={() => setIsHistoryOpen(true)}
        historyCount={history.length}
      />

      <CameraModal
        isOpen={isCameraOpen}
        onClose={() => setIsCameraOpen(false)}
        onCapture={() => {
          setIsCameraOpen(false);
          navigate('/');
        }}
      />

      <HistoryDrawer
        isOpen={isHistoryOpen}
        onClose={() => setIsHistoryOpen(false)}
        history={history}
        onSelectRecord={() => {
          setIsHistoryOpen(false);
          navigate('/');
        }}
        onClearHistory={clearHistory}
      />
    </div>
  );
};
