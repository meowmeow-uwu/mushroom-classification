import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Navbar } from '../components/Navbar';
import { MobileBottomNav } from '../components/MobileBottomNav';
import { Footer } from '../components/Footer';
import { CameraModal } from '../features/camera/components/CameraModal';
import { HistoryDrawer } from '../features/history/components/HistoryDrawer';
import { useScanHistory } from '../features/history/hooks/useScanHistory';
import { SPECIES_CATALOG } from '../features/classification/data/speciesCatalog';
import { BookOpen, CheckCircle2, AlertTriangle, AlertOctagon, HelpCircle, Filter } from 'lucide-react';
import type { EdibilityStatus } from '../features/classification/types';

export const SpeciesCatalogPage: React.FC = () => {
  const navigate = useNavigate();
  const { history, clearHistory } = useScanHistory();
  const [filter, setFilter] = useState<string>('ALL');
  const [isCameraOpen, setIsCameraOpen] = useState<boolean>(false);
  const [isHistoryOpen, setIsHistoryOpen] = useState<boolean>(false);

  const speciesList = Object.values(SPECIES_CATALOG);
  const filteredList = speciesList.filter((s) => {
    if (filter === 'ALL') return true;
    if (filter === 'EDIBLE') return s.edibility.includes('Edible');
    if (filter === 'TOXIC') return s.edibility === 'Toxic';
    if (filter === 'DEADLY') return s.edibility === 'Deadly';
    return true;
  });

  const getEdibilityIcon = (edibility: EdibilityStatus) => {
    switch (edibility) {
      case 'Choice Edible':
      case 'Edible':
        return <CheckCircle2 className="h-4 w-4 text-emerald-400" />;
      case 'Toxic':
        return <AlertTriangle className="h-4 w-4 text-amber-400" />;
      case 'Deadly':
        return <AlertOctagon className="h-4 w-4 text-rose-500" />;
      default:
        return <HelpCircle className="h-4 w-4 text-zinc-400" />;
    }
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 font-sans antialiased flex flex-col selection:bg-[#3E6AE1] selection:text-white">
      <Navbar
        onOpenHistory={() => setIsHistoryOpen(true)}
        onOpenCamera={() => setIsCameraOpen(true)}
        historyCount={history.length}
      />

      <main className="mx-auto w-full max-w-7xl flex-1 px-3.5 sm:px-6 py-6 pb-24 md:pb-6 space-y-8">
        {/* Header Title */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-zinc-800 pb-6">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <BookOpen className="h-6 w-6 text-[#3E6AE1]" />
              <h1 className="text-xl font-bold tracking-tight text-white sm:text-3xl">
                Species Identification Catalog
              </h1>
            </div>
            <p className="text-xs sm:text-sm text-zinc-400">
              Complete reference catalog of wild mushroom species supported by the classification model.
            </p>
          </div>

          {/* Filter Bar */}
          <div className="flex flex-wrap items-center gap-1.5 bg-zinc-900 p-1.5 rounded-[4px] border border-zinc-800 text-xs">
            <Filter className="h-3.5 w-3.5 text-zinc-400 ml-1 mr-0.5" />
            <button
              onClick={() => setFilter('ALL')}
              className={`rounded-[2px] px-2.5 py-1 font-medium transition-colors ${
                filter === 'ALL' ? 'bg-[#3E6AE1] text-white' : 'text-zinc-400 hover:text-white'
              }`}
            >
              All ({speciesList.length})
            </button>
            <button
              onClick={() => setFilter('EDIBLE')}
              className={`rounded-[2px] px-2.5 py-1 font-medium transition-colors ${
                filter === 'EDIBLE' ? 'bg-emerald-600 text-white' : 'text-zinc-400 hover:text-white'
              }`}
            >
              Edible
            </button>
            <button
              onClick={() => setFilter('TOXIC')}
              className={`rounded-[2px] px-2.5 py-1 font-medium transition-colors ${
                filter === 'TOXIC' ? 'bg-amber-600 text-white' : 'text-zinc-400 hover:text-white'
              }`}
            >
              Toxic
            </button>
            <button
              onClick={() => setFilter('DEADLY')}
              className={`rounded-[2px] px-2.5 py-1 font-medium transition-colors ${
                filter === 'DEADLY' ? 'bg-rose-600 text-white' : 'text-zinc-400 hover:text-white'
              }`}
            >
              Deadly
            </button>
          </div>
        </div>

        {/* Species Catalog Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredList.map((species) => (
            <div
              key={species.id}
              className="flex flex-col justify-between rounded-[4px] border border-zinc-800 bg-zinc-900/60 p-5 sm:p-6 space-y-4 shadow-xl"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3 border-b border-zinc-800 pb-3">
                  <div>
                    <h3 className="font-bold text-base sm:text-lg text-white">{species.commonName}</h3>
                    <p className="text-xs italic text-zinc-400">{species.scientificName}</p>
                  </div>
                  <span className={`flex items-center gap-1.5 rounded-[4px] border px-2.5 py-1 text-[10px] sm:text-[11px] font-semibold shrink-0 ${species.badgeColor}`}>
                    {getEdibilityIcon(species.edibility)}
                    <span>{species.edibility.toUpperCase()}</span>
                  </span>
                </div>

                <p className="text-xs text-zinc-300 leading-relaxed">
                  {species.description}
                </p>

                <div className="space-y-1 pt-1 text-xs">
                  <span className="font-semibold text-zinc-400 text-[11px] uppercase tracking-wider font-mono">
                    Habitat & Ecology:
                  </span>
                  <p className="text-zinc-300">{species.habitat}</p>
                </div>

                <div className="space-y-1.5 pt-1">
                  <span className="font-semibold text-zinc-400 text-[11px] uppercase tracking-wider font-mono">
                    Key Features:
                  </span>
                  <ul className="grid grid-cols-1 gap-1 text-xs text-zinc-300">
                    {species.keyFeatures.map((feat, idx) => (
                      <li key={idx} className="flex items-center gap-2 text-[11px]">
                        <span className="h-1 w-1 rounded-full bg-[#3E6AE1]" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {species.warning && (
                <div className="flex items-center gap-2 rounded-[4px] border border-rose-500/30 bg-rose-950/30 p-2.5 text-[11px] text-rose-300 pt-2">
                  <AlertOctagon className="h-4 w-4 shrink-0 text-rose-400" />
                  <span>{species.warning}</span>
                </div>
              )}
            </div>
          ))}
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
