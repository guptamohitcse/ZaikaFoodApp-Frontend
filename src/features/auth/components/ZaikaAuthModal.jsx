import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useNavigate } from 'react-router-dom';
import { GoogleLogin } from '@react-oauth/google';
import { X, ArrowUpRight, Loader2, Mail, Lock, User, Phone, ShieldCheck, WifiOff } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../../../context/AuthContext';
import { useNetworkStatus } from '../../../hooks/useNetworkStatus';
import api from '../../../services/api';
import OtpBoxInput from './OtpBoxInput';

const loginSchema = z.object({
  identifier: z.string().min(1, 'Email or username is required'),
  password: z.string().min(1, 'Password is required'),
});

const registerSchema = z
  .object({
    fullName: z.string().min(2, 'Full name is required'),
    email: z.string().email('Enter a valid email address'),
    phone: z.string().regex(/^(\+91)?[0-9\s-]{7,15}$/, 'Enter a valid phone number'),
    password: z
      .string()
      .min(8, 'Minimum 8 characters')
      .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/, 'Must include uppercase, lowercase, and a number'),
    confirmPassword: z.string(),
    acceptTerms: z.literal(true, { errorMap: () => ({ message: 'Accept terms to continue' }) }),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

const resetPasswordSchema = z
  .object({
    newPassword: z
      .string()
      .min(8, 'Minimum 8 characters')
      .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/, 'Must include uppercase, lowercase, and a number'),
    confirmPassword: z.string(),
  })
  .refine((d) => d.newPassword === d.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

export const ZaikaAuthModal = ({ isOpen, initialMode = 'login', onClose }) => {
  const { login, googleLogin, verify2fa, registerV2, verifyRegistrationOtp } = useAuth();
  const { isOnline } = useNetworkStatus();
  const navigate = useNavigate();

  // Views: 'login' | 'register' | 'verify-otp' | '2fa' | 'forgot-email' | 'forgot-otp' | 'forgot-reset'
  const [view, setView] = useState(initialMode === 'signup' ? 'register' : 'login');
  const [submitting, setSubmitting] = useState(false);

  // OTP / MFA state
  const [pendingEmail, setPendingEmail] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [resendCooldown, setResendCooldown] = useState(0);
  const [mfaToken, setMfaToken] = useState('');
  const [useBackupCode, setUseBackupCode] = useState(false);
  const [backupCode, setBackupCode] = useState('');
  const [trustDevice, setTrustDevice] = useState(false);
  const [resetToken, setResetToken] = useState('');

  useEffect(() => {
    if (isOpen) {
      setView(initialMode === 'signup' ? 'register' : 'login');
      setOtpCode('');
      setBackupCode('');
    }
  }, [initialMode, isOpen]);

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const t = setTimeout(() => setResendCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [resendCooldown]);

  const loginForm = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: { identifier: '', password: '' },
  });

  const registerForm = useForm({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      fullName: '',
      email: '',
      phone: '+91 ',
      password: '',
      confirmPassword: '',
      acceptTerms: false,
    },
  });

  const resetForm = useForm({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { newPassword: '', confirmPassword: '' },
  });

  const pwdVal = registerForm.watch('password', '');
  const strengthScore = [
    pwdVal.length >= 8,
    /[A-Z]/.test(pwdVal),
    /[a-z]/.test(pwdVal),
    /\d/.test(pwdVal),
  ].filter(Boolean).length;

  if (!isOpen) return null;

  const redirectAfterAuth = (userSummary) => {
    onClose?.();
    const role = userSummary?.role;
    if (role === 'ADMIN') navigate('/admin/dashboard', { replace: true });
    else if (role === 'COOK') navigate('/cook/dashboard', { replace: true });
    else navigate('/customerhome', { replace: true });
  };

  const handleLogin = async (data) => {
    if (!isOnline) return;
    setSubmitting(true);
    try {
      const res = await login(data);
      const payload = res?.data;
      if (payload?.mfaRequired) {
        setMfaToken(payload.mfaToken);
        setOtpCode('');
        setView('2fa');
        return;
      }
      toast.success('Signed in to Zaika.');
      redirectAfterAuth(payload?.user);
    } catch (err) {
      const msg = err.customMessage || 'Incorrect email or password';
      if (msg.includes('EMAIL_NOT_VERIFIED')) {
        setPendingEmail(data.identifier.includes('@') ? data.identifier : '');
        setView('verify-otp');
        toast.error('Please verify your email first.');
      } else {
        toast.error(msg);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleRegister = async (data) => {
    if (!isOnline) return;
    setSubmitting(true);
    try {
      await registerV2({
        fullName: data.fullName,
        email: data.email,
        phone: data.phone,
        password: data.password,
        acceptTerms: data.acceptTerms,
      });
      setPendingEmail(data.email.trim().toLowerCase());
      setOtpCode('');
      setResendCooldown(30);
      setView('verify-otp');
      toast.success('Verification code sent to your email.');
    } catch (err) {
      toast.error(err.customMessage || 'Could not create account');
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerifyRegOtp = async (e) => {
    e.preventDefault();
    if (otpCode.length !== 6) {
      toast.error('Enter the 6-digit code');
      return;
    }
    setSubmitting(true);
    try {
      const res = await verifyRegistrationOtp({ email: pendingEmail, code: otpCode });
      toast.success('Email verified. Welcome to Zaika.');
      redirectAfterAuth(res?.data?.user);
    } catch (err) {
      toast.error(err.customMessage || 'Invalid or expired code');
    } finally {
      setSubmitting(false);
    }
  };

  const handleResendOtp = async (purpose = 'REGISTER') => {
    if (resendCooldown > 0 || !pendingEmail) return;
    try {
      await api.post('/api/auth/resend-otp', { email: pendingEmail, purpose });
      setResendCooldown(30);
      toast.success('A new verification code was sent.');
    } catch (err) {
      toast.error(err.customMessage || 'Please wait before resending');
    }
  };

  const handleGoogleSuccess = async (credResponse) => {
    if (!credResponse?.credential) return;
    setSubmitting(true);
    try {
      const res = await googleLogin(credResponse.credential);
      const payload = res?.data;
      if (payload?.mfaRequired) {
        setMfaToken(payload.mfaToken);
        setOtpCode('');
        setView('2fa');
        return;
      }
      toast.success('Signed in with Google.');
      redirectAfterAuth(payload?.user);
    } catch (err) {
      toast.error(err.customMessage || 'Google Sign-In failed');
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerify2fa = async (e) => {
    e.preventDefault();
    const code = useBackupCode ? backupCode.trim() : otpCode;
    if (!code) return;
    setSubmitting(true);
    try {
      const res = await verify2fa({ mfaToken, code, trustDevice });
      toast.success('Two-factor authentication verified.');
      redirectAfterAuth(res?.data?.user);
    } catch (err) {
      toast.error(err.customMessage || 'Invalid authentication code');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSendEmail2fa = async () => {
    try {
      await api.post('/api/auth/2fa/email-otp', { mfaToken });
      toast.success('Verification code sent to your email.');
    } catch (err) {
      toast.error(err.customMessage || 'Could not send email code');
    }
  };

  const handleForgotEmail = async (e) => {
    e.preventDefault();
    if (!pendingEmail) return;
    setSubmitting(true);
    try {
      await api.post('/api/auth/forgot-password', { email: pendingEmail });
      setOtpCode('');
      setResendCooldown(30);
      setView('forgot-otp');
      toast.success('If an account exists, we have sent a code.');
    } catch (err) {
      toast.error(err.customMessage || 'Request failed');
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerifyResetOtp = async (e) => {
    e.preventDefault();
    if (otpCode.length !== 6) return;
    setSubmitting(true);
    try {
      const res = await api.post('/api/auth/verify-reset-otp', { email: pendingEmail, code: otpCode });
      setResetToken(res.data?.data?.resetToken || '');
      setView('forgot-reset');
    } catch (err) {
      toast.error(err.customMessage || 'Invalid or expired code');
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetPassword = async (data) => {
    setSubmitting(true);
    try {
      await api.post('/api/auth/reset-password', { resetToken, newPassword: data.newPassword });
      toast.success('Password updated. Please sign in.');
      setView('login');
    } catch (err) {
      toast.error(err.customMessage || 'Could not reset password');
    } finally {
      setSubmitting(false);
    }
  };

  const hasGoogleClient = Boolean(import.meta.env.VITE_GOOGLE_CLIENT_ID);

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Zaika authentication"
      onClick={onClose}
    >
      <div
        className="relative max-h-[92vh] w-full max-w-md overflow-y-auto rounded-[24px] border border-[#3B0D1E]/15 bg-[#FFFBF2] p-6 text-[#2B0A16] shadow-2xl sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close authentication modal"
          className="absolute right-5 top-5 flex h-10 w-10 items-center justify-center rounded-full border border-[#3B0D1E]/15 bg-white text-[#6B4C3B] hover:text-[#2B0A16]"
        >
          <X className="h-5 w-5" strokeWidth={1.5} />
        </button>

        {!isOnline && (
          <div className="mb-4 flex items-center gap-2 rounded-xl border border-[#ffb703]/40 bg-[#E02F24]/10 px-3.5 py-2.5 font-body text-xs text-[#E02F24]">
            <WifiOff className="h-4 w-4 shrink-0" strokeWidth={1.5} />
            <span>You are offline. Sign in requires an active connection.</span>
          </div>
        )}

        {/* VIEW: LOGIN */}
        {view === 'login' && (
          <>
            <h2 className="font-display text-3xl font-bold text-[#2B0A16]">Sign in to Zaika</h2>
            <p className="mt-1 font-body text-sm text-[#6B4C3B]">
              Access your saved addresses, orders, and security settings.
            </p>

            <div className="mt-5 grid grid-cols-2 rounded-pill border border-[#3B0D1E]/15 bg-white p-1">
              <button
                type="button"
                onClick={() => setView('login')}
                className="rounded-pill bg-[#E02F24] py-2 font-body text-xs font-semibold text-white"
              >
                Sign in
              </button>
              <button
                type="button"
                onClick={() => setView('register')}
                className="rounded-pill py-2 font-body text-xs font-semibold text-[#6B4C3B] hover:text-[#2B0A16]"
              >
                Create account
              </button>
            </div>

            <form onSubmit={loginForm.handleSubmit(handleLogin)} className="mt-5 space-y-4">
              <div>
                <label className="mb-1.5 block font-body text-xs text-[#6B4C3B]">Email or username</label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B4C3B]" strokeWidth={1.5} />
                  <input
                    type="text"
                    placeholder="you@example.com"
                    {...loginForm.register('identifier')}
                    className="h-11 w-full rounded-xl border border-[#3B0D1E]/15 bg-white pl-10 pr-4 font-body text-sm text-[#2B0A16]"
                  />
                </div>
                {loginForm.formState.errors.identifier && (
                  <p className="mt-1 text-xs text-[#E02F24]">{loginForm.formState.errors.identifier.message}</p>
                )}
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label className="font-body text-xs text-[#6B4C3B]">Password</label>
                  <button
                    type="button"
                    onClick={() => setView('forgot-email')}
                    className="font-body text-xs text-[#E02F24] hover:text-[#b91c1c]"
                  >
                    Forgot password?
                  </button>
                </div>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B4C3B]" strokeWidth={1.5} />
                  <input
                    type="password"
                    placeholder="••••••••"
                    {...loginForm.register('password')}
                    className="h-11 w-full rounded-xl border border-[#3B0D1E]/15 bg-white pl-10 pr-4 font-body text-sm text-[#2B0A16]"
                  />
                </div>
                {loginForm.formState.errors.password && (
                  <p className="mt-1 text-xs text-[#E02F24]">{loginForm.formState.errors.password.message}</p>
                )}
              </div>

              <button
                type="submit"
                disabled={submitting || !isOnline}
                className="zaika-pill-btn h-12 w-full justify-between px-5 text-sm"
              >
                <span>{submitting ? 'Signing in...' : 'Sign in'}</span>
                <span className="arrow-circle">
                  {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <ArrowUpRight className="h-4 w-4" strokeWidth={1.5} />}
                </span>
              </button>
            </form>

            <div className="my-5 flex items-center">
              <div className="flex-grow border-t border-[#3B0D1E]/15" />
              <span className="mx-3 font-body text-xs text-[#6B4C3B]">or</span>
              <div className="flex-grow border-t border-[#3B0D1E]/15" />
            </div>

            {hasGoogleClient ? (
              <div className="flex justify-center">
                <GoogleLogin
                  onSuccess={handleGoogleSuccess}
                  onError={() => toast.error('Google Sign-In failed')}
                  theme="filled_black"
                  shape="pill"
                  size="large"
                  text="continue_with"
                />
              </div>
            ) : (
              <p className="text-center font-body text-xs text-[#6B4C3B]">
                Set <code className="text-[#2B0A16]">VITE_GOOGLE_CLIENT_ID</code> to enable Google Sign-In.
              </p>
            )}
          </>
        )}

        {/* VIEW: REGISTER */}
        {view === 'register' && (
          <>
            <h2 className="font-display text-3xl font-bold text-[#2B0A16]">Create account</h2>
            <p className="mt-1 font-body text-sm text-[#6B4C3B]">
              We will send a 6-digit verification code to your email.
            </p>

            <div className="mt-5 grid grid-cols-2 rounded-pill border border-[#3B0D1E]/15 bg-white p-1">
              <button
                type="button"
                onClick={() => setView('login')}
                className="rounded-pill py-2 font-body text-xs font-semibold text-[#6B4C3B] hover:text-[#2B0A16]"
              >
                Sign in
              </button>
              <button
                type="button"
                onClick={() => setView('register')}
                className="rounded-pill bg-[#E02F24] py-2 font-body text-xs font-semibold text-white"
              >
                Create account
              </button>
            </div>

            <form onSubmit={registerForm.handleSubmit(handleRegister)} className="mt-5 space-y-3.5">
              <div>
                <label className="mb-1 block font-body text-xs text-[#6B4C3B]">Full name</label>
                <div className="relative">
                  <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B4C3B]" strokeWidth={1.5} />
                  <input
                    type="text"
                    placeholder="Aarav Mehta"
                    {...registerForm.register('fullName')}
                    className="h-11 w-full rounded-xl border border-[#3B0D1E]/15 bg-white pl-10 pr-4 font-body text-sm text-[#2B0A16]"
                  />
                </div>
                {registerForm.formState.errors.fullName && (
                  <p className="mt-1 text-xs text-[#E02F24]">{registerForm.formState.errors.fullName.message}</p>
                )}
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block font-body text-xs text-[#6B4C3B]">Email</label>
                  <input
                    type="email"
                    placeholder="you@example.com"
                    {...registerForm.register('email')}
                    className="h-11 w-full rounded-xl border border-[#3B0D1E]/15 bg-white px-3.5 font-body text-sm text-[#2B0A16]"
                  />
                  {registerForm.formState.errors.email && (
                    <p className="mt-1 text-xs text-[#E02F24]">{registerForm.formState.errors.email.message}</p>
                  )}
                </div>
                <div>
                  <label className="mb-1 block font-body text-xs text-[#6B4C3B]">Phone</label>
                  <div className="relative">
                    <Phone className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B4C3B]" strokeWidth={1.5} />
                    <input
                      type="tel"
                      {...registerForm.register('phone')}
                      className="h-11 w-full rounded-xl border border-[#3B0D1E]/15 bg-white pl-9 pr-3 font-body text-sm text-[#2B0A16]"
                    />
                  </div>
                  {registerForm.formState.errors.phone && (
                    <p className="mt-1 text-xs text-[#E02F24]">{registerForm.formState.errors.phone.message}</p>
                  )}
                </div>
              </div>

              <div>
                <label className="mb-1 block font-body text-xs text-[#6B4C3B]">Password</label>
                <input
                  type="password"
                  placeholder="Min 8 chars, upper, lower & number"
                  {...registerForm.register('password')}
                  className="h-11 w-full rounded-xl border border-[#3B0D1E]/15 bg-white px-3.5 font-body text-sm text-[#2B0A16]"
                />
                {/* Live password-strength meter */}
                <div className="mt-2 grid grid-cols-4 gap-1.5" aria-label="Password strength">
                  {[1, 2, 3, 4].map((step) => (
                    <div
                      key={step}
                      className={`h-1.5 rounded-full ${
                        strengthScore >= step ? 'bg-[#E02F24]' : 'bg-white/10'
                      }`}
                    />
                  ))}
                </div>
                {registerForm.formState.errors.password && (
                  <p className="mt-1 text-xs text-[#E02F24]">{registerForm.formState.errors.password.message}</p>
                )}
              </div>

              <div>
                <label className="mb-1 block font-body text-xs text-[#6B4C3B]">Confirm password</label>
                <input
                  type="password"
                  placeholder="Repeat password"
                  {...registerForm.register('confirmPassword')}
                  className="h-11 w-full rounded-xl border border-[#3B0D1E]/15 bg-white px-3.5 font-body text-sm text-[#2B0A16]"
                />
                {registerForm.formState.errors.confirmPassword && (
                  <p className="mt-1 text-xs text-[#E02F24]">{registerForm.formState.errors.confirmPassword.message}</p>
                )}
              </div>

              <label className="flex items-start gap-2.5 font-body text-xs text-[#6B4C3B]">
                <input
                  type="checkbox"
                  {...registerForm.register('acceptTerms')}
                  className="mt-0.5 h-4 w-4 accent-[#ffb703]"
                />
                <span>I accept Zaika’s Terms of Service and Privacy Policy.</span>
              </label>
              {registerForm.formState.errors.acceptTerms && (
                <p className="text-xs text-[#E02F24]">{registerForm.formState.errors.acceptTerms.message}</p>
              )}

              <button
                type="submit"
                disabled={submitting || !isOnline}
                className="zaika-pill-btn h-12 w-full justify-between px-5 text-sm"
              >
                <span>{submitting ? 'Sending OTP...' : 'Continue & send Gmail OTP'}</span>
                <span className="arrow-circle">
                  <ArrowUpRight className="h-4 w-4" strokeWidth={1.5} />
                </span>
              </button>
            </form>

            <div className="my-4 flex items-center">
              <div className="flex-grow border-t border-[#3B0D1E]/15" />
              <span className="mx-3 font-body text-xs text-[#6B4C3B]">or</span>
              <div className="flex-grow border-t border-[#3B0D1E]/15" />
            </div>

            {hasGoogleClient && (
              <div className="flex justify-center">
                <GoogleLogin
                  onSuccess={handleGoogleSuccess}
                  onError={() => toast.error('Google Sign-Up failed')}
                  theme="outline"
                  shape="pill"
                  size="large"
                  text="signup_with"
                />
              </div>
            )}
          </>
        )}

        {/* VIEW: EMAIL OTP VERIFICATION */}
        {view === 'verify-otp' && (
          <form onSubmit={handleVerifyRegOtp} className="space-y-5">
            <h2 className="font-display text-3xl font-bold text-[#2B0A16]">Verify your email</h2>
            <p className="font-body text-sm text-[#6B4C3B]">
              Enter the 6-digit code sent to <span className="text-[#2B0A16]">{pendingEmail}</span>.
            </p>
            <OtpBoxInput value={otpCode} onChange={setOtpCode} disabled={submitting} />
            <button
              type="submit"
              disabled={submitting || otpCode.length !== 6 || !isOnline}
              className="zaika-pill-btn h-12 w-full justify-between px-5 text-sm"
            >
              <span>{submitting ? 'Verifying...' : 'Verify and continue'}</span>
              <span className="arrow-circle">
                <ArrowUpRight className="h-4 w-4" strokeWidth={1.5} />
              </span>
            </button>
            <div className="flex items-center justify-between font-body text-xs text-[#6B4C3B]">
              <button
                type="button"
                disabled={resendCooldown > 0}
                onClick={() => handleResendOtp('REGISTER')}
                className="text-[#E02F24] disabled:text-[#6B4C3B]"
              >
                {resendCooldown > 0 ? `Resend code in ${resendCooldown}s` : 'Resend code'}
              </button>
              <button type="button" onClick={() => setView('login')} className="hover:text-[#2B0A16]">
                Back to sign in
              </button>
            </div>
          </form>
        )}

        {/* VIEW: 2FA VERIFICATION */}
        {view === '2fa' && (
          <form onSubmit={handleVerify2fa} className="space-y-5">
            <div className="flex items-center gap-2.5 text-[#E02F24]">
              <ShieldCheck className="h-6 w-6" strokeWidth={1.5} />
              <span className="font-body text-xs uppercase tracking-[0.2em]">Two-factor check</span>
            </div>
            <h2 className="font-display text-3xl font-bold text-[#2B0A16]">Enter verification code</h2>
            <p className="font-body text-sm text-[#6B4C3B]">
              {useBackupCode
                ? 'Enter one of your 10-character single-use backup codes.'
                : 'Enter the 6-digit code from your authenticator app or email.'}
            </p>

            {useBackupCode ? (
              <input
                type="text"
                value={backupCode}
                onChange={(e) => setBackupCode(e.target.value)}
                placeholder="ABCD123456"
                className="h-12 w-full rounded-xl border border-white/[0.12] bg-white px-4 font-mono text-center text-lg uppercase tracking-widest text-[#2B0A16]"
              />
            ) : (
              <OtpBoxInput value={otpCode} onChange={setOtpCode} disabled={submitting} label="2FA code" />
            )}

            <label className="flex items-center gap-2.5 font-body text-xs text-[#6B4C3B]">
              <input
                type="checkbox"
                checked={trustDevice}
                onChange={(e) => setTrustDevice(e.target.checked)}
                className="h-4 w-4 accent-[#ffb703]"
              />
              <span>Trust this device for 30 days</span>
            </label>

            <button
              type="submit"
              disabled={submitting || !isOnline}
              className="zaika-pill-btn h-12 w-full justify-between px-5 text-sm"
            >
              <span>{submitting ? 'Verifying...' : 'Confirm code'}</span>
              <span className="arrow-circle">
                <ArrowUpRight className="h-4 w-4" strokeWidth={1.5} />
              </span>
            </button>

            <div className="flex flex-wrap items-center justify-between gap-2 font-body text-xs text-[#E02F24]">
              <button type="button" onClick={() => setUseBackupCode((v) => !v)}>
                {useBackupCode ? 'Use authenticator app' : 'Use a backup code'}
              </button>
              <button type="button" onClick={handleSendEmail2fa}>
                Email me a code instead
              </button>
            </div>
          </form>
        )}

        {/* VIEW: FORGOT PASSWORD EMAIL */}
        {view === 'forgot-email' && (
          <form onSubmit={handleForgotEmail} className="space-y-4">
            <h2 className="font-display text-3xl font-bold text-[#2B0A16]">Reset password</h2>
            <p className="font-body text-sm text-[#6B4C3B]">
              Enter your email address and we will send a 6-digit reset code.
            </p>
            <input
              type="email"
              required
              value={pendingEmail}
              onChange={(e) => setPendingEmail(e.target.value)}
              placeholder="you@example.com"
              className="h-11 w-full rounded-xl border border-[#3B0D1E]/15 bg-white px-4 font-body text-sm text-[#2B0A16]"
            />
            <button type="submit" disabled={submitting || !isOnline} className="zaika-pill-btn h-12 w-full justify-between px-5 text-sm">
              <span>Send reset code</span>
              <span className="arrow-circle"><ArrowUpRight className="h-4 w-4" strokeWidth={1.5} /></span>
            </button>
            <button type="button" onClick={() => setView('login')} className="font-body text-xs text-[#6B4C3B] hover:text-[#2B0A16]">
              Back to sign in
            </button>
          </form>
        )}

        {/* VIEW: FORGOT PASSWORD OTP */}
        {view === 'forgot-otp' && (
          <form onSubmit={handleVerifyResetOtp} className="space-y-5">
            <h2 className="font-display text-3xl font-bold text-[#2B0A16]">Enter reset code</h2>
            <p className="font-body text-sm text-[#6B4C3B]">
              If an account exists for <span className="text-[#2B0A16]">{pendingEmail}</span>, enter the 6-digit code below.
            </p>
            <OtpBoxInput value={otpCode} onChange={setOtpCode} disabled={submitting} />
            <button type="submit" disabled={submitting || otpCode.length !== 6} className="zaika-pill-btn h-12 w-full justify-between px-5 text-sm">
              <span>Verify code</span>
              <span className="arrow-circle"><ArrowUpRight className="h-4 w-4" strokeWidth={1.5} /></span>
            </button>
          </form>
        )}

        {/* VIEW: RESET NEW PASSWORD */}
        {view === 'forgot-reset' && (
          <form onSubmit={resetForm.handleSubmit(handleResetPassword)} className="space-y-4">
            <h2 className="font-display text-3xl font-bold text-[#2B0A16]">Set new password</h2>
            <div>
              <label className="mb-1 block font-body text-xs text-[#6B4C3B]">New password</label>
              <input
                type="password"
                {...resetForm.register('newPassword')}
                className="h-11 w-full rounded-xl border border-[#3B0D1E]/15 bg-white px-4 font-body text-sm text-[#2B0A16]"
              />
              {resetForm.formState.errors.newPassword && (
                <p className="mt-1 text-xs text-[#E02F24]">{resetForm.formState.errors.newPassword.message}</p>
              )}
            </div>
            <div>
              <label className="mb-1 block font-body text-xs text-[#6B4C3B]">Confirm password</label>
              <input
                type="password"
                {...resetForm.register('confirmPassword')}
                className="h-11 w-full rounded-xl border border-[#3B0D1E]/15 bg-white px-4 font-body text-sm text-[#2B0A16]"
              />
              {resetForm.formState.errors.confirmPassword && (
                <p className="mt-1 text-xs text-[#E02F24]">{resetForm.formState.errors.confirmPassword.message}</p>
              )}
            </div>
            <button type="submit" disabled={submitting} className="zaika-pill-btn h-12 w-full justify-between px-5 text-sm">
              <span>Update password</span>
              <span className="arrow-circle"><ArrowUpRight className="h-4 w-4" strokeWidth={1.5} /></span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export default ZaikaAuthModal;
