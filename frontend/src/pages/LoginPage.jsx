import { useState } from 'react';
import { Mail, Lock, User, ArrowRight, AlertCircle, ShieldCheck } from 'lucide-react';
import Logo from '../components/Logo';
import { useAuth } from '../hooks/useAuth';

export default function LoginPage() {
  const { login, register } = useAuth();
  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const validate = () => {
    if (mode === 'register' && name.trim().length < 2) {
      return 'Please enter your full name (at least 2 characters).';
    }
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
      return 'Please enter a valid email address.';
    }
    if (password.length < 6) {
      return 'Password must be at least 6 characters long.';
    }
    return '';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }

    try {
      setSubmitting(true);
      if (mode === 'login') {
        await login(email.trim(), password);
      } else {
        await register(name.trim(), email.trim(), password);
      }
    } catch (err) {
      if (!err.response) {
        setError(
          'Unable to reach the server. Please verify your connection and backend API configuration.'
        );
      } else {
        setError(
          err.response?.data?.message ||
            (mode === 'login'
              ? 'Unable to log in. Please verify your credentials.'
              : 'Unable to register account. Please try again.')
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setError('');
  };

  return (
    <div className="flex min-h-screen bg-[#F5F6FA]">
      {/* Left decorative healthcare analytics panel */}
      <div className="hidden w-1/2 flex-col justify-between bg-gradient-to-br from-[#261B52] via-[#1E1442] to-[#150E30] p-12 text-white lg:flex">
        <Logo light />

        <div className="max-w-md space-y-6">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-1 text-xs font-semibold text-purple-100">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-300" />
            Three-Chamber Breathing Analytics
          </span>
          <h1 className="text-4xl font-extrabold leading-tight tracking-tight">
            Spirometer Monitoring System
          </h1>
          <p className="text-sm leading-relaxed text-purple-100/80">
            Track three-chamber inspiratory measurements across 600, 900, and 1200 cc/sec thresholds, monitor real-time readings, and review safe educational breathing recommendations.
          </p>

          <div className="grid grid-cols-3 gap-3 pt-2">
            {[
              { label: 'First Chamber', target: '600 cc/sec', dot: 'bg-red-400' },
              { label: 'Second Chamber', target: '900 cc/sec', dot: 'bg-yellow-300' },
              { label: 'Third Chamber', target: '1200 cc/sec', dot: 'bg-emerald-400' },
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-2xl border border-white/10 bg-white/5 p-3.5 backdrop-blur-xs"
              >
                <span className={`mb-2 inline-block h-2.5 w-2.5 rounded-full ${item.dot}`} />
                <p className="text-[11px] font-medium text-purple-200/80">{item.label}</p>
                <p className="mt-0.5 text-sm font-bold text-white">{item.target}</p>
              </div>
            ))}
          </div>
        </div>

        <p className="text-xs text-purple-200/60">
          For device performance tracking and educational guidance only — not a substitute for clinical spirometry.
        </p>
      </div>

      {/* Right login / register card */}
      <div className="flex flex-1 flex-col items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-md rounded-3xl border border-slate-200/80 bg-white p-7 shadow-card sm:p-9">
          <div className="mb-6 flex flex-col items-center text-center">
            <Logo />
            <h2 className="mt-4 text-xl font-extrabold tracking-tight text-slate-900">
              Spirometer Monitoring System
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              {mode === 'login'
                ? 'Sign in to access your real-time spirometer dashboard'
                : 'Create an authenticated account to record and monitor readings'}
            </p>
          </div>

          <div className="mb-6 grid grid-cols-2 rounded-xl bg-[#F3F4F9] p-1">
            <button
              type="button"
              onClick={() => switchMode('login')}
              className={`rounded-lg py-2 text-xs font-bold transition ${
                mode === 'login'
                  ? 'bg-white text-[#5D4CC7] shadow-xs'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              Login
            </button>
            <button
              type="button"
              onClick={() => switchMode('register')}
              className={`rounded-lg py-2 text-xs font-bold transition ${
                mode === 'register'
                  ? 'bg-white text-[#5D4CC7] shadow-xs'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              Create Account
            </button>
          </div>

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            {mode === 'register' && (
              <div>
                <label htmlFor="name" className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Full Name
                </label>
                <div className="relative">
                  <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    id="name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter your full name"
                    className="w-full rounded-xl border border-slate-200 bg-[#F9FAFD] py-2.5 pl-10 pr-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#6D5BD0] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#6D5BD0]/15"
                    required
                  />
                </div>
              </div>
            )}

            <div>
              <label htmlFor="email" className="mb-1.5 block text-xs font-semibold text-slate-700">
                Email Address
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full rounded-xl border border-slate-200 bg-[#F9FAFD] py-2.5 pl-10 pr-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#6D5BD0] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#6D5BD0]/15"
                  required
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="password"
                className="mb-1.5 block text-xs font-semibold text-slate-700"
              >
                Password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="password"
                  type="password"
                  autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
                  className="w-full rounded-xl border border-slate-200 bg-[#F9FAFD] py-2.5 pl-10 pr-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#6D5BD0] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#6D5BD0]/15"
                  required
                />
              </div>
            </div>

            {error && (
              <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#6D5BD0] to-[#5444B5] py-3 text-sm font-bold text-white shadow-md shadow-indigo-500/20 transition hover:from-[#5D4CC7] hover:to-[#4738A3] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting
                ? mode === 'login'
                  ? 'Signing in...'
                  : 'Creating account...'
                : mode === 'login'
                  ? 'Login'
                  : 'Register & Continue'}
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
