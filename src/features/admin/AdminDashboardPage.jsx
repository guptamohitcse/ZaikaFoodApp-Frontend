import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Navbar } from '../../components/common/Navbar';
import api from '../../services/api';
import { ShieldCheck, Users, Server, Database, Activity, RefreshCw } from 'lucide-react';
import toast from 'react-hot-toast';

const AdminDashboardPage = () => {
  const { user } = useAuth();
  const [adminStats, setAdminStats] = useState(null);
  const [loadingStats, setLoadingStats] = useState(true);

  const fetchDashboardStats = async () => {
    setLoadingStats(true);
    try {
      const res = await api.get('/admin/dashboard');
      if (res.data && res.data.success) {
        setAdminStats(res.data.data);
      }
    } catch (err) {
      toast.error('Failed to load admin telemetry.');
    } finally {
      setLoadingStats(false);
    }
  };

  useEffect(() => {
    fetchDashboardStats();
  }, []);

  return (
    <div className="min-h-screen bg-[#120306] text-white">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-8 py-8 space-y-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 glass-panel p-6 rounded-3xl border-brandRed/30">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-brandRed/30 text-warmOrange border border-warmOrange/30 mb-2">
              <ShieldCheck size={14} />
              Administrative Level Access
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight text-white">Admin Dashboard</h1>
            <p className="text-sm text-gray-400 mt-1">Platform management, security monitoring, and active system telemetry.</p>
          </div>

          <button
            onClick={fetchDashboardStats}
            disabled={loadingStats}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/10 text-xs font-semibold tracking-wider uppercase transition-all"
          >
            <RefreshCw size={14} className={loadingStats ? 'animate-spin' : ''} />
            Refresh Telemetry
          </button>
        </div>

        {/* Telemetry Metrics */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="glass-panel p-6 rounded-2xl border-white/10">
            <div className="flex items-center justify-between text-warmOrange mb-3">
              <span className="text-xs font-semibold uppercase tracking-wider text-gray-400">Current Admin</span>
              <Users size={20} />
            </div>
            <p className="text-xl font-bold text-white truncate">@{adminStats?.adminUser || user?.username}</p>
            <p className="text-xs text-gray-400 mt-1">Active authenticated administrator</p>
          </div>

          <div className="glass-panel p-6 rounded-2xl border-white/10">
            <div className="flex items-center justify-between text-green-400 mb-3">
              <span className="text-xs font-semibold uppercase tracking-wider text-gray-400">Server Health</span>
              <Activity size={20} />
            </div>
            <p className="text-xl font-bold text-green-400">{adminStats?.systemHealth || 'OPTIMAL'}</p>
            <p className="text-xs text-gray-400 mt-1">Spring Boot 3 REST Backend (Port 8080)</p>
          </div>

          <div className="glass-panel p-6 rounded-2xl border-white/10">
            <div className="flex items-center justify-between text-accentGold mb-3">
              <span className="text-xs font-semibold uppercase tracking-wider text-gray-400">Database Engine</span>
              <Database size={20} />
            </div>
            <p className="text-xl font-bold text-white">MySQL 8.0</p>
            <p className="text-xs text-gray-400 mt-1">Tokens revocation table synchronized</p>
          </div>

          <div className="glass-panel p-6 rounded-2xl border-white/10">
            <div className="flex items-center justify-between text-brandRed mb-3">
              <span className="text-xs font-semibold uppercase tracking-wider text-gray-400">Security Mode</span>
              <Server size={20} />
            </div>
            <p className="text-xl font-bold text-white">HttpOnly Strict</p>
            <p className="text-xs text-gray-400 mt-1">JJWT 256-bit with DB validation</p>
          </div>
        </div>
      </main>
    </div>
  );
};

export default AdminDashboardPage;
