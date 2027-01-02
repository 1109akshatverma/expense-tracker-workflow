import { useState } from 'react';
import { Landmark, Lock, ShieldCheck, Sparkles, TrendingUp, Wallet } from 'lucide-react';

export default function AuthScreen({ authMode, setAuthMode, authHint, onSubmit, submitting, error }) {
  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  const isReg = authMode === 'register';

  function handleFormSubmit(e) {
    e.preventDefault();
    onSubmit({ name, username, password });
  }

  return (
    <section className="relative z-10 min-h-screen flex items-center justify-center p-4 sm:p-6 lg:p-10">
      <div className="relative w-full max-w-5xl frost-card rounded-3xl overflow-hidden fade-in grid grid-cols-1 lg:grid-cols-12">
        <div className="shimmer-line lg:col-span-12 w-full" />

        {/* Left Welcome Showcase (Desktop) */}
        <div className="hidden lg:flex lg:col-span-6 relative overflow-hidden p-10 flex-col justify-between bg-gradient-to-br from-sky-900 via-blue-900 to-slate-950 text-white">
          <div className="absolute -right-24 -top-24 w-72 h-72 rounded-full bg-sky-400/20 blur-3xl pointer-events-none" />
          <div className="absolute -left-20 -bottom-20 w-64 h-64 rounded-full bg-amber-300/15 blur-3xl pointer-events-none" />
          <svg
            className="snowflake-wm absolute -right-12 bottom-6 w-52 h-52 text-sky-200"
            viewBox="0 0 100 100"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <line x1="50" y1="6" x2="50" y2="94" />
            <line x1="12" y1="28" x2="88" y2="72" />
            <line x1="12" y1="72" x2="88" y2="28" />
            <polyline points="42,16 50,24 58,16" />
            <polyline points="42,84 50,76 58,84" />
            <polyline points="20,24 27,36 16,38" />
            <polyline points="80,76 73,64 84,62" />
            <polyline points="20,76 27,64 16,62" />
            <polyline points="80,24 73,36 84,38" />
            <circle cx="50" cy="50" r="8" />
          </svg>

          <div className="relative space-y-6">
            <div className="flex items-center gap-3">
              <div className="relative w-11 h-11 rounded-2xl bg-white/15 border border-white/25 backdrop-blur flex items-center justify-center">
                <Wallet className="w-5 h-5 text-sky-100" />
                <span className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-amber-300 ring-2 ring-sky-900" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-extrabold text-lg tracking-tight">WealthFlow</span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-300/20 border border-amber-300/40 text-amber-200">
                    2027
                  </span>
                </div>
                <p className="text-[11px] text-sky-200/80">Personal Finance Dashboard</p>
              </div>
            </div>

            <div className="space-y-3 pt-4">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold px-3 py-1 rounded-full bg-amber-300/15 border border-amber-300/35 text-amber-200">
                <Sparkles className="w-3 h-3" />
                Happy New Year 2027
              </span>
              <h2 className="text-3xl font-extrabold tracking-tight leading-tight">
                Your money, clearly organized for the year ahead.
              </h2>
              <p className="text-sm text-sky-100/75 leading-relaxed max-w-md">
                Track your Zerodha Coin mutual funds with exact purchase NAVs, watch FDs &amp; RDs accrue automatically, and keep monthly expenses effortlessly on budget.
              </p>
            </div>
          </div>

          <div className="relative grid grid-cols-1 gap-3 pt-8">
            <div className="flex items-center gap-3 rounded-2xl bg-white/10 border border-white/15 px-4 py-3 backdrop-blur-sm">
              <div className="w-8 h-8 rounded-xl bg-sky-400/20 flex items-center justify-center shrink-0">
                <TrendingUp className="w-4 h-4 text-sky-200" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-white">Exact SIP / Purchase NAV Ledger</p>
                <p className="text-[11px] text-sky-200/75">Matches Zerodha Coin units &amp; optional AMFI refresh</p>
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-2xl bg-white/10 border border-white/15 px-4 py-3 backdrop-blur-sm">
              <div className="w-8 h-8 rounded-xl bg-amber-300/20 flex items-center justify-center shrink-0">
                <Landmark className="w-4 h-4 text-amber-200" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-white">Auto-Accruing Deposits</p>
                <p className="text-[11px] text-sky-200/75">Daily compound estimates for FD &amp; RD holdings</p>
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-2xl bg-white/10 border border-white/15 px-4 py-3 backdrop-blur-sm">
              <div className="w-8 h-8 rounded-xl bg-emerald-400/20 flex items-center justify-center shrink-0">
                <ShieldCheck className="w-4 h-4 text-emerald-200" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-white">Private &amp; Secure Vault</p>
                <p className="text-[11px] text-sky-200/75">Synced privately to your own Upstash Redis account</p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Auth Form Panel */}
        <div className="lg:col-span-6 p-6 sm:p-10 flex flex-col justify-center space-y-6">
          <div className="text-center lg:text-left space-y-2.5">
            <div className="flex justify-center lg:hidden">
              <span className="ny-badge inline-flex items-center gap-1.5 text-[11px] font-semibold px-3 py-1 rounded-full tracking-wide">
                <Sparkles className="w-3 h-3" />
                Happy New Year 2027
              </span>
            </div>
            <div className="relative w-12 h-12 rounded-2xl brand-mark text-white flex items-center justify-center mx-auto lg:hidden">
              <Lock className="w-5 h-5" />
              <span className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-amber-300 ring-2 ring-white dark:ring-slate-900" />
            </div>
            <div>
              <h1 className="text-2xl font-extrabold tracking-tight bg-gradient-to-r from-sky-900 via-blue-700 to-sky-600 dark:from-sky-100 dark:via-white dark:to-amber-200 bg-clip-text text-transparent">
                Welcome to WealthFlow
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-300/80 mt-1">
                Sign in to open your private finance dashboard.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-1.5 p-1 bg-sky-100/70 dark:bg-slate-800/75 rounded-xl border border-sky-200/60 dark:border-slate-700/60">
            <button
              type="button"
              onClick={() => setAuthMode('login')}
              className={`py-2.5 rounded-lg text-xs font-semibold transition-all ${
                !isReg
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => setAuthMode('register')}
              className={`py-2.5 rounded-lg text-xs font-semibold transition-all ${
                isReg
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              Create Account
            </button>
          </div>

          <form onSubmit={handleFormSubmit} className="space-y-4">
            {isReg && (
              <div>
                <label htmlFor="authName" className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                  Full Name
                </label>
                <input
                  id="authName"
                  type="text"
                  required
                  value={name}
                  onChange={e => setName(e.target.value)}
                  autoComplete="name"
                  placeholder="Your name"
                  className="w-full rounded-xl winter-input px-3.5 py-2.5 text-sm"
                />
              </div>
            )}

            <div>
              <label htmlFor="authUsername" className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                Username
              </label>
              <input
                id="authUsername"
                type="text"
                required
                value={username}
                onChange={e => setUsername(e.target.value)}
                autoComplete="username"
                placeholder="e.g., paras"
                className="w-full rounded-xl winter-input px-3.5 py-2.5 text-sm"
              />
            </div>

            <div>
              <label htmlFor="authPassword" className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                Password
              </label>
              <input
                id="authPassword"
                type="password"
                required
                minLength={6}
                value={password}
                onChange={e => setPassword(e.target.value)}
                autoComplete={isReg ? 'new-password' : 'current-password'}
                placeholder="Minimum 6 characters"
                className="w-full rounded-xl winter-input px-3.5 py-2.5 text-sm"
              />
            </div>

            {error && (
              <p className="text-xs font-medium text-rose-600 dark:text-rose-400 bg-rose-50/90 dark:bg-rose-950/60 border border-rose-200/70 dark:border-rose-900/60 px-3 py-2 rounded-xl">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 rounded-xl btn-winter-primary text-white text-sm font-semibold disabled:opacity-60"
            >
              {submitting ? 'Please wait...' : isReg ? 'Create Private Account' : 'Sign In'}
            </button>
          </form>

          <div className="pt-4 border-t border-sky-200/60 dark:border-slate-800/80 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
            <span>{authHint}</span>
            <span className="inline-flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" /> Private
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
