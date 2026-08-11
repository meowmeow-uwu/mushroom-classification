import React, { useState } from 'react';
import { NavLink, Link } from 'react-router-dom';
import { History, Info, Layers, Menu, X, Camera, BookOpen, Cpu, ShieldCheck } from 'lucide-react';

interface NavbarProps {
  isMockMode?: boolean;
  onToggleMockMode?: (mock: boolean) => void;
  onOpenHistory?: () => void;
  onOpenDisclaimer?: () => void;
  onOpenCamera?: () => void;
  historyCount?: number;
}

export const Navbar: React.FC<NavbarProps> = ({
  isMockMode = true,
  onToggleMockMode,
  onOpenHistory,
  onOpenDisclaimer,
  onOpenCamera,
  historyCount = 0
}) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 w-full border-b border-zinc-800/80 bg-zinc-950/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-3.5 sm:px-6 py-3">
        {/* Brand Logo & Desktop Nav Links */}
        <div className="flex items-center gap-4 sm:gap-6">
          <Link to="/" className="flex items-center gap-2">
            <span className="text-base sm:text-lg font-bold tracking-[0.2em] text-white uppercase font-sans">
              MUSHROOM<span className="text-[#3E6AE1]">.AI</span>
            </span>
            <span className="rounded-[4px] bg-zinc-900 px-1.5 py-0.5 text-[9px] sm:text-[10px] font-mono text-zinc-300 border border-zinc-700">
              MOBILE EDGE
            </span>
          </Link>

          {/* Desktop Navigation Links */}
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
              to="/raspi"
              className={({ isActive }) =>
                `rounded-[4px] px-3 py-1.5 font-medium transition-colors duration-300 ${
                  isActive ? 'bg-[#3E6AE1] text-white' : 'text-zinc-400 hover:text-white hover:bg-zinc-900'
                }`
              }
            >
              Raspberry Pi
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

        {/* Right Desktop Actions & Mobile Menu Toggle */}
        <div className="flex items-center gap-2">
          {onToggleMockMode && (
            <button
              onClick={() => onToggleMockMode(!isMockMode)}
              className={`flex items-center gap-1.5 rounded-[4px] px-2.5 py-1.5 text-xs font-medium transition-colors duration-300 border ${
                isMockMode
                  ? 'bg-amber-500/10 text-amber-300 border-amber-500/30 hover:bg-amber-500/20'
                  : 'bg-[#3E6AE1]/15 text-[#3E6AE1] border-[#3E6AE1]/40 hover:bg-[#3E6AE1]/25'
              }`}
              title="Toggle between Real ONNX Web Runtime & Mock Engine"
            >
              <Layers className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{isMockMode ? 'Mock Engine' : 'ONNX WASM'}</span>
              <span className="inline sm:hidden">{isMockMode ? 'MOCK' : 'WASM'}</span>
            </button>
          )}

          {onOpenHistory && (
            <button
              onClick={onOpenHistory}
              className="relative hidden sm:flex items-center gap-1.5 rounded-[4px] border border-zinc-800 bg-zinc-900 px-3 py-1.5 text-xs font-medium text-zinc-200 transition-colors duration-300 hover:bg-zinc-800"
            >
              <History className="h-3.5 w-3.5 text-zinc-400" />
              <span>History</span>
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
              className="hidden sm:flex items-center gap-1 rounded-[4px] border border-zinc-800 bg-zinc-900 px-2.5 py-1.5 text-xs font-medium text-zinc-300 transition-colors duration-300 hover:bg-zinc-800"
              title="Safety Disclaimer"
            >
              <Info className="h-3.5 w-3.5 text-zinc-400" />
              <span>Notice</span>
            </button>
          )}

          {/* Mobile Hamburger Button */}
          <button
            type="button"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="flex items-center justify-center p-2 rounded-[4px] border border-zinc-800 bg-zinc-900 text-zinc-300 md:hidden hover:text-white transition-colors"
            aria-label="Toggle Mobile Navigation Menu"
          >
            {isMobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Menu Modal */}
      {isMobileMenuOpen && (
        <div className="md:hidden border-t border-zinc-800 bg-zinc-950/95 px-4 py-4 space-y-4 animate-in slide-in-from-top duration-200">
          <div className="space-y-1">
            <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-wider">
              Navigation Menu
            </span>
            <nav className="flex flex-col space-y-1">
              <NavLink
                to="/"
                onClick={() => setIsMobileMenuOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-2.5 rounded-[4px] px-3 py-2.5 text-xs font-medium transition-colors ${
                    isActive ? 'bg-[#3E6AE1] text-white' : 'text-zinc-300 hover:bg-zinc-900'
                  }`
                }
              >
                <Camera className="h-4 w-4 text-[#3E6AE1]" />
                <span>Classifier & Camera Scanner</span>
              </NavLink>

              <NavLink
                to="/species"
                onClick={() => setIsMobileMenuOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-2.5 rounded-[4px] px-3 py-2.5 text-xs font-medium transition-colors ${
                    isActive ? 'bg-[#3E6AE1] text-white' : 'text-zinc-300 hover:bg-zinc-900'
                  }`
                }
              >
                <BookOpen className="h-4 w-4 text-emerald-400" />
                <span>Species Catalog</span>
              </NavLink>

              <NavLink
                to="/models"
                onClick={() => setIsMobileMenuOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-2.5 rounded-[4px] px-3 py-2.5 text-xs font-medium transition-colors ${
                    isActive ? 'bg-[#3E6AE1] text-white' : 'text-zinc-300 hover:bg-zinc-900'
                  }`
                }
              >
                <Cpu className="h-4 w-4 text-purple-400" />
                <span>Models & Architectures</span>
              </NavLink>

              <NavLink
                to="/raspi"
                onClick={() => setIsMobileMenuOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-2.5 rounded-[4px] px-3 py-2.5 text-xs font-medium transition-colors ${
                    isActive ? 'bg-[#3E6AE1] text-white' : 'text-zinc-300 hover:bg-zinc-900'
                  }`
                }
              >
                <Cpu className="h-4 w-4 text-cyan-400" />
                <span>Raspberry Pi Feed</span>
              </NavLink>

              <NavLink
                to="/about"
                onClick={() => setIsMobileMenuOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-2.5 rounded-[4px] px-3 py-2.5 text-xs font-medium transition-colors ${
                    isActive ? 'bg-[#3E6AE1] text-white' : 'text-zinc-300 hover:bg-zinc-900'
                  }`
                }
              >
                <ShieldCheck className="h-4 w-4 text-amber-400" />
                <span>Edge AI Technology</span>
              </NavLink>
            </nav>
          </div>

          <div className="pt-2 border-t border-zinc-800/80 flex flex-col space-y-2">
            {onOpenCamera && (
              <button
                type="button"
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  onOpenCamera();
                }}
                className="w-full flex items-center justify-center gap-2 rounded-[4px] bg-[#3E6AE1] h-[40px] text-xs font-semibold text-white shadow-md shadow-[#3E6AE1]/20"
              >
                <Camera className="h-4 w-4" />
                <span>Open Live Camera Viewfinder</span>
              </button>
            )}

            <div className="flex gap-2 pt-1">
              {onOpenHistory && (
                <button
                  type="button"
                  onClick={() => {
                    setIsMobileMenuOpen(false);
                    onOpenHistory();
                  }}
                  className="flex-1 flex items-center justify-center gap-1.5 rounded-[4px] border border-zinc-800 bg-zinc-900 h-[38px] text-xs font-medium text-zinc-200"
                >
                  <History className="h-3.5 w-3.5 text-zinc-400" />
                  <span>History ({historyCount})</span>
                </button>
              )}

              {onOpenDisclaimer && (
                <button
                  type="button"
                  onClick={() => {
                    setIsMobileMenuOpen(false);
                    onOpenDisclaimer();
                  }}
                  className="flex-1 flex items-center justify-center gap-1.5 rounded-[4px] border border-zinc-800 bg-zinc-900 h-[38px] text-xs font-medium text-zinc-200"
                >
                  <Info className="h-3.5 w-3.5 text-zinc-400" />
                  <span>Notice</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
