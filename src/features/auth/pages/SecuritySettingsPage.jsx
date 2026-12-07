import React, { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { QRCodeSVG } from 'qrcode.react';
import { Shield, Copy, Download, LogOut, Trash2, ArrowUpRight } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../../../context/AuthContext';
import api from '../../../services/api';
import Navbar from '../../../components/zaika/Navbar';
import OtpBoxInput from '../components/OtpBoxInput';

export const SecuritySettingsPage = () => {
  const { user, refreshUser } = useAuth();
  const queryClient = useQueryClient();

  const [currentPassword, setCurrentPassword] = useState('');
  const [setupData, setSetupData] = useState(null);
  const [totpCode, setTotpCode] = useState('');
  const [backupCodes, setBackupCodes] = useState([]);
  const [disableCode, setDisableCode] = useState('');

  const { data: sessions = [] } = useQuery({
    queryKey: ['auth-sessions'],
    queryFn: async () => (await api.get('/api/auth/sessions')).data?.data || [],
  });

  const { data: connectedAccounts = [] } = useQuery({
    queryKey: ['connected-accounts'],
    queryFn: async () => (await api.get('/api/auth/connected-accounts')).data?.data || [],
  });

  const handleStart2fa = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/api/2fa/setup', { currentPassword });
      setSetupData(res.data?.data);
      setTotpCode('');
    } catch (err) {
      toast.error(err.customMessage || 'Password verification failed');
    }
  };

  const handleConfirm2fa = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/api/2fa/confirm', { code: totpCode });
      setBackupCodes(res.data?.data?.backupCodes || []);
      setSetupData(null);
      setCurrentPassword('');
      await refreshUser();
      toast.success('Two-factor authentication is now enabled.');
    } catch (err) {
      toast.error(err.customMessage || 'Invalid authenticator code');
    }
  };

  const handleDisable2fa = async (e) => {
    e.preventDefault();
    try {
      await api.post('/api/2fa/disable', { currentPassword, code: disableCode });
      setDisableCode('');
      setCurrentPassword('');
      setBackupCodes([]);
      await refreshUser();
      toast.success('Two-factor authentication disabled.');
    } catch (err) {
      toast.error(err.customMessage || 'Could not disable 2FA');
    }
  };

  const downloadBackupCodes = () => {
    const blob = new Blob([backupCodes.join('\n')], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'zaika-backup-codes.txt';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleRevokeSession = async (id) => {
    await api.delete(`/api/auth/sessions/${id}`);
    queryClient.invalidateQueries({ queryKey: ['auth-sessions'] });
    toast.success('Device signed out.');
  };

  const handleLogoutEverywhere = async () => {
    await api.post('/api/auth/logout-everywhere');
    window.location.href = '/login';
  };

  const handleUnlinkGoogle = async () => {
    try {
      await api.delete('/api/auth/connected-accounts/google');
      queryClient.invalidateQueries({ queryKey: ['connected-accounts'] });
      toast.success('Google account unlinked.');
    } catch (err) {
      toast.error(err.customMessage || 'Cannot unlink Google');
    }
  };

  return (
    <div className="min-h-screen bg-[#0A0A0A] pt-28 pb-20 text-white">
      <Navbar />
      <main className="mx-auto max-w-4xl space-y-8 px-5 sm:px-8">
        <div>
          <span className="font-body text-xs uppercase tracking-[0.2em] text-[#F26B0F]">Account security</span>
          <h1 className="mt-1 font-display text-4xl font-bold">Security &amp; 2FA</h1>
        </div>

        {/* Two-Factor Authentication */}
        <section className="zaika-card p-6 sm:p-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Shield className="h-5 w-5 text-[#F26B0F]" strokeWidth={1.5} />
              <div>
                <h2 className="font-display text-xl font-bold">Two-factor authentication</h2>
                <p className="font-body text-xs text-[#A1A1A1]">
                  Status: {user?.twoFactorEnabled ? 'Enabled (Authenticator App)' : 'Not enabled'}
                </p>
              </div>
            </div>
          </div>

          {!user?.twoFactorEnabled && !setupData && (
            <form onSubmit={handleStart2fa} className="mt-6 flex flex-col gap-3 sm:flex-row">
              <input
                type="password"
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="Confirm your current password"
                className="h-11 flex-1 rounded-xl border border-white/[0.08] bg-[#0A0A0A] px-4 font-body text-sm text-white"
              />
              <button type="submit" className="zaika-pill-btn h-11 px-5 text-xs">
                <span>Enable 2FA</span>
                <span className="arrow-circle"><ArrowUpRight className="h-4 w-4" strokeWidth={1.5} /></span>
              </button>
            </form>
          )}

          {setupData && (
            <div className="mt-6 grid grid-cols-1 gap-6 border-t border-white/[0.08] pt-6 sm:grid-cols-2">
              <div className="flex flex-col items-center rounded-card bg-white p-4">
                <QRCodeSVG value={setupData.otpauthUri} size={180} />
              </div>
              <div className="space-y-4">
                <p className="font-body text-xs text-[#A1A1A1]">
                  Scan this QR code in Google Authenticator, Authy, or 1Password, or copy the manual key:
                </p>
                <div className="flex items-center justify-between rounded-xl border border-white/[0.08] bg-[#0A0A0A] px-3 py-2 font-mono text-xs text-[#F26B0F]">
                  <span className="truncate">{setupData.manualSecret}</span>
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard.writeText(setupData.manualSecret);
                      toast.success('Secret copied');
                    }}
                    aria-label="Copy secret"
                  >
                    <Copy className="h-4 w-4" strokeWidth={1.5} />
                  </button>
                </div>
                <form onSubmit={handleConfirm2fa} className="space-y-3">
                  <OtpBoxInput value={totpCode} onChange={setTotpCode} label="Confirm TOTP code" />
                  <button type="submit" disabled={totpCode.length !== 6} className="zaika-pill-btn h-11 px-5 text-xs">
                    <span>Confirm and activate</span>
                    <span className="arrow-circle"><ArrowUpRight className="h-4 w-4" strokeWidth={1.5} /></span>
                  </button>
                </form>
              </div>
            </div>
          )}

          {backupCodes.length > 0 && (
            <div className="mt-6 rounded-card border border-[#F26B0F]/40 bg-[#0A0A0A] p-5">
              <h3 className="font-display text-lg font-bold text-[#F26B0F]">Save your backup codes</h3>
              <p className="mt-1 font-body text-xs text-[#A1A1A1]">
                Shown once. Each code can be used once if you lose your authenticator device.
              </p>
              <div className="mt-4 grid grid-cols-2 gap-2 font-mono text-sm">
                {backupCodes.map((c) => (
                  <div key={c} className="rounded-lg bg-[#141414] px-3 py-2 text-center">{c}</div>
                ))}
              </div>
              <div className="mt-4 flex gap-3">
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText(backupCodes.join('\n'));
                    toast.success('Copied backup codes');
                  }}
                  className="flex h-10 items-center gap-2 rounded-pill border border-white/[0.08] px-4 font-body text-xs"
                >
                  <Copy className="h-4 w-4" strokeWidth={1.5} /> Copy
                </button>
                <button
                  type="button"
                  onClick={downloadBackupCodes}
                  className="flex h-10 items-center gap-2 rounded-pill border border-white/[0.08] px-4 font-body text-xs"
                >
                  <Download className="h-4 w-4" strokeWidth={1.5} /> Download .txt
                </button>
              </div>
            </div>
          )}

          {user?.twoFactorEnabled && (
            <form onSubmit={handleDisable2fa} className="mt-6 grid grid-cols-1 gap-3 border-t border-white/[0.08] pt-6 sm:grid-cols-3">
              <input
                type="password"
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="Current password"
                className="h-11 rounded-xl border border-white/[0.08] bg-[#0A0A0A] px-3.5 font-body text-xs text-white"
              />
              <input
                type="text"
                required
                value={disableCode}
                onChange={(e) => setDisableCode(e.target.value)}
                placeholder="6-digit TOTP or backup code"
                className="h-11 rounded-xl border border-white/[0.08] bg-[#0A0A0A] px-3.5 font-body text-xs text-white"
              />
              <button type="submit" className="h-11 rounded-pill border border-red-500/40 px-4 font-body text-xs text-red-400 hover:bg-red-500/10">
                Disable 2FA
              </button>
            </form>
          )}
        </section>

        {/* Connected Accounts */}
        <section className="zaika-card p-6 sm:p-8">
          <h2 className="font-display text-xl font-bold">Connected accounts</h2>
          {connectedAccounts.length === 0 ? (
            <p className="mt-3 font-body text-xs text-[#A1A1A1]">No external OAuth providers linked.</p>
          ) : (
            <div className="mt-4 space-y-3">
              {connectedAccounts.map((acc) => (
                <div key={acc.provider} className="flex items-center justify-between rounded-xl border border-white/[0.08] bg-[#0A0A0A] p-4">
                  <div>
                    <div className="font-display text-sm font-bold">{acc.provider}</div>
                    <div className="font-body text-xs text-[#A1A1A1]">{acc.email}</div>
                  </div>
                  <button
                    type="button"
                    onClick={handleUnlinkGoogle}
                    className="rounded-pill border border-white/[0.08] px-4 py-2 font-body text-xs text-[#A1A1A1] hover:text-white"
                  >
                    Unlink
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Active Sessions */}
        <section className="zaika-card p-6 sm:p-8">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-bold">Active sessions</h2>
            <button
              type="button"
              onClick={handleLogoutEverywhere}
              className="flex h-10 items-center gap-2 rounded-pill border border-white/[0.08] px-4 font-body text-xs text-[#A1A1A1] hover:text-white"
            >
              <LogOut className="h-4 w-4" strokeWidth={1.5} /> Log out everywhere
            </button>
          </div>
          <div className="mt-4 space-y-3">
            {sessions.map((s) => (
              <div key={s.id} className="flex items-center justify-between rounded-xl border border-white/[0.08] bg-[#0A0A0A] p-4">
                <div>
                  <div className="max-w-md truncate font-body text-xs text-white">{s.userAgent || 'Browser session'}</div>
                  <div className="mt-0.5 font-body text-[11px] text-[#A1A1A1]">IP: {s.ip}</div>
                </div>
                <button
                  type="button"
                  onClick={() => handleRevokeSession(s.id)}
                  aria-label="Revoke session"
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-white/[0.08] text-[#A1A1A1] hover:text-white"
                >
                  <Trash2 className="h-4 w-4" strokeWidth={1.5} />
                </button>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
};

export default SecuritySettingsPage;
