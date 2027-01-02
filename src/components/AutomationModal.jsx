import { useEffect, useState } from 'react';
import {
  Check,
  Copy,
  ExternalLink,
  KeyRound,
  Mic,
  Smartphone,
  Sparkles,
  X
} from 'lucide-react';
import { getApiBase } from '../lib/finance.js';

const ICLOUD_SHORTCUT_URL = 'https://www.icloud.com/shortcuts/cf32f2b32c3b4561b5b35672abf58f79';
const PROD_INGEST_URL = 'https://expense-tracker-workflow.vercel.app/api/ingest/expense';
const EXAMPLE_PHRASES = [
  'Spent 450 on Swiggy',
  'Petrol 1.2k yesterday',
  'Auto 80',
  'Electricity bill 1250'
];

export default function AutomationModal({ open, useCloudApi, onClose, toast }) {
  const [tokenMeta, setTokenMeta] = useState(null);
  const [freshToken, setFreshToken] = useState('');
  const [tokenLoading, setTokenLoading] = useState(false);
  const [copiedKey, setCopiedKey] = useState('');

  const ingestUrl =
    getApiBase() && !getApiBase().includes('localhost') && !getApiBase().includes('127.0.0.1')
      ? `${getApiBase()}/api/ingest/expense`
      : PROD_INGEST_URL;

  useEffect(() => {
    if (!open || !useCloudApi) return;
    let cancelled = false;
    setFreshToken('');
    setTokenLoading(true);
    fetch(getApiBase() + '/api/token', { cache: 'no-store' })
      .then(r => (r.ok ? r.json() : null))
      .then(json => {
        if (!cancelled && json) setTokenMeta(json);
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setTokenLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [open, useCloudApi]);

  if (!open) return null;

  async function copyText(text, keyName) {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(keyName);
      setTimeout(() => setCopiedKey(''), 1800);
      toast?.('Copied to clipboard');
    } catch {
      toast?.('Could not copy — select and copy manually', 'err');
    }
  }

  async function handleGenerateToken() {
    setTokenLoading(true);
    try {
      const res = await fetch(getApiBase() + '/api/token', { method: 'POST' });
      const json = await res.json();
      if (!res.ok || !json.token) {
        toast?.(json.error || 'Could not generate token', 'err');
        return;
      }
      setFreshToken(json.token);
      setTokenMeta({
        hasToken: true,
        hint: json.hint,
        createdAt: json.createdAt,
        lastUsedAt: null
      });
      toast?.('Shortcut token generated — copy it now');
    } catch {
      toast?.('Network error generating token', 'err');
    } finally {
      setTokenLoading(false);
    }
  }

  async function handleRevokeToken() {
    setTokenLoading(true);
    try {
      const res = await fetch(getApiBase() + '/api/token', { method: 'DELETE' });
      if (res.ok) {
        setFreshToken('');
        setTokenMeta({ hasToken: false });
        toast?.('Shortcut token revoked', 'info');
      }
    } catch {
      toast?.('Could not revoke token', 'err');
    } finally {
      setTokenLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-md p-4">
      <div className="frost-modal rounded-3xl max-w-xl w-full p-5 sm:p-6 space-y-5 max-h-[92vh] overflow-y-auto relative">
        <div className="shimmer-line -mx-5 sm:-mx-6 -mt-5 sm:-mt-6 mb-1" />

        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="relative w-11 h-11 rounded-2xl brand-mark text-white flex items-center justify-center shrink-0">
              <Mic className="w-5 h-5" />
              <span className="absolute -top-0.5 -right-0.5 w-3 h-3 rounded-full bg-amber-300 ring-2 ring-white dark:ring-slate-900" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="font-extrabold text-base text-slate-900 dark:text-white">
                  Expense Automation
                </h3>
                <span className="ny-badge text-[10px] font-bold px-2 py-0.5 rounded-full inline-flex items-center gap-1">
                  <Sparkles className="w-2.5 h-2.5" />
                  Siri &amp; Action Button
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Log expenses in 2 seconds without opening WealthFlow. Everything lands in Pending Review first.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close automation guide"
            className="p-1.5 rounded-lg text-slate-400 hover:bg-sky-100/80 dark:hover:bg-slate-800 shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* 4-Step Visual Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px]">
          {[
            { num: '1', label: 'Generate Token' },
            { num: '2', label: 'Add Shortcut' },
            { num: '3', label: 'Paste URL & Token' },
            { num: '4', label: 'Speak or Press' }
          ].map(step => (
            <div
              key={step.num}
              className="rounded-xl bg-sky-50/80 dark:bg-slate-800/70 border border-sky-200/70 dark:border-slate-700/60 px-2.5 py-2 flex items-center gap-2"
            >
              <span className="w-5 h-5 rounded-full brand-mark text-white text-[10px] font-bold flex items-center justify-center shrink-0">
                {step.num}
              </span>
              <span className="font-semibold text-slate-700 dark:text-slate-200 leading-tight">
                {step.label}
              </span>
            </div>
          ))}
        </div>

        {!useCloudApi ? (
          <div className="rounded-2xl bg-amber-50/90 dark:bg-amber-950/50 border border-amber-200/80 dark:border-amber-800/60 p-4 text-xs text-amber-800 dark:text-amber-200">
            Deploy to Vercel (with Upstash Redis connected) to generate your private Siri Shortcut token.
          </div>
        ) : (
          <div className="space-y-4">
            {/* Step 1: Personal Token */}
            <div className="rounded-2xl bg-white/75 dark:bg-slate-900/60 border border-sky-200/80 dark:border-slate-700/70 p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                  <KeyRound className="w-3.5 h-3.5 text-sky-600 dark:text-sky-300" />
                  Step 1: Your Private Shortcut Token
                </p>
                {tokenMeta?.lastUsedAt && (
                  <span className="text-[10px] font-medium text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 px-2 py-0.5 rounded-full">
                    Last used {new Date(tokenMeta.lastUsedAt).toLocaleDateString('en-IN')}
                  </span>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] bg-sky-50/70 dark:bg-slate-800/60 border border-sky-200/60 dark:border-slate-700/60 rounded-xl px-3 py-2">
                <span className="font-semibold text-slate-700 dark:text-slate-200 truncate">
                  {tokenLoading
                    ? 'Checking token...'
                    : tokenMeta?.hasToken
                      ? `Active token: ${tokenMeta.hint}`
                      : 'No token generated yet'}
                </span>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    disabled={tokenLoading}
                    onClick={handleGenerateToken}
                    className="px-3 py-1.5 rounded-lg btn-winter-primary text-white text-[11px] font-semibold disabled:opacity-60"
                  >
                    {tokenMeta?.hasToken ? 'Regenerate' : 'Generate Token'}
                  </button>
                  {tokenMeta?.hasToken && (
                    <button
                      type="button"
                      disabled={tokenLoading}
                      onClick={handleRevokeToken}
                      className="px-2.5 py-1.5 rounded-lg bg-rose-50 dark:bg-rose-950/50 hover:bg-rose-100 text-rose-600 dark:text-rose-400 text-[11px] font-semibold disabled:opacity-60"
                    >
                      Revoke
                    </button>
                  )}
                </div>
              </div>

              {freshToken && (
                <div className="rounded-xl bg-emerald-50/90 dark:bg-emerald-950/50 border border-emerald-200/80 dark:border-emerald-800/60 p-3 space-y-1.5">
                  <p className="text-[11px] font-bold text-emerald-800 dark:text-emerald-200">
                    Copy this token now (shown only once — replaces YOUR_TOKEN):
                  </p>
                  <div className="flex items-center gap-2">
                    <code className="flex-1 text-[11px] font-mono bg-white/90 dark:bg-slate-950/80 px-2.5 py-1.5 rounded-lg border border-emerald-200/60 dark:border-emerald-800/50 truncate select-all">
                      {freshToken}
                    </code>
                    <button
                      type="button"
                      onClick={() => copyText(freshToken, 'token')}
                      className="px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-semibold inline-flex items-center gap-1 shrink-0"
                    >
                      {copiedKey === 'token' ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                      {copiedKey === 'token' ? 'Copied' : 'Copy'}
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Step 2 & 3: Install Shortcut + Copy Shared URL */}
            <div className="rounded-2xl bg-white/75 dark:bg-slate-900/60 border border-sky-200/80 dark:border-slate-700/70 p-4 space-y-3">
              <p className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                <Smartphone className="w-3.5 h-3.5 text-sky-600 dark:text-sky-300" />
                Step 2 &amp; 3: Install Shortcut &amp; Update 2 Values
              </p>

              <a
                href={ICLOUD_SHORTCUT_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-2.5 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-sky-50 dark:hover:bg-white text-white dark:text-slate-900 text-xs font-bold shadow-sm transition-colors flex items-center justify-center gap-2"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>Add &ldquo;Log Expense&rdquo; Shortcut on iPhone</span>
              </a>

              <div className="space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                    Endpoint URL (Same for Everyone)
                  </span>
                  <span className="text-[10px] text-slate-400">Replaces YOUR_DOMAIN</span>
                </div>
                <div className="flex items-center gap-2">
                  <code className="flex-1 text-[11px] font-mono bg-sky-50/80 dark:bg-slate-950/70 px-2.5 py-1.5 rounded-lg border border-sky-200/70 dark:border-slate-700/70 truncate select-all">
                    {ingestUrl}
                  </code>
                  <button
                    type="button"
                    onClick={() => copyText(ingestUrl, 'url')}
                    className="px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-800 border border-sky-200/80 dark:border-slate-700 text-[11px] font-semibold inline-flex items-center gap-1 shrink-0"
                  >
                    {copiedKey === 'url' ? <Check className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3" />}
                    Copy
                  </button>
                </div>
              </div>

              <ol className="list-decimal list-inside space-y-1 text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed pt-1">
                <li>
                  Open the Shortcut in the iPhone <strong>Shortcuts</strong> app.
                </li>
                <li>
                  In <strong>Get contents of URL</strong>, replace <code>YOUR_DOMAIN</code> with the <strong>Endpoint URL</strong> above.
                </li>
                <li>
                  Under <strong>Headers → Authorization</strong>, replace <code>YOUR_TOKEN</code> with your token (keep <code>Bearer </code> before it).
                </li>
                <li>
                  Tap <strong>▶</strong> once to test → tap <strong>Always Allow</strong> when iPhone asks permission.
                </li>
              </ol>
            </div>

            {/* Step 4: How to Use Daily */}
            <div className="rounded-2xl bg-sky-50/75 dark:bg-sky-950/35 border border-sky-200/70 dark:border-sky-800/60 p-4 space-y-2.5 text-[11px] text-slate-600 dark:text-slate-300">
              <p className="text-xs font-bold text-slate-900 dark:text-white">
                Step 4: Use It Every Day
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div className="rounded-xl bg-white/75 dark:bg-slate-900/55 border border-sky-200/60 dark:border-slate-700/60 p-2.5">
                  <p className="font-bold text-slate-800 dark:text-slate-100">With Siri</p>
                  <p className="mt-0.5 text-[10.5px]">
                    Rename Shortcut to <em>Log Expense</em>, then say <em>&ldquo;Hey Siri, Log Expense&rdquo;</em> → answer <em>&ldquo;What did you spend?&rdquo;</em>
                  </p>
                </div>
                <div className="rounded-xl bg-white/75 dark:bg-slate-900/55 border border-sky-200/60 dark:border-slate-700/60 p-2.5">
                  <p className="font-bold text-slate-800 dark:text-slate-100">With Action Button</p>
                  <p className="mt-0.5 text-[10.5px]">
                    iPhone <strong>Settings → Action Button → Shortcut</strong> → pick <em>Log Expense</em> to type or dictate from anywhere.
                  </p>
                </div>
              </div>
              <div className="pt-1">
                <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400 mb-1.5">
                  Examples you can say or type
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {EXAMPLE_PHRASES.map(phrase => (
                    <span
                      key={phrase}
                      className="text-[10.5px] font-medium px-2.5 py-1 rounded-full bg-white/85 dark:bg-slate-900/70 border border-sky-200/70 dark:border-slate-700/70 text-slate-700 dark:text-slate-200"
                    >
                      &ldquo;{phrase}&rdquo;
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="flex justify-end pt-1">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 rounded-xl btn-winter-primary text-white text-xs font-semibold"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
