import React, { useState, useEffect } from 'react';
import { X, Mail, KeyRound, Lock, Loader2, CheckCircle2 } from 'lucide-react';
import api from '../../../services/api';
import toast from 'react-hot-toast';
import { useTranslation } from 'react-i18next';

export const ForgotPasswordModal = ({ isOpen, onClose, defaultEmail = '' }) => {
  const { t } = useTranslation();
  const [step, setStep] = useState(1); // 1 = send OTP, 2 = verify OTP & reset
  const [email, setEmail] = useState(defaultEmail);
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setEmail(defaultEmail || '');
      setOtp('');
      setNewPassword('');
      setStep(1);
    }
  }, [isOpen, defaultEmail]);

  if (!isOpen) return null;

  const handleSendOtp = async (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    setLoading(true);
    try {
      const res = await api.post('/api/auth/forgot-password', { email: email.trim() });
      toast.success(res.data?.message || 'OTP sent to your email!');
      setStep(2);
    } catch (err) {
      toast.error(err.response?.data?.message || err.customMessage || 'Could not send OTP');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = async (e) => {
    e.preventDefault();
    if (newPassword.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }
    setLoading(true);
    try {
      const res = await api.post('/api/auth/reset-password', {
        email: email.trim(),
        otp: otp.trim(),
        newPassword,
      });
      toast.success(res.data?.message || 'Password reset successfully!');
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.message || err.customMessage || 'Invalid or expired OTP');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="w-full max-w-md rounded-3xl bg-white dark:bg-[#24100c] border-2 border-white dark:border-white/15 shadow-2xl p-6 text-[#1a0a06] dark:text-[#F5E3CD] relative">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute top-4 right-4 p-1.5 rounded-full hover:bg-black/10 dark:hover:bg-white/10 text-[#6b4c3b] dark:text-[#F5E3CD]/70"
        >
          <X size={18} />
        </button>

        <div className="flex items-center gap-2.5 mb-4">
          <div className="w-10 h-10 rounded-2xl bg-[#F91914]/15 text-[#F91914] flex items-center justify-center">
            <KeyRound size={20} />
          </div>
          <div>
            <h3 className="text-lg font-extrabold">{t('forgotPassword')}</h3>
            <p className="text-xs text-[#6b4c3b] dark:text-[#F5E3CD]/65">
              {step === 1 ? 'Enter your account email to receive a 6-digit OTP' : 'Enter the OTP sent to your email and your new password'}
            </p>
          </div>
        </div>

        {step === 1 ? (
          <form onSubmit={handleSendOtp} className="space-y-4">
            <div>
              <label className="text-xs font-bold text-[#6b4c3b] dark:text-[#F5E3CD]/75 block mb-1">Email</label>
              <div className="relative">
                <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#6b4c3b] dark:text-[#F5E3CD]/50" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#fdf6f0] dark:bg-[#1a0a06] border border-[#1a0a06]/15 dark:border-white/15 text-sm outline-none focus:border-[#F91914]"
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl bg-[#F91914] hover:bg-[#1a0a06] dark:hover:bg-[#ff6b35] text-[#F5E3CD] font-bold text-sm flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
            >
              {loading ? <Loader2 size={16} className="animate-spin" /> : 'Send 6-Digit OTP'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleReset} className="space-y-3.5">
            <div>
              <label className="text-xs font-bold text-[#6b4c3b] dark:text-[#F5E3CD]/75 block mb-1">6-Digit OTP</label>
              <input
                type="text"
                required
                maxLength={6}
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                placeholder="123456"
                className="w-full px-4 py-2.5 rounded-xl bg-[#fdf6f0] dark:bg-[#1a0a06] border border-[#1a0a06]/15 dark:border-white/15 text-sm font-mono tracking-widest outline-none focus:border-[#F91914]"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-[#6b4c3b] dark:text-[#F5E3CD]/75 block mb-1">New Password</label>
              <div className="relative">
                <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#6b4c3b] dark:text-[#F5E3CD]/50" />
                <input
                  type="password"
                  required
                  minLength={6}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Min 6 characters"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#fdf6f0] dark:bg-[#1a0a06] border border-[#1a0a06]/15 dark:border-white/15 text-sm outline-none focus:border-[#F91914]"
                />
              </div>
            </div>
            <div className="flex gap-2 pt-1">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="px-4 py-2.5 rounded-xl border border-[#1a0a06]/15 dark:border-white/15 text-xs font-bold"
              >
                Back
              </button>
              <button
                type="submit"
                disabled={loading}
                className="flex-1 py-2.5 rounded-xl bg-[#F91914] hover:bg-[#1a0a06] dark:hover:bg-[#ff6b35] text-[#F5E3CD] font-bold text-sm flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
              >
                {loading ? <Loader2 size={16} className="animate-spin" /> : <><CheckCircle2 size={16} /> {t('resetPassword')}</>}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default ForgotPasswordModal;
