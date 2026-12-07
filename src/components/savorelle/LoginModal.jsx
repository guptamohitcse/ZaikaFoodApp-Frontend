import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useNavigate } from 'react-router-dom';
import { X, Mail, Lock, User, Phone, ArrowUpRight, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import { loginSchema, signupSchema } from '../../features/auth/schemas/authSchemas';
import ForgotPasswordModal from '../../features/auth/components/ForgotPasswordModal';

export const LoginModal = ({ isOpen, initialMode = 'login', onClose }) => {
  const { login, signup } = useAuth();
  const navigate = useNavigate();
  const [mode, setMode] = useState(initialMode);
  const [submitting, setSubmitting] = useState(false);
  const [forgotOpen, setForgotOpen] = useState(false);

  useEffect(() => {
    setMode(initialMode);
  }, [initialMode, isOpen]);

  const loginForm = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: { identifier: '', password: '' },
  });

  const signupForm = useForm({
    resolver: zodResolver(signupSchema),
    defaultValues: {
      username: '',
      fullName: '',
      email: '',
      phone: '',
      password: '',
      confirmPassword: '',
    },
  });

  if (!isOpen) return null;

  const handleLoginSubmit = async (data) => {
    setSubmitting(true);
    try {
      const res = await login(data);
      toast.success(res?.message || 'Welcome back to Savorelle!');
      onClose?.();
      const role = res?.data?.role;
      const dest =
        role === 'ADMIN'
          ? '/admin/dashboard'
          : role === 'COOK'
            ? '/cook/dashboard'
            : '/customerhome';
      navigate(dest, { replace: true });
    } catch (err) {
      toast.error(err.customMessage || 'Invalid email or password');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSignupSubmit = async (data) => {
    setSubmitting(true);
    try {
      await signup({
        username: data.username,
        fullName: data.fullName,
        email: data.email,
        phone: data.phone || null,
        password: data.password,
      });
      toast.success('Account created! Please sign in.');
      setMode('login');
      loginForm.setValue('identifier', data.email);
    } catch (err) {
      toast.error(err.customMessage || 'Registration failed. Check your details.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleContinue = () => {
    const base = import.meta.env.VITE_API_URL || '';
    if (base && window.location.search.includes('oauth')) {
      window.location.href = `${base}/oauth2/authorization/google`;
      return;
    }
    toast('Google Sign-In connects via your backend OAuth provider. Use email & password or configure /oauth2/authorization/google.', {
      icon: '🔐',
    });
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/75 p-4 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label="Savorelle Authentication"
      onClick={onClose}
    >
      <div
        className="savorelle-glass relative w-full max-w-md overflow-hidden rounded-[24px] p-6 sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-16 -top-16 h-44 w-44 rounded-full bg-[#F26B0F]/20 blur-3xl"
        />

        <button
          type="button"
          onClick={onClose}
          aria-label="Close modal"
          className="absolute right-5 top-5 flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-[#A1A1A1] transition-colors hover:border-[#F26B0F]/50 hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Header */}
        <div className="mb-6">
          <span className="font-body text-xs uppercase tracking-[0.22em] text-[#F26B0F]">
            Savorelle Atelier
          </span>
          <h2 className="mt-1.5 font-display text-3xl font-bold text-white">
            {mode === 'login' ? 'Welcome Back' : 'Create Account'}
          </h2>
          <p className="mt-1 font-body text-sm text-[#A1A1A1]">
            {mode === 'login'
              ? 'Sign in to reserve tables, curate favorites & order.'
              : 'Join Savorelle for bespoke dining & priority orders.'}
          </p>
        </div>

        {/* Mode Switcher */}
        <div className="mb-6 grid grid-cols-2 rounded-full border border-white/10 bg-[#0A0A0A]/80 p-1">
          <button
            type="button"
            onClick={() => setMode('login')}
            className={`rounded-full py-2 font-body text-xs font-semibold transition-colors ${
              mode === 'login' ? 'bg-[#F26B0F] text-black' : 'text-[#A1A1A1] hover:text-white'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => setMode('signup')}
            className={`rounded-full py-2 font-body text-xs font-semibold transition-colors ${
              mode === 'signup' ? 'bg-[#F26B0F] text-black' : 'text-[#A1A1A1] hover:text-white'
            }`}
          >
            Sign Up
          </button>
        </div>

        {mode === 'login' ? (
          <form onSubmit={loginForm.handleSubmit(handleLoginSubmit)} className="space-y-4">
            <div>
              <label className="mb-1.5 block font-body text-xs text-[#A1A1A1]">
                Email or Username
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#A1A1A1]" />
                <input
                  type="text"
                  placeholder="you@example.com or foodlover"
                  {...loginForm.register('identifier')}
                  className="w-full rounded-xl border border-white/10 bg-[#0A0A0A]/85 py-3 pl-10 pr-4 font-body text-sm text-white placeholder-[#A1A1A1]/50 outline-none transition-colors focus:border-[#F26B0F]"
                />
              </div>
              {loginForm.formState.errors.identifier && (
                <p className="mt-1 text-xs text-[#FF7F1F]">
                  {loginForm.formState.errors.identifier.message}
                </p>
              )}
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label className="font-body text-xs text-[#A1A1A1]">Password</label>
                <button
                  type="button"
                  onClick={() => setForgotOpen(true)}
                  className="font-body text-xs text-[#F26B0F] hover:text-[#FF7F1F]"
                >
                  Forgot password?
                </button>
              </div>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#A1A1A1]" />
                <input
                  type="password"
                  placeholder="••••••••"
                  {...loginForm.register('password')}
                  className="w-full rounded-xl border border-white/10 bg-[#0A0A0A]/85 py-3 pl-10 pr-4 font-body text-sm text-white placeholder-[#A1A1A1]/50 outline-none transition-colors focus:border-[#F26B0F]"
                />
              </div>
              {loginForm.formState.errors.password && (
                <p className="mt-1 text-xs text-[#FF7F1F]">
                  {loginForm.formState.errors.password.message}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="savorelle-pill-btn w-full justify-between px-5 py-3 text-sm disabled:opacity-60"
            >
              <span>{submitting ? 'Signing In...' : 'Sign In to Savorelle'}</span>
              <span className="arrow-circle">
                {submitting ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <ArrowUpRight className="h-4 w-4" />
                )}
              </span>
            </button>

            <div className="relative my-4 flex items-center">
              <div className="flex-grow border-t border-white/10" />
              <span className="mx-3 font-body text-[11px] uppercase tracking-widest text-[#A1A1A1]">
                or
              </span>
              <div className="flex-grow border-t border-white/10" />
            </div>

            <button
              type="button"
              onClick={handleGoogleContinue}
              className="flex w-full items-center justify-center gap-2.5 rounded-full border border-white/15 bg-white/[0.04] py-2.5 font-body text-xs font-medium text-white transition-colors hover:border-white/30 hover:bg-white/[0.08]"
            >
              <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="#EA4335"
                  d="M12 5c1.6 0 3 .6 4.1 1.6l3.1-3.1C17.3 1.7 14.8 1 12 1 7.4 1 3.5 3.6 1.6 7.4l3.7 2.8C6.2 7.2 8.9 5 12 5z"
                />
                <path
                  fill="#4285F4"
                  d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5c-.3 1.5-1.1 2.8-2.4 3.6l3.7 2.9c2.2-2 3.7-5 3.7-8.7z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.3 14.8c-.2-.8-.4-1.6-.4-2.5s.2-1.7.4-2.5L1.6 7C.6 9 0 11.2 0 13.5s.6 4.5 1.6 6.5l3.7-2.8z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c3.2 0 6-1.1 8-3l-3.7-2.9c-1.1.7-2.5 1.2-4.3 1.2-3.1 0-5.8-2.1-6.7-5l-3.7 2.8C3.5 20.4 7.4 23 12 23z"
                />
              </svg>
              <span>Continue with Google</span>
            </button>
          </form>
        ) : (
          <form onSubmit={signupForm.handleSubmit(handleSignupSubmit)} className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block font-body text-xs text-[#A1A1A1]">Username</label>
                <div className="relative">
                  <User className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#A1A1A1]" />
                  <input
                    type="text"
                    placeholder="johndoe"
                    {...signupForm.register('username')}
                    className="w-full rounded-xl border border-white/10 bg-[#0A0A0A]/85 py-2.5 pl-9 pr-3 font-body text-xs text-white outline-none focus:border-[#F26B0F]"
                  />
                </div>
                {signupForm.formState.errors.username && (
                  <p className="mt-1 text-[11px] text-[#FF7F1F]">
                    {signupForm.formState.errors.username.message}
                  </p>
                )}
              </div>
              <div>
                <label className="mb-1 block font-body text-xs text-[#A1A1A1]">Full Name</label>
                <input
                  type="text"
                  placeholder="John Doe"
                  {...signupForm.register('fullName')}
                  className="w-full rounded-xl border border-white/10 bg-[#0A0A0A]/85 px-3 py-2.5 font-body text-xs text-white outline-none focus:border-[#F26B0F]"
                />
                {signupForm.formState.errors.fullName && (
                  <p className="mt-1 text-[11px] text-[#FF7F1F]">
                    {signupForm.formState.errors.fullName.message}
                  </p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block font-body text-xs text-[#A1A1A1]">Email</label>
                <input
                  type="email"
                  placeholder="you@example.com"
                  {...signupForm.register('email')}
                  className="w-full rounded-xl border border-white/10 bg-[#0A0A0A]/85 px-3 py-2.5 font-body text-xs text-white outline-none focus:border-[#F26B0F]"
                />
                {signupForm.formState.errors.email && (
                  <p className="mt-1 text-[11px] text-[#FF7F1F]">
                    {signupForm.formState.errors.email.message}
                  </p>
                )}
              </div>
              <div>
                <label className="mb-1 block font-body text-xs text-[#A1A1A1]">Phone</label>
                <div className="relative">
                  <Phone className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#A1A1A1]" />
                  <input
                    type="text"
                    placeholder="+91 98765..."
                    {...signupForm.register('phone')}
                    className="w-full rounded-xl border border-white/10 bg-[#0A0A0A]/85 py-2.5 pl-8 pr-3 font-body text-xs text-white outline-none focus:border-[#F26B0F]"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block font-body text-xs text-[#A1A1A1]">Password</label>
                <input
                  type="password"
                  placeholder="Min 6 chars"
                  {...signupForm.register('password')}
                  className="w-full rounded-xl border border-white/10 bg-[#0A0A0A]/85 px-3 py-2.5 font-body text-xs text-white outline-none focus:border-[#F26B0F]"
                />
                {signupForm.formState.errors.password && (
                  <p className="mt-1 text-[11px] text-[#FF7F1F]">
                    {signupForm.formState.errors.password.message}
                  </p>
                )}
              </div>
              <div>
                <label className="mb-1 block font-body text-xs text-[#A1A1A1]">Confirm</label>
                <input
                  type="password"
                  placeholder="Repeat"
                  {...signupForm.register('confirmPassword')}
                  className="w-full rounded-xl border border-white/10 bg-[#0A0A0A]/85 px-3 py-2.5 font-body text-xs text-white outline-none focus:border-[#F26B0F]"
                />
                {signupForm.formState.errors.confirmPassword && (
                  <p className="mt-1 text-[11px] text-[#FF7F1F]">
                    {signupForm.formState.errors.confirmPassword.message}
                  </p>
                )}
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="savorelle-pill-btn mt-2 w-full justify-between px-5 py-3 text-sm disabled:opacity-60"
            >
              <span>{submitting ? 'Creating Account...' : 'Create Savorelle Account'}</span>
              <span className="arrow-circle">
                {submitting ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <ArrowUpRight className="h-4 w-4" />
                )}
              </span>
            </button>
          </form>
        )}
      </div>

      <ForgotPasswordModal isOpen={forgotOpen} onClose={() => setForgotOpen(false)} />
    </div>
  );
};

export default LoginModal;
