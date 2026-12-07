import React, { useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { WifiOff } from 'lucide-react';
import toast from 'react-hot-toast';
import { useNetworkStatus } from '../../hooks/useNetworkStatus';

export const NetworkStatusBanner = () => {
  const { isOnline, wasOffline } = useNetworkStatus();
  const prevOnlineRef = useRef(isOnline);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (prevOnlineRef.current && !isOnline && location.pathname !== '/offline') {
      navigate('/offline');
    }
    if (!prevOnlineRef.current && isOnline && wasOffline) {
      toast.success('You’re back online');
    }
    prevOnlineRef.current = isOnline;
  }, [isOnline, wasOffline, location.pathname, navigate]);

  if (isOnline || location.pathname === '/offline') return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-4 left-1/2 z-[120] flex -translate-x-1/2 items-center gap-3 rounded-full border border-[#ffb703] bg-[#1a0a06] px-5 py-2.5 text-xs text-[#F5E3CD] shadow-xl"
    >
      <WifiOff className="h-4 w-4 text-[#ffb703]" strokeWidth={1.5} />
      <span>You are offline</span>
    </div>
  );
};

export default NetworkStatusBanner;
