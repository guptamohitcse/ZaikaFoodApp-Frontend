import React from 'react';
import ReactDOM from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import toast from 'react-hot-toast';
import App from './App.jsx';
import './index.css';
import './i18n';

const updateSW = registerSW({
  onNeedRefresh() {
    toast(
      (t) => (
        <div className="flex items-center gap-3">
          <span>New Zaika update available.</span>
          <button
            type="button"
            onClick={() => {
              updateSW(true);
              toast.dismiss(t.id);
            }}
            className="rounded-pill bg-[#F26B0F] px-3 py-1 text-xs font-semibold text-black"
          >
            Refresh
          </button>
        </div>
      ),
      { duration: 8000 }
    );
  },
});

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
