import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Cpu } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="w-full border-t border-zinc-900 bg-zinc-950 py-6 text-xs text-zinc-500 font-mono">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-zinc-300 font-semibold font-sans">
            <span>MUSHROOM.AI EDGE</span>
            <span className="rounded-[4px] bg-zinc-800 px-1.5 py-0.5 text-[10px] text-zinc-400 border border-zinc-700">V1.0</span>
          </div>
          <p className="text-[11px] text-zinc-500">
            Client-Side ONNX Runtime Web WASM AI Classifier • 0 Cloud Uploads
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-xs font-sans">
          <Link to="/" className="text-zinc-400 hover:text-white transition-colors duration-300">Classifier</Link>
          <Link to="/models" className="text-zinc-400 hover:text-white transition-colors duration-300">Models</Link>
          <Link to="/species" className="text-zinc-400 hover:text-white transition-colors duration-300">Species Catalog</Link>
          <Link to="/about" className="text-zinc-400 hover:text-white transition-colors duration-300">Technology</Link>
        </div>

        <div className="flex items-center gap-3 text-[11px]">
          <span className="flex items-center gap-1 text-emerald-400">
            <ShieldCheck className="h-3.5 w-3.5" />
            100% Local Inference
          </span>
          <span className="flex items-center gap-1 text-[#3E6AE1]">
            <Cpu className="h-3.5 w-3.5" />
            WASM SIMD
          </span>
        </div>
      </div>
    </footer>
  );
};
