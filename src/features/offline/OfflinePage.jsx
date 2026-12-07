import React from 'react';
import { useNavigate } from 'react-router-dom';
import { WifiOff, RotateCcw, ArrowLeft } from 'lucide-react';
import { useNetworkStatus } from '../../hooks/useNetworkStatus';
import SliceCatchGame from './SliceCatchGame';

export const OfflinePage = () => {
  const { isOnline, checkNow } = useNetworkStatus();
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-[#0A0A0A] px-5 py-12 text-white">
      <div className="mx-auto max-w-2xl text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-[#F26B0F]/40 bg-[#141414] text-[#F26B0F]">
          <WifiOff className="h-6 w-6" strokeWidth={1.5} />
        </div>
        <div className="mt-4 font-display text-2xl font-bold">
          Zaika<span className="text-[#F26B0F]">.</span>
        </div>
        <h1 className="mt-2 font-display text-4xl font-bold">You’re offline</h1>
        <p className="mt-2 font-body text-sm text-[#A1A1A1]">
          No internet connection right now. Play Slice Catch while we wait for your signal to return.
        </p>

        <div className="mt-5 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={checkNow}
            className="inline-flex h-11 items-center gap-2 rounded-pill bg-[#F26B0F] px-5 font-body text-xs font-semibold text-black"
          >
            <RotateCcw className="h-4 w-4" strokeWidth={1.5} /> Try again
          </button>
          {isOnline && (
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="inline-flex h-11 items-center gap-2 rounded-pill border border-white/[0.08] bg-[#141414] px-5 font-body text-xs font-semibold text-white"
            >
              <ArrowLeft className="h-4 w-4" strokeWidth={1.5} /> Return to Zaika
            </button>
          )}
        </div>
      </div>

      <div className="mt-8">
        <SliceCatchGame />
      </div>
    </div>
  );
};

export default OfflinePage;
