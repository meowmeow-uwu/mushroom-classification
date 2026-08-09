import React from 'react';
import { NavLink, Link } from 'react-router-dom';
import { History, Info, Layers } from 'lucide-react';

interface NavbarProps {
  isMockMode?: boolean;
  onToggleMockMode?: (mock: boolean) => void;
  onOpenHistory?: () => void;
  onOpenDisclaimer?: () => void;
  historyCount?: number;
}

export const Navbar: React.FC<NavbarProps> = ({
  isMockMode = true,
  onToggleMockMode,
  onOpenHistory,
  onOpenDisclaimer,
  historyCount = 0
}) => {
  return (
    <header className="sticky top-0 z-40 w-full border-b border-zinc-800/80 bg-zinc-950/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6">
        {/* Brand Logo & Nav Links */}
        <div className="flex items-center gap-6">
          <Link to="/" className="flex items-center gap-2">
            <span className="text-lg font-bold tracking-[0.25em] text-white uppercase font-sans">
              MUSHROOM<span className="text-[#3E6AE1]">.AI</span>
            </span>
            <span className="rounded-[4px] bg-zinc-800 px-2 py-0.5 text-[10px] font-mono text-zinc-300 border border-zinc-700">
              EDGE V1.0
            </span>
          </Link>

          {/* Navigation Links */}
          <nav className="hidden md:flex items-center gap-1 text-xs">
            <NavLink
              to="/"
              className={({ isActive }) =>
                `rounded-[4px] px-3 py-1.5 font-medium transition-colors duration-300 ${
                  isActive ? 'bg-[#3E6AE1] text-white' : 'text-zinc-400 hover:text-white hover:bg-zinc-900'
                }`
              }
            >
              Classifier
            </NavLink>

            <NavLink
              to="/models"
              className={({ isActive }) =>
                `rounded-[4px] px-3 py-1.5 font-medium transition-colors duration-300 ${
                  isActive ? 'bg-[#3E6AE1] text-white' : 'text-zinc-400 hover:text-white hover:bg-zinc-900'
                }`
              }
            >
              Models
            </NavLink>

            <NavLink
              to="/species"
              className={({ isActive }) =>
                `rounded-[4px] px-3 py-1.5 font-medium transition-colors duration-300 ${
                  isActive ? 'bg-[#3E6AE1] text-white' : 'text-zinc-400 hover:text-white hover:bg-zinc-900'
                }`
              }
            >
              Species Catalog
            </NavLink>

            <NavLink
              to="/about"
              className={({ isActive }) =>
                `rounded-[4px] px-3 py-1.5 font-medium transition-colors duration-300 ${
                  isActive ? 'bg-[#3E6AE1] text-white' : 'text-zinc-400 hover:text-white hover:bg-zinc-900'
                }`
              }
            >
              Technology
            </NavLink>
          </nav>
        </div>

        {/* Action buttons */}
        <div className="flex items-center gap-2 sm:gap-3">
          {onToggleMockMode && (
            <button
              onClick={() => onToggleMockMode(!isMockMode)}
              className={`flex items-center gap-1.5 rounded-[4px] px-3 py-1.5 text-xs font-medium transition-colors duration-300 border ${
                isMockMode
                  ? 'bg-amber-500/10 text-amber-300 border-amber-500/30 hover:bg-amber-500/20'
                  : 'bg-[#3E6AE1]/15 text-[#3E6AE1] border-[#3E6AE1]/40 hover:bg-[#3E6AE1]/25'
              }`}
              title="Toggle between Real ONNX Web Runtime & Mock Engine"
            >
              <Layers className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{isMockMode ? 'Mock Engine' : 'ONNX WASM'}</span>
            </button>
          )}

          {onOpenHistory && (
            <button
              onClick={onOpenHistory}
              className="relative flex items-center gap-1.5 rounded-[4px] border border-zinc-800 bg-zinc-900 px-3 py-1.5 text-xs font-medium text-zinc-200 transition-colors duration-300 hover:bg-zinc-800"
            >
              <History className="h-3.5 w-3.5 text-zinc-400" />
              <span className="hidden sm:inline">History</span>
              {historyCount > 0 && (
                <span className="flex h-4 w-4 items-center justify-center rounded-full bg-[#3E6AE1] text-[10px] font-bold text-white">
                  {historyCount}
                </span>
              )}
            </button>
          )}

          {onOpenDisclaimer && (
            <button
              onClick={onOpenDisclaimer}
              className="flex items-center gap-1 rounded-[4px] border border-zinc-800 bg-zinc-900 px-2.5 py-1.5 text-xs font-medium text-zinc-300 transition-colors duration-300 hover:bg-zinc-800"
              title="Safety Disclaimer"
            >
              <Info className="h-3.5 w-3.5 text-zinc-400" />
              <span className="hidden sm:inline">Notice</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
