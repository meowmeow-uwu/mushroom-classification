import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Navbar } from '../components/Navbar';
import { MobileBottomNav } from '../components/MobileBottomNav';
import { Footer } from '../components/Footer';
import { CameraModal } from '../features/camera/components/CameraModal';
import { HistoryDrawer } from '../features/history/components/HistoryDrawer';
import { useScanHistory } from '../features/history/hooks/useScanHistory';
import { AVAILABLE_MODELS } from '../features/classification/config/models';
import { Cpu, Layers, FileJson } from 'lucide-react';

export const ModelsPage: React.FC = () => {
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
              Exported Model Architectures & Benchmarks
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-zinc-400 max-w-3xl">
            Specifications of vision model architectures exported to ONNX format for client-side WASM SIMD inference directly inside user web browsers.
          </p>
        </div>

        {/* Models Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {AVAILABLE_MODELS.map((model) => (
            <div
              key={model.id}
              className="flex flex-col justify-between rounded-[4px] border border-zinc-800 bg-zinc-900/60 p-5 sm:p-6 space-y-4 shadow-xl"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
                  <div>
                    <span className="text-[10px] font-mono text-[#3E6AE1] uppercase tracking-wider">
                      ARCHITECTURE SPEC
                    </span>
                    <h3 className="text-lg sm:text-xl font-bold text-white">{model.name}</h3>
                  </div>
                  <span className="rounded-[4px] bg-[#3E6AE1]/15 px-2 py-0.5 text-xs font-mono text-[#3E6AE1] border border-[#3E6AE1]/30 font-semibold">
                    {model.badge}
                  </span>
                </div>

                <p className="text-xs text-zinc-300 leading-relaxed">
                  {model.description}
                </p>

                <div className="space-y-2 pt-2 text-xs font-mono">
                  <div className="flex justify-between py-1 border-b border-zinc-800/60">
                    <span className="text-zinc-400">Architecture Type:</span>
                    <span className="text-white font-medium">{model.architecture}</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-zinc-800/60">
                    <span className="text-zinc-400">Estimated Top-1 Accuracy:</span>
                    <span className="text-emerald-400 font-bold">{model.accuracyEstimate}</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-zinc-800/60">
                    <span className="text-zinc-400">Avg Inference Latency:</span>
                    <span className="text-white font-bold">{model.averageLatencyMs} ms</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-zinc-800/60">
                    <span className="text-zinc-400">Tensor Input Shape:</span>
                    <span className="text-zinc-300">[1, 3, 224, 224]</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-zinc-800/60">
                    <span className="text-zinc-400">Tensor Layout:</span>
                    <span className="text-zinc-300">NCHW (Float32)</span>
                  </div>
                  <div className="flex justify-between py-1">
                    <span className="text-zinc-400">Color Norm (Mean / Std):</span>
                    <span className="text-zinc-300">ImageNet RGB</span>
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-zinc-800 flex items-center justify-between text-[11px] font-mono text-zinc-500">
                <span className="flex items-center gap-1">
                  <FileJson className="h-3.5 w-3.5 text-[#3E6AE1]" />
                  model-config.json
                </span>
                <span>ONNX Web WASM</span>
              </div>
            </div>
          ))}
        </div>

        {/* Model Contract Explanation */}
        <div className="rounded-[4px] border border-zinc-800 bg-zinc-900/40 p-5 sm:p-6 space-y-4">
          <div className="flex items-center gap-2 text-white border-b border-zinc-800 pb-3">
            <Layers className="h-5 w-5 text-[#3E6AE1]" />
            <h3 className="font-bold text-base">Model Interface Contract Specs</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div className="space-y-1.5 rounded-[4px] bg-zinc-950 border border-zinc-800 p-4">
              <span className="font-bold text-white flex items-center gap-1.5 font-mono text-xs text-[#3E6AE1]">
                <FileJson className="h-4 w-4" /> 1. model.onnx
              </span>
              <p className="text-zinc-400">
                Exported binary ONNX graph containing quantized FP32/INT8 neural weights executed via ONNX Runtime Web WASM backend.
              </p>
            </div>

            <div className="space-y-1.5 rounded-[4px] bg-zinc-950 border border-zinc-800 p-4">
              <span className="font-bold text-white flex items-center gap-1.5 font-mono text-xs text-[#3E6AE1]">
                <FileJson className="h-4 w-4" /> 2. model-config.json
              </span>
              <p className="text-zinc-400">
                Fixed metadata JSON specifying input resolution (224x224), layout (NCHW), normalization mean/std, and output logits.
              </p>
            </div>

            <div className="space-y-1.5 rounded-[4px] bg-zinc-950 border border-zinc-800 p-4">
              <span className="font-bold text-white flex items-center gap-1.5 font-mono text-xs text-[#3E6AE1]">
                <FileJson className="h-4 w-4" /> 3. labels.json
              </span>
              <p className="text-zinc-400">
                Ordered JSON array mapping output logits index directly to scientific mushroom species taxonomies.
              </p>
            </div>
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
