import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Logo } from './Logo';
import { CartIcon } from './CartIcon';
import { ProfileDropdown } from './ProfileDropdown';
import { Moon, Sun, Bot, MapPin, LocateFixed, X, Loader2, Calendar } from 'lucide-react';
import { AiAssistantChat } from '../../features/assistant/AiAssistantChat';
import { useTranslation } from 'react-i18next';
import toast from 'react-hot-toast';

export const Header = ({ cartCount = 0, onBookTable }) => {
  const { i18n } = useTranslation();
  const [dark, setDark] = useState(document.documentElement.classList.contains('dark'));
  const [assistantOpen, setAssistantOpen] = useState(false);
  const [locationOpen, setLocationOpen] = useState(false);
  const [detectingLoc, setDetectingLoc] = useState(false);
  const [locationLabel, setLocationLabel] = useState(() => localStorage.getItem('zaika_location') || 'Set Location');
  const [locForm, setLocForm] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('zaika_location_obj') || 'null') || { area: '', city: '', state: '', pincode: '' };
    } catch {
      return { area: '', city: '', state: '', pincode: '' };
    }
  });

  useEffect(() => {
    const saved = localStorage.getItem('theme');
    if (saved === 'dark') {
      document.documentElement.classList.add('dark');
      setDark(true);
    } else {
      document.documentElement.classList.remove('dark');
      setDark(false);
    }
  }, []);

  const toggleDark = () => {
    if (dark) {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    } else {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    }
    setDark(!dark);
  };

  const changeLang = (e) => {
    const lang = e.target.value;
    i18n.changeLanguage(lang);
    localStorage.setItem('lang', lang);
  };

  const saveLocationObj = (obj) => {
    const label = [obj.area, obj.city].filter(Boolean).join(', ') || obj.pincode || 'Saved Location';
    setLocForm(obj);
    setLocationLabel(label);
    localStorage.setItem('zaika_location', label);
    localStorage.setItem('zaika_location_obj', JSON.stringify(obj));
  };

  const handleAutoFetchLocation = () => {
    if (!navigator.geolocation) {
      toast.error('Geolocation is not supported by your browser');
      return;
    }
    setDetectingLoc(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const { latitude, longitude } = pos.coords;
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`
          );
          const data = await res.json();
          const addr = data?.address || {};
          const area = addr.suburb || addr.neighbourhood || addr.road || addr.village || '';
          const city = addr.city || addr.town || addr.county || addr.state_district || '';
          const state = addr.state || '';
          const pincode = addr.postcode || '';
          const next = { area, city, state, pincode };
          saveLocationObj(next);
          toast.success(`Live location detected: ${[area, city].filter(Boolean).join(', ') || 'Updated'}`);
          setLocationOpen(false);
        } catch {
          toast.error('Could not resolve address from coordinates. Please enter manually.');
        } finally {
          setDetectingLoc(false);
        }
      },
      (err) => {
        setDetectingLoc(false);
        toast.error(err.message || 'Location permission denied');
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const handleManualLocationSave = (e) => {
    e.preventDefault();
    if (!locForm.area.trim() && !locForm.city.trim()) {
      toast.error('Please enter your area or city');
      return;
    }
    saveLocationObj({
      area: locForm.area.trim(),
      city: locForm.city.trim(),
      state: locForm.state.trim(),
      pincode: locForm.pincode.trim(),
    });
    toast.success('Delivery location updated!');
    setLocationOpen(false);
  };

  return (
    <header
      style={{ backgroundColor: dark ? 'rgba(26, 10, 6, 0.95)' : 'rgba(245, 227, 205, 0.95)' }}
      className="sticky top-0 z-40 w-full backdrop-blur-md border-b border-black/10 dark:border-white/10 shadow-sm transition-colors"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <Logo />
          <button
            type="button"
            onClick={() => setLocationOpen(true)}
            title="Set or auto-fetch live delivery location"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/85 dark:bg-[#2a120d] border border-[#1a0a06]/15 dark:border-white/20 text-xs font-semibold text-[#1a0a06] dark:text-[#F5E3CD] hover:border-[#F91914] transition-colors cursor-pointer max-w-[165px] sm:max-w-[230px]"
          >
            <MapPin size={14} className="text-[#F91914] dark:text-[#FFD750] flex-shrink-0" />
            <span className="truncate">{locationLabel}</span>
          </button>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() =>
              onBookTable
                ? onBookTable()
                : window.dispatchEvent(new CustomEvent('zaika:open-book-table'))
            }
            className="hidden sm:inline-flex items-center gap-1.5 h-9 px-3.5 rounded-full bg-[#F91914] text-white text-xs font-bold shadow-sm hover:opacity-90 transition-opacity cursor-pointer"
          >
            <Calendar size={14} />
            <span>Book Table</span>
          </button>

          <select
            aria-label="Language"
            className="h-9 px-2.5 rounded-full border border-[#1a0a06]/20 dark:border-white/20 bg-white/80 dark:bg-[#2a120d] text-[#1a0a06] dark:text-[#F5E3CD] text-xs font-semibold cursor-pointer focus:outline-none"
            value={i18n.language || 'en'}
            onChange={changeLang}
          >
            <option value="en">English</option>
            <option value="hi">हिन्दी</option>
            <option value="kn">ಕನ್ನಡ</option>
          </select>

          <button
            type="button"
            onClick={toggleDark}
            aria-label="Toggle dark mode"
            className="w-9 h-9 flex items-center justify-center rounded-full border border-[#1a0a06]/20 dark:border-white/20 bg-white/80 dark:bg-[#2a120d] text-[#1a0a06] dark:text-[#FFD750] hover:bg-white dark:hover:bg-[#3a1a12] transition-colors cursor-pointer"
          >
            {dark ? <Sun size={18} /> : <Moon size={18} />}
          </button>

          <CartIcon count={cartCount} />
          <ProfileDropdown />
        </div>
      </div>
      <AiAssistantChat open={assistantOpen} onClose={() => setAssistantOpen(false)} />
      {createPortal(
        <>
          <button
            type="button"
            onClick={() => setAssistantOpen(true)}
            aria-label="Open Zaika AI Assistant"
            className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 px-4 py-3 rounded-full bg-[#1a0a06] hover:bg-[#d62828] text-[#F5E3CD] text-xs font-semibold shadow-xl border border-white/15 transition-colors cursor-pointer"
          >
            <Bot size={16} className="text-[#FFD750]" />
            <span>Zaika AI</span>
          </button>

          {locationOpen && (
            <div
              className="fixed inset-0 bg-[#1a0a06]/65 backdrop-blur-sm flex items-center justify-center z-[9999] p-4"
              onClick={() => setLocationOpen(false)}
            >
              <div
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-md rounded-2xl bg-white dark:bg-[#24100c] border border-[#1a0a06]/15 dark:border-white/15 shadow-2xl p-5 space-y-4"
              >
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-bold text-[#1a0a06] dark:text-[#F5E3CD] flex items-center gap-2">
                    <MapPin size={18} className="text-[#F91914]" /> Delivery Location
                  </h3>
                  <button
                    type="button"
                    onClick={() => setLocationOpen(false)}
                    className="w-8 h-8 rounded-full flex items-center justify-center bg-[#1a0a06]/10 dark:bg-white/15 text-[#1a0a06] dark:text-white hover:bg-[#F91914] hover:text-white transition-colors"
                  >
                    <X size={16} />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleAutoFetchLocation}
                  disabled={detectingLoc}
                  className="w-full py-2.5 px-4 rounded-xl bg-[#F91914] hover:bg-[#1a0a06] text-white text-xs font-bold flex items-center justify-center gap-2 shadow-md transition-colors disabled:opacity-60 cursor-pointer"
                >
                  {detectingLoc ? <Loader2 size={15} className="animate-spin" /> : <LocateFixed size={15} />}
                  <span>{detectingLoc ? 'Detecting Live Location...' : 'Auto-Fetch Live Location (GPS)'}</span>
                </button>

                <div className="relative flex items-center justify-center text-[11px] font-semibold text-[#8b6a5a] dark:text-[#F5E3CD]/50">
                  <span className="px-2 bg-white dark:bg-[#24100c] z-10">OR ENTER MANUALLY</span>
                  <div className="absolute inset-x-0 h-px bg-black/10 dark:bg-white/10" />
                </div>

                <form onSubmit={handleManualLocationSave} className="space-y-2.5">
                  <input
                    type="text"
                    placeholder="Area / Street / Landmark"
                    value={locForm.area}
                    onChange={(e) => setLocForm({ ...locForm, area: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl bg-[#fdf6f0] dark:bg-[#1a0a06] border border-[#1a0a06]/15 dark:border-white/15 text-xs text-[#1a0a06] dark:text-[#F5E3CD] outline-none focus:border-[#F91914]"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      placeholder="City"
                      value={locForm.city}
                      onChange={(e) => setLocForm({ ...locForm, city: e.target.value })}
                      className="w-full px-3.5 py-2 rounded-xl bg-[#fdf6f0] dark:bg-[#1a0a06] border border-[#1a0a06]/15 dark:border-white/15 text-xs text-[#1a0a06] dark:text-[#F5E3CD] outline-none focus:border-[#F91914]"
                    />
                    <input
                      type="text"
                      placeholder="Pincode"
                      maxLength={10}
                      value={locForm.pincode}
                      onChange={(e) => setLocForm({ ...locForm, pincode: e.target.value })}
                      className="w-full px-3.5 py-2 rounded-xl bg-[#fdf6f0] dark:bg-[#1a0a06] border border-[#1a0a06]/15 dark:border-white/15 text-xs text-[#1a0a06] dark:text-[#F5E3CD] outline-none focus:border-[#F91914]"
                    />
                  </div>
                  <input
                    type="text"
                    placeholder="State"
                    value={locForm.state}
                    onChange={(e) => setLocForm({ ...locForm, state: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl bg-[#fdf6f0] dark:bg-[#1a0a06] border border-[#1a0a06]/15 dark:border-white/15 text-xs text-[#1a0a06] dark:text-[#F5E3CD] outline-none focus:border-[#F91914]"
                  />
                  <button
                    type="submit"
                    className="w-full py-2.5 rounded-xl bg-[#1a0a06] hover:bg-[#F91914] text-white text-xs font-bold transition-colors cursor-pointer"
                  >
                    Save Location
                  </button>
                </form>
              </div>
            </div>
          )}
        </>,
        document.body
      )}
    </header>
  );
};

export default Header;
