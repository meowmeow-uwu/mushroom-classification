import React, { useState, useEffect } from 'react';
import { Camera, X, Wifi } from 'lucide-react';
import { DeviceCameraTab } from './DeviceCameraTab';
import { IpCameraTab } from './IpCameraTab';

interface CameraModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCapture: (dataUrl: string) => void;
  initialTab?: 'device' | 'ip';
}

export const CameraModal: React.FC<CameraModalProps> = ({
  isOpen,
  onClose,
  onCapture,
  initialTab = 'device'
}) => {
  const [activeTab, setActiveTab] = useState<'device' | 'ip'>(initialTab);

  useEffect(() => {
    if (isOpen) {
      setActiveTab(initialTab);
    }
  }, [isOpen, initialTab]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/80 p-4 backdrop-blur-md">
      <div className="relative w-full max-w-xl overflow-hidden rounded-[4px] border border-zinc-800 bg-zinc-900 p-6 shadow-2xl space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
          <div className="flex items-center gap-2 text-white">
            <Camera className="h-5 w-5 text-[#3E6AE1]" />
            <h3 className="font-medium text-base">Live Camera Feeds</h3>
          </div>
          <button
            onClick={onClose}
            className="rounded-[4px] p-1 text-zinc-400 hover:bg-zinc-800 hover:text-white transition-colors duration-300"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Source Tabs */}
        <div className="flex border-b border-zinc-800">
          <button
            onClick={() => setActiveTab('device')}
            className={`flex items-center gap-2 px-4 py-2 text-xs font-medium border-b-2 transition-colors duration-300 ${
              activeTab === 'device'
                ? 'border-[#3E6AE1] text-white'
                : 'border-transparent text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <Camera className="h-3.5 w-3.5" />
            <span>Local Device Camera</span>
          </button>

          <button
            onClick={() => setActiveTab('ip')}
            className={`flex items-center gap-2 px-4 py-2 text-xs font-medium border-b-2 transition-colors duration-300 ${
              activeTab === 'ip'
                ? 'border-[#3E6AE1] text-white'
                : 'border-transparent text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <Wifi className="h-3.5 w-3.5" />
            <span>IP Network Camera</span>
          </button>
        </div>

        {/* Active Tab View */}
        {activeTab === 'device' ? (
          <DeviceCameraTab onCapture={onCapture} />
        ) : (
          <IpCameraTab onCapture={onCapture} />
        )}
      </div>
    </div>
  );
};
