import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertCircle, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function Login() {
  const { login, register } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  function switchMode(nextMode) {
    setMode(nextMode);
    setFormError('');
    setConfirmPassword('');
    setShowPassword(false);
    setShowConfirm(false);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (submitting) return;

    setFormError('');

    if (mode === 'register') {
      if (!name.trim()) {
        const msg = 'Please enter your full name.';
        setFormError(msg);
        toast.error(msg);
        return;
      }
      if (!email.trim() || !email.includes('@')) {
        const msg = 'Please enter a valid email address.';
        setFormError(msg);
        toast.error(msg);
        return;
      }
      if (password.length < 6) {
        const msg = 'Password must be at least 6 characters.';
        setFormError(msg);
        toast.error(msg);
        return;
      }
      if (password !== confirmPassword) {
        const msg = 'Passwords do not match.';
        setFormError(msg);
        toast.error(msg);
        return;
      }
    } else {
      if (!email.trim() || !email.includes('@')) {
        const msg = 'Please enter a valid email address.';
        setFormError(msg);
        toast.error(msg);
        return;
      }
      if (!password) {
        const msg = 'Please enter your password.';
        setFormError(msg);
        toast.error(msg);
        return;
      }
    }

    setSubmitting(true);
    try {
      if (mode === 'register') {
        await register({ name, email, password });
        toast.success('Registration successful! Please login with your password.');
        setMode('login');
        setPassword('');
        setConfirmPassword('');
        setFormError('');
      } else {
        await login(email, password);
        toast.success('Logged in successfully.');
        navigate('/', { replace: true });
      }
    } catch (err) {
      const msg = err?.message || 'Authentication failed.';
      setFormError(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="relative flex min-h-dvh flex-col items-center justify-end overflow-hidden px-4 pb-3 pt-44 md:flex-row md:items-center md:justify-start md:py-12 md:pl-16 lg:pl-28 xl:pl-36">
      {/* Mobile Portrait Background */}
      <img
        src="/icons/login-bg-mobile.jpg"
        alt=""
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 h-full w-full object-cover object-[center_24%] select-none md:hidden"
      />
      {/* Desktop Landscape Background */}
      <img
        src="/icons/login-bg.jpg"
        alt=""
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 hidden h-full w-full object-cover object-[74%_center] select-none md:block"
      />

      {/* Transparent Glass Card + Transparent Glass Inputs */}
      <div className="relative z-10 w-full max-w-[350px] rounded-3xl border border-white/50 bg-white/15 px-4 py-3.5 shadow-[0_8px_30px_rgba(0,0,0,0.2)] backdrop-blur-[2px] md:max-w-[410px] md:rounded-[32px] md:border-white/60 md:bg-white/20 md:px-8 md:py-7 md:shadow-[0_24px_60px_rgba(0,0,0,0.22)] md:backdrop-blur-sm">
        <div className="mb-3 flex flex-col items-center justify-center gap-1 md:mb-4">
          <div className="flex items-center justify-center gap-2.5 md:gap-3">
            <img
              src="/icons/farmmate-logo.jpg?v=2"
              alt="Murugan FarmMate"
              className="h-9 w-9 shrink-0 rounded-xl bg-white object-contain p-0.5 shadow-xs ring-1 ring-white/80 md:h-12 md:w-12 md:rounded-2xl md:p-1 md:shadow-sm"
            />
            <h1
              className="rounded-full bg-white/65 px-3 py-0.5 text-sm font-bold tracking-tight whitespace-nowrap backdrop-blur-xs sm:text-base md:px-4 md:py-1 md:text-lg"
              style={{ color: 'var(--primary)' }}
            >
              {mode === 'register' ? 'Create Account' : 'Murugan FarmMate Login'}
            </h1>
          </div>
          <div className="hidden md:flex items-center gap-1.5 text-[11px] font-semibold text-gray-800">
            <span className="inline-block h-2 w-2 rounded-full bg-emerald-600 animate-pulse"></span>
            <span>Murugan Dairy & Goat Farm Cloud</span>
          </div>
        </div>

        <form noValidate onSubmit={handleSubmit} className="space-y-2 md:space-y-3">
          {mode === 'register' && (
            <input
              type="text"
              autoComplete="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Full Name"
              className="glass-input w-full rounded-xl border border-white/65 bg-white/30 px-3.5 py-2 text-sm font-medium text-gray-950 placeholder:text-gray-800 shadow-2xs backdrop-blur-[2px] outline-none focus:border-white focus:bg-white/45 md:rounded-2xl md:py-2.5 md:px-4"
            />
          )}

          <input
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email Address"
            className="glass-input w-full rounded-xl border border-white/65 bg-white/30 px-3.5 py-2 text-sm font-medium text-gray-950 placeholder:text-gray-800 shadow-2xs backdrop-blur-[2px] outline-none focus:border-white focus:bg-white/45 md:rounded-2xl md:py-2.5 md:px-4"
          />

          <div className="relative">
            <input
              type={showPassword ? 'text' : 'password'}
              autoComplete={mode === 'register' ? 'new-password' : 'current-password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={mode === 'register' ? 'Create Password' : 'Password'}
              className="glass-input w-full rounded-xl border border-white/65 bg-white/30 py-2 pr-11 pl-3.5 text-sm font-medium text-gray-950 placeholder:text-gray-800 shadow-2xs backdrop-blur-[2px] outline-none focus:border-white focus:bg-white/45 md:rounded-2xl md:py-2.5 md:pr-12 md:pl-4"
            />
            <button
              type="button"
              onClick={() => setShowPassword((s) => !s)}
              className="absolute top-1/2 right-3 -translate-y-1/2 p-1 text-gray-800 active:text-black md:right-3.5"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? <EyeOff className="h-4.5 w-4.5" /> : <Eye className="h-4.5 w-4.5" />}
            </button>
          </div>

          {mode === 'register' && (
            <div className="relative">
              <input
                type={showConfirm ? 'text' : 'password'}
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Confirm Password"
                className="glass-input w-full rounded-xl border border-white/65 bg-white/30 py-2 pr-11 pl-3.5 text-sm font-medium text-gray-950 placeholder:text-gray-800 shadow-2xs backdrop-blur-[2px] outline-none focus:border-white focus:bg-white/45 md:rounded-2xl md:py-2.5 md:pr-12 md:pl-4"
              />
              <button
                type="button"
                onClick={() => setShowConfirm((s) => !s)}
                className="absolute top-1/2 right-3 -translate-y-1/2 p-1 text-gray-800 active:text-black md:right-3.5"
                aria-label={showConfirm ? 'Hide confirm password' : 'Show confirm password'}
              >
                {showConfirm ? <EyeOff className="h-4.5 w-4.5" /> : <Eye className="h-4.5 w-4.5" />}
              </button>
            </div>
          )}

          {formError && (
            <div className="flex items-start gap-2 rounded-xl border border-rose-300 bg-rose-50/95 px-3 py-2 text-xs font-semibold text-rose-800 shadow-sm backdrop-blur-xs md:rounded-2xl md:px-4 md:py-2.5">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
              <div className="flex-1">
                <span>{formError}</span>
                {formError.toLowerCase().includes('already registered') && (
                  <button
                    type="button"
                    onClick={() => {
                      setMode('login');
                      setFormError('');
                    }}
                    className="mt-1 block font-bold text-emerald-800 underline transition-transform hover:text-emerald-950 active:scale-95"
                  >
                    Click here to Login with this email →
                  </button>
                )}
                {(formError.toLowerCase().includes('not registered') ||
                  formError.toLowerCase().includes('register first')) && (
                  <button
                    type="button"
                    onClick={() => {
                      setMode('register');
                      setFormError('');
                    }}
                    className="mt-1 block font-bold text-emerald-800 underline transition-transform hover:text-emerald-950 active:scale-95"
                  >
                    Click here to Register this account →
                  </button>
                )}
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-xl py-2.5 text-sm font-bold text-white shadow-md transition-all active:opacity-90 disabled:opacity-60 md:rounded-2xl md:py-3 md:text-base hover:brightness-105 hover:shadow-lg active:scale-[0.99]"
            style={{ backgroundColor: 'var(--primary)' }}
          >
            {submitting
              ? mode === 'register'
                ? 'Creating Account...'
                : 'Logging in...'
              : mode === 'register'
                ? 'Register'
                : 'Login'}
          </button>
        </form>

        <div className="mt-2.5 text-center md:mt-3.5">
          <p className="inline-block rounded-full bg-white/65 px-3 py-1 text-xs font-medium text-gray-900 backdrop-blur-xs md:px-4 md:py-1.5 md:text-xs">
            {mode === 'register' ? (
              <>
                Already have an account?{' '}
                <button
                  type="button"
                  onClick={() => switchMode('login')}
                  className="font-bold underline"
                  style={{ color: 'var(--primary)' }}
                >
                  Login
                </button>
              </>
            ) : (
              <>
                Don&apos;t have an account?{' '}
                <button
                  type="button"
                  onClick={() => switchMode('register')}
                  className="font-bold underline"
                  style={{ color: 'var(--primary)' }}
                >
                  Register
                </button>
              </>
            )}
          </p>
        </div>
      </div>
    </div>
  );
}
