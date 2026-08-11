import React from 'react';
import { NavLink } from 'react-router-dom';
import { Home, Camera, BookOpen, History, Cpu } from 'lucide-react';

interface MobileBottomNavProps {
  onOpenCamera: () => void;
  onOpenHistory: () => void;
  historyCount?: number;
}

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  onOpenCamera,
  onOpenHistory,
  historyCount = 0
}) => {


  return (
    <div className="block md:hidden fixed bottom-0 left-0 right-0 z-40 bg-zinc-950/95 backdrop-blur-xl border-t border-zinc-800/90 px-2 py-1.5 pb-[calc(0.5rem+env(safe-area-inset-bottom))] shadow-2xl">
      <nav className="flex items-center justify-around">
        {/* Classifier Home */}
        <NavLink
          to="/"
          className={({ isActive }) =>
            `flex flex-col items-center gap-0.5 px-3 py-1 text-[10px] font-medium transition-colors ${
              isActive ? 'text-[#3E6AE1]' : 'text-zinc-400 hover:text-zinc-200'
            }`
          }
        >
          <Home className="h-5 w-5" />
          <span>Classifier</span>
        </NavLink>

        {/* Quick Camera Scanner */}
        <button
          type="button"
          onClick={onOpenCamera}
          className="flex flex-col items-center gap-0.5 px-3 py-1 text-[10px] font-semibold text-white bg-[#3E6AE1] rounded-[6px] shadow-md shadow-[#3E6AE1]/30 active:scale-95 transition-transform"
        >
          <Camera className="h-5 w-5" />
          <span>Camera</span>
        </button>

        {/* Species Catalog */}
        <NavLink
          to="/species"
          className={({ isActive }) =>
            `flex flex-col items-center gap-0.5 px-3 py-1 text-[10px] font-medium transition-colors ${
              isActive ? 'text-[#3E6AE1]' : 'text-zinc-400 hover:text-zinc-200'
            }`
          }
        >
          <BookOpen className="h-5 w-5" />
          <span>Species</span>
        </NavLink>

        {/* Scan History */}
        <button
          type="button"
          onClick={onOpenHistory}
          className="relative flex flex-col items-center gap-0.5 px-3 py-1 text-[10px] font-medium text-zinc-400 hover:text-zinc-200 transition-colors"
        >
          <History className="h-5 w-5" />
          <span>History</span>
          {historyCount > 0 && (
            <span className="absolute top-0 right-2 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-[#3E6AE1] text-[9px] font-bold text-white">
              {historyCount}
            </span>
          )}
        </button>

        {/* Models Page */}
        <NavLink
          to="/models"
          className={({ isActive }) =>
            `flex flex-col items-center gap-0.5 px-3 py-1 text-[10px] font-medium transition-colors ${
              isActive ? 'text-[#3E6AE1]' : 'text-zinc-400 hover:text-zinc-200'
            }`
          }
        >
          <Cpu className="h-5 w-5" />
          <span>Models</span>
        </NavLink>
      </nav>
    </div>
  );
};
