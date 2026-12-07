import React, { useEffect, useState, useCallback } from 'react';
import { Calendar, Users, MapPin, CheckCircle2, RefreshCw } from 'lucide-react';
import api from '../../services/api';
import toast from 'react-hot-toast';

export const ReservationsManagerPanel = () => {
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadReservations = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/api/reservations/manage');
      if (res.data?.success) setReservations(res.data.data || []);
    } catch {
      // silent if not authorized or none yet
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadReservations();
  }, [loadReservations]);

  const updateStatus = async (id, status) => {
    try {
      await api.patch(`/api/reservations/${id}/status`, { status });
      toast.success(`Reservation marked ${status}`);
      loadReservations();
    } catch (err) {
      toast.error(err.customMessage || 'Could not update reservation');
    }
  };

  return (
    <section className="mt-8 rounded-3xl border border-black/10 bg-white/80 p-6 shadow-sm dark:border-white/10 dark:bg-[#24100c]/85">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h3 className="font-display text-xl font-extrabold text-[#1a0a06] dark:text-[#F5E3CD]">
            Table Reservations
          </h3>
          <p className="text-xs text-[#6b4c3b] dark:text-[#F5E3CD]/70">
            Live dine-in bookings visible to Admin &amp; Cook teams
          </p>
        </div>
        <button
          type="button"
          onClick={loadReservations}
          className="flex items-center gap-1.5 rounded-full border border-black/10 px-3 py-1.5 text-xs font-bold dark:border-white/15"
        >
          <RefreshCw size={13} /> Refresh
        </button>
      </div>

      {loading ? (
        <div className="h-24 animate-pulse rounded-2xl bg-black/5 dark:bg-white/5" />
      ) : reservations.length === 0 ? (
        <p className="text-xs text-[#6b4c3b] dark:text-[#F5E3CD]/70">No table reservations yet.</p>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {reservations.map((r) => (
            <div
              key={r.id}
              className="rounded-2xl border border-black/10 bg-[#fdf6f0] p-4 dark:border-white/10 dark:bg-[#1a0a06]"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-sm font-bold text-[#1a0a06] dark:text-[#F5E3CD]">
                    {r.customerName}
                  </div>
                  <div className="text-[11px] text-[#6b4c3b] dark:text-[#F5E3CD]/70">
                    {r.customerEmail}
                  </div>
                </div>
                <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[10px] font-bold text-emerald-600 dark:text-emerald-400">
                  {r.status}
                </span>
              </div>

              <div className="mt-3 space-y-1 text-xs text-[#6b4c3b] dark:text-[#F5E3CD]/80">
                <div className="flex items-center gap-1.5">
                  <MapPin size={13} className="text-[#F91914]" /> {r.location}
                </div>
                <div className="flex items-center gap-1.5">
                  <Users size={13} className="text-[#F91914]" /> {r.guests}
                </div>
                <div className="flex items-center gap-1.5">
                  <Calendar size={13} className="text-[#F91914]" /> {r.reservationDate} · {r.reservationTime}
                </div>
              </div>

              <div className="mt-3 flex gap-2">
                <button
                  type="button"
                  onClick={() => updateStatus(r.id, 'CONFIRMED')}
                  className="flex flex-1 items-center justify-center gap-1 rounded-xl bg-emerald-600 py-1.5 text-[11px] font-bold text-white"
                >
                  <CheckCircle2 size={12} /> Confirm &amp; Mail
                </button>
                <button
                  type="button"
                  onClick={() => updateStatus(r.id, 'SEATED')}
                  className="flex-1 rounded-xl border border-black/15 py-1.5 text-[11px] font-bold dark:border-white/15"
                >
                  Seated
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
};

export default ReservationsManagerPanel;
