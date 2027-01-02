import {
  Eye,
  EyeOff,
  FileSpreadsheet,
  Landmark,
  LogOut,
  Menu,
  Mic,
  MinusCircle,
  Moon,
  PieChart,
  PiggyBank,
  PlusCircle,
  Receipt,
  RefreshCw,
  Settings,
  Snowflake,
  Sparkles,
  Sun,
  Wallet,
  X
} from 'lucide-react';
import { fmtINR } from '../lib/finance.js';

export const PAGE_META = {
  portfolio: {
    title: 'Portfolio Overview',
    subtitle: 'Happy New Year 2027 • Track your Coin mutual funds, FDs & RDs in one calm view.'
  },
  expenses: {
    title: 'Expenses & Budget',
    subtitle: 'Log daily spending quickly and see where your money goes by category.'
  },
  savings: {
    title: 'Savings & Summary',
    subtitle: 'Compare income vs expenses and review where your wealth is parked.'
  }
};

export function DesktopSidebar({
  user,
  activeTab,
  onSelectTab,
  holdingsCount,
  monthExpenseTotal,
  pendingCount,
  savingsRatePct,
  syncText,
  navStatus,
  snowEnabled,
  privacyMode,
  darkMode,
  onToggleSnow,
  onTogglePrivacy,
  onToggleTheme,
  onOpenSettings,
  onOpenAutomation,
  onLogout,
  onQuickAddMf,
  onQuickAddFd,
  onQuickAddExpense,
  onRefreshNav
}) {
  const initials = (user?.name || user?.username || 'W').trim().slice(0, 1).toUpperCase();

  const navItemClass = (tab) =>
    activeTab === tab
      ? 'w-full flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl text-sm font-semibold btn-winter-primary text-white shadow-sm transition-all'
      : 'w-full flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl text-sm font-semibold text-slate-600 dark:text-slate-300 hover:bg-sky-100/80 dark:hover:bg-slate-800/80 transition-all';

  return (
    <aside className="no-print hidden lg:flex lg:flex-col lg:w-64 xl:w-72 shrink-0 sticky top-0 h-screen frost-header border-b-0 border-r border-sky-200/70 dark:border-slate-800/80 p-5 justify-between overflow-y-auto">
      <div className="space-y-7">
        {/* Brand */}
        <div className="flex items-center gap-3 px-1">
          <div className="relative w-10 h-10 rounded-xl brand-mark flex items-center justify-center text-white shrink-0">
            <Wallet className="w-5 h-5" />
            <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-amber-300 ring-2 ring-white dark:ring-slate-900" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 leading-none">
              <span className="font-extrabold text-base tracking-tight">WealthFlow</span>
              <span className="ny-badge text-[10px] font-bold px-1.5 py-0.5 rounded-full leading-none">2027</span>
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">Winter Edition</p>
          </div>
        </div>

        {/* Primary Navigation */}
        <nav className="space-y-1.5" aria-label="Sidebar navigation">
          <p className="px-3 text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-2">Workspace</p>
          <button type="button" onClick={() => onSelectTab('portfolio')} className={navItemClass('portfolio')}>
            <span className="flex items-center gap-2.5">
              <PieChart className="w-4 h-4" />
              <span>Portfolio</span>
            </span>
            <span className="tabular text-[11px] font-bold px-2 py-0.5 rounded-full bg-sky-100/80 dark:bg-slate-800 text-sky-700 dark:text-sky-200">
              {holdingsCount}
            </span>
          </button>
          <button type="button" onClick={() => onSelectTab('expenses')} className={navItemClass('expenses')}>
            <span className="flex items-center gap-2.5">
              <Receipt className="w-4 h-4" />
              <span>Expenses</span>
              {pendingCount > 0 && (
                <span className="ny-badge tabular text-[10px] font-bold px-1.5 py-0.5 rounded-full leading-none">
                  {pendingCount}
                </span>
              )}
            </span>
            <span className="tabular mask-money text-[11px] font-bold px-2 py-0.5 rounded-full bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-300">
              {fmtINR(monthExpenseTotal)}
            </span>
          </button>
          <button type="button" onClick={() => onSelectTab('savings')} className={navItemClass('savings')}>
            <span className="flex items-center gap-2.5">
              <PiggyBank className="w-4 h-4" />
              <span>Savings</span>
            </span>
            <span className="tabular text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300">
              {Math.round(savingsRatePct)}%
            </span>
          </button>
        </nav>

        {/* Quick Actions */}
        <div className="space-y-1.5">
          <p className="px-3 text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-2">Quick Actions</p>
          <button
            type="button"
            onClick={onQuickAddMf}
            className="w-full flex items-center gap-2.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-sky-100/80 dark:hover:bg-slate-800/80 transition-colors"
          >
            <PlusCircle className="w-4 h-4 text-sky-600 dark:text-sky-400" />
            <span>Add Mutual Fund</span>
          </button>
          <button
            type="button"
            onClick={onQuickAddFd}
            className="w-full flex items-center gap-2.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-sky-100/80 dark:hover:bg-slate-800/80 transition-colors"
          >
            <Landmark className="w-4 h-4 text-amber-500" />
            <span>Add FD / RD</span>
          </button>
          <button
            type="button"
            onClick={onQuickAddExpense}
            className="w-full flex items-center gap-2.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-sky-100/80 dark:hover:bg-slate-800/80 transition-colors"
          >
            <MinusCircle className="w-4 h-4 text-rose-500" />
            <span>Log an Expense</span>
          </button>
          <button
            type="button"
            onClick={onOpenAutomation}
            className="w-full flex items-center justify-between gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold text-sky-800 dark:text-sky-200 bg-sky-100/65 dark:bg-sky-950/50 border border-sky-200/70 dark:border-sky-800/60 hover:bg-sky-200/70 dark:hover:bg-sky-900/60 transition-colors mt-1"
          >
            <span className="flex items-center gap-2.5">
              <Mic className="w-4 h-4 text-sky-600 dark:text-sky-300" />
              <span>Automate Expenses</span>
            </span>
            <span className="ny-badge text-[9px] font-bold px-1.5 py-0.5 rounded-full leading-none">
              AUTO
            </span>
          </button>
        </div>
      </div>

      {/* Bottom Info & User Card */}
      <div className="space-y-3 pt-4">
        <div className="rounded-2xl bg-white/65 dark:bg-slate-900/60 border border-sky-200/70 dark:border-slate-700/60 p-3.5 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              AMFI Feed
            </span>
            <span className="ny-badge text-[9px] font-bold px-1.5 py-0.5 rounded-full">LIVE</span>
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug">{navStatus}</p>
          <button
            type="button"
            onClick={onRefreshNav}
            className="w-full py-1.5 px-3 rounded-xl text-[11px] font-semibold text-sky-700 dark:text-sky-200 bg-sky-100/80 dark:bg-sky-950/70 border border-sky-200/70 dark:border-sky-800/70 hover:bg-sky-200/70 dark:hover:bg-sky-900/70 flex items-center justify-center gap-1.5 transition-colors"
          >
            <RefreshCw className="w-3 h-3" />
            <span>Refresh NAV</span>
          </button>
        </div>

        <div className="rounded-2xl bg-white/65 dark:bg-slate-900/60 border border-sky-200/70 dark:border-slate-700/60 p-3 space-y-2.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-full brand-mark text-white text-xs font-bold flex items-center justify-center shrink-0">
              {initials}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold text-slate-900 dark:text-white truncate">{user?.name || 'Private Vault'}</p>
              <p className="text-[10px] text-slate-500 dark:text-slate-400 truncate">{syncText}</p>
            </div>
          </div>
          <div className="grid grid-cols-5 gap-1 pt-2 border-t border-sky-100/90 dark:border-slate-800/80">
            <button
              type="button"
              onClick={onTogglePrivacy}
              title={privacyMode ? 'Show amounts' : 'Hide amounts (Privacy Mode)'}
              className={`flex items-center justify-center p-2 rounded-lg transition-colors ${
                privacyMode
                  ? 'text-amber-600 dark:text-amber-300 bg-amber-100/80 dark:bg-amber-900/40'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-sky-100/80 dark:hover:bg-slate-800'
              }`}
            >
              {privacyMode ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
            </button>
            <button
              type="button"
              onClick={onToggleSnow}
              title={snowEnabled ? 'Pause snowfall' : 'Enable snowfall'}
              className={`flex items-center justify-center p-2 rounded-lg transition-colors ${
                snowEnabled
                  ? 'text-sky-600 dark:text-sky-300 bg-sky-100/80 dark:bg-sky-900/40 hover:bg-sky-200/70'
                  : 'text-slate-400 dark:text-slate-500 hover:bg-sky-100/60 dark:hover:bg-slate-800'
              }`}
            >
              <Snowflake className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={onToggleTheme}
              title="Switch light / midnight theme"
              className="flex items-center justify-center p-2 rounded-lg text-slate-600 dark:text-amber-300 hover:bg-sky-100/80 dark:hover:bg-slate-800 transition-colors"
            >
              {darkMode ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
            </button>
            <button
              type="button"
              onClick={onOpenSettings}
              title="Account & backup"
              className="flex items-center justify-center p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-sky-100/80 dark:hover:bg-slate-800 transition-colors"
            >
              <Settings className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={onLogout}
              title="Sign out"
              className="flex items-center justify-center p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:text-rose-600 hover:bg-rose-50/80 dark:hover:bg-rose-950/50 transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </aside>
  );
}

export function MobileHeader({
  user,
  activeTab,
  syncText,
  privacyMode,
  onTogglePrivacy,
  onOpenAutomation,
  onOpenMenu
}) {
  const pageTitle =
    activeTab === 'expenses'
      ? 'Expenses'
      : activeTab === 'savings'
        ? 'Savings'
        : 'Portfolio';

  return (
    <header className="no-print lg:hidden sticky top-0 z-30 frost-header pt-safe">
      <div className="shimmer-line w-full" />
      <div className="px-4 py-3 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="relative w-10 h-10 rounded-2xl brand-mark flex items-center justify-center text-white shrink-0">
            <Wallet className="w-5 h-5" />
            <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-amber-300 ring-2 ring-white dark:ring-slate-900" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 leading-none">
              <span className="font-extrabold text-base tracking-tight text-slate-900 dark:text-white truncate">
                {pageTitle}
              </span>
              <span className="ny-badge text-[10px] font-bold px-1.5 py-0.5 rounded-full leading-none shrink-0">
                2027
              </span>
            </div>
            <span className="text-[11px] text-slate-500 dark:text-slate-400 truncate block mt-1">
              {user?.name || 'Private Vault'} • {syncText}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={onTogglePrivacy}
            aria-label={privacyMode ? 'Show amounts' : 'Hide amounts'}
            className={`w-10 h-10 rounded-2xl flex items-center justify-center border transition-colors ${
              privacyMode
                ? 'text-amber-600 dark:text-amber-300 bg-amber-100/85 dark:bg-amber-900/45 border-amber-300/70 dark:border-amber-700/60'
                : 'text-slate-600 dark:text-slate-200 bg-white/70 dark:bg-slate-800/70 border-sky-200/70 dark:border-slate-700/60 active:scale-95'
            }`}
          >
            {privacyMode ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
          </button>
          <button
            type="button"
            onClick={onOpenAutomation}
            aria-label="Automate expenses"
            className="w-10 h-10 rounded-2xl flex items-center justify-center text-sky-700 dark:text-sky-200 bg-sky-100/85 dark:bg-sky-950/70 border border-sky-200/80 dark:border-sky-800/70 active:scale-95 transition-transform"
          >
            <Mic className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={onOpenMenu}
            aria-label="Open menu and settings"
            className="w-10 h-10 rounded-2xl flex items-center justify-center text-slate-700 dark:text-slate-200 bg-white/70 dark:bg-slate-800/70 border border-sky-200/70 dark:border-slate-700/60 active:scale-95 transition-transform"
          >
            <Menu className="w-5 h-5" />
          </button>
        </div>
      </div>
    </header>
  );
}

export function MobileBottomNav({ activeTab, onSelectTab, pendingCount }) {
  const tabs = [
    { id: 'portfolio', label: 'Portfolio', Icon: PieChart },
    { id: 'expenses', label: 'Expenses', Icon: Receipt, badge: pendingCount },
    { id: 'savings', label: 'Savings', Icon: PiggyBank }
  ];

  return (
    <nav
      aria-label="Mobile bottom navigation"
      className="no-print lg:hidden fixed bottom-0 left-0 right-0 z-30 frost-bottom-nav pb-safe"
    >
      <div className="grid grid-cols-3 px-3 pt-2 pb-2 gap-1.5 max-w-lg mx-auto">
        {tabs.map(({ id, label, Icon, badge }) => {
          const active = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onSelectTab(id)}
              className={`relative flex flex-col items-center justify-center gap-1 py-2 rounded-2xl transition-all active:scale-95 ${
                active
                  ? 'bg-sky-100/90 dark:bg-sky-950/80 text-sky-900 dark:text-sky-100 shadow-sm ring-1 ring-sky-200/80 dark:ring-sky-700/60'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              <span className="relative">
                <Icon className={`w-5 h-5 ${active ? 'text-sky-600 dark:text-sky-300' : ''}`} />
                {badge > 0 && (
                  <span className="absolute -top-1.5 -right-2.5 min-w-[18px] h-[18px] px-1 rounded-full bg-amber-500 text-white text-[10px] font-bold flex items-center justify-center tabular ring-2 ring-white dark:ring-slate-900">
                    {badge > 99 ? '99+' : badge}
                  </span>
                )}
              </span>
              <span className={`text-[11px] leading-none ${active ? 'font-bold' : 'font-medium'}`}>
                {label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}

export function MobileMenuSheet({
  open,
  onClose,
  user,
  syncText,
  snowEnabled,
  privacyMode,
  darkMode,
  onToggleSnow,
  onTogglePrivacy,
  onToggleTheme,
  onRefreshNav,
  onOpenReport,
  onOpenAutomation,
  onOpenSettings,
  onLogout
}) {
  if (!open) return null;

  const initials = (user?.name || user?.username || 'W').trim().slice(0, 1).toUpperCase();

  return (
    <div
      className="no-print lg:hidden fixed inset-0 z-50 flex items-end bg-slate-950/55 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="frost-modal sheet-slide-up w-full rounded-t-3xl px-5 pt-3 pb-[calc(1.5rem+env(safe-area-inset-bottom,0px))] space-y-4 max-h-[88vh] overflow-y-auto"
        onClick={e => e.stopPropagation()}
      >
        <div className="w-10 h-1.5 rounded-full bg-slate-300 dark:bg-slate-600 mx-auto" />

        <div className="flex items-center justify-between gap-3 pb-3 border-b border-sky-200/70 dark:border-slate-800">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-11 h-11 rounded-2xl brand-mark text-white font-bold text-base flex items-center justify-center shrink-0">
              {initials}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-bold text-slate-900 dark:text-white truncate">
                {user?.name || 'Private Vault'}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                @{user?.username || 'local'} • {syncText}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close menu"
            className="w-10 h-10 rounded-2xl bg-sky-100/80 dark:bg-slate-800 flex items-center justify-center text-slate-500 dark:text-slate-300"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Quick Toggles */}
        <div className="grid grid-cols-3 gap-2.5">
          <button
            type="button"
            onClick={onTogglePrivacy}
            className={`flex flex-col items-center justify-center gap-1.5 py-3.5 px-2 rounded-2xl border text-xs font-semibold transition-colors ${
              privacyMode
                ? 'bg-amber-100/85 dark:bg-amber-950/55 border-amber-300/70 dark:border-amber-700/60 text-amber-800 dark:text-amber-200'
                : 'bg-white/75 dark:bg-slate-800/70 border-sky-200/70 dark:border-slate-700/60 text-slate-700 dark:text-slate-200'
            }`}
          >
            {privacyMode ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
            <span>{privacyMode ? 'Hidden' : 'Hide ₹'}</span>
          </button>
          <button
            type="button"
            onClick={onToggleTheme}
            className="flex flex-col items-center justify-center gap-1.5 py-3.5 px-2 rounded-2xl border bg-white/75 dark:bg-slate-800/70 border-sky-200/70 dark:border-slate-700/60 text-slate-700 dark:text-amber-300 text-xs font-semibold"
          >
            {darkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            <span>{darkMode ? 'Light' : 'Dark'}</span>
          </button>
          <button
            type="button"
            onClick={onToggleSnow}
            className={`flex flex-col items-center justify-center gap-1.5 py-3.5 px-2 rounded-2xl border text-xs font-semibold ${
              snowEnabled
                ? 'bg-sky-100/85 dark:bg-sky-950/60 border-sky-300/70 dark:border-sky-700/60 text-sky-700 dark:text-sky-200'
                : 'bg-white/75 dark:bg-slate-800/70 border-sky-200/70 dark:border-slate-700/60 text-slate-500 dark:text-slate-400'
            }`}
          >
            <Snowflake className="w-5 h-5" />
            <span>Snow {snowEnabled ? 'On' : 'Off'}</span>
          </button>
        </div>

        {/* Action Rows */}
        <div className="space-y-2">
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenAutomation();
            }}
            className="w-full flex items-center gap-3.5 px-4 py-3.5 rounded-2xl bg-sky-50/90 dark:bg-sky-950/45 border border-sky-200/80 dark:border-sky-800/60 text-left"
          >
            <span className="w-10 h-10 rounded-xl brand-mark text-white flex items-center justify-center shrink-0">
              <Mic className="w-5 h-5" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-bold text-slate-900 dark:text-white">Automate Expenses</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">Siri Shortcut &amp; Telegram Bot</p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenReport();
            }}
            className="w-full flex items-center gap-3.5 px-4 py-3.5 rounded-2xl bg-white/80 dark:bg-slate-800/65 border border-sky-200/70 dark:border-slate-700/60 text-left"
          >
            <span className="w-10 h-10 rounded-xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 flex items-center justify-center shrink-0">
              <FileSpreadsheet className="w-5 h-5" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-bold text-slate-900 dark:text-white">Monthly Report &amp; CSV</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">Print snapshot &amp; Excel exports</p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => {
              onClose();
              onRefreshNav();
            }}
            className="w-full flex items-center gap-3.5 px-4 py-3.5 rounded-2xl bg-white/80 dark:bg-slate-800/65 border border-sky-200/70 dark:border-slate-700/60 text-left"
          >
            <span className="w-10 h-10 rounded-xl bg-sky-100 dark:bg-sky-950/60 text-sky-700 dark:text-sky-300 flex items-center justify-center shrink-0">
              <RefreshCw className="w-5 h-5" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-bold text-slate-900 dark:text-white">Refresh AMFI NAVs</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">Update latest mutual fund prices</p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenSettings();
            }}
            className="w-full flex items-center gap-3.5 px-4 py-3.5 rounded-2xl bg-white/80 dark:bg-slate-800/65 border border-sky-200/70 dark:border-slate-700/60 text-left"
          >
            <span className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-700/80 text-slate-700 dark:text-slate-200 flex items-center justify-center shrink-0">
              <Settings className="w-5 h-5" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-bold text-slate-900 dark:text-white">Account &amp; Backup</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">Export, import, or reset data</p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => {
              onClose();
              onLogout();
            }}
            className="w-full flex items-center gap-3.5 px-4 py-3.5 rounded-2xl bg-rose-50/85 dark:bg-rose-950/40 border border-rose-200/70 dark:border-rose-900/50 text-left"
          >
            <span className="w-10 h-10 rounded-xl bg-rose-100 dark:bg-rose-950/70 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
              <LogOut className="w-5 h-5" />
            </span>
            <p className="text-sm font-bold text-rose-700 dark:text-rose-300">Sign Out</p>
          </button>
        </div>
      </div>
    </div>
  );
}

export function DesktopTopBar({
  activeTab,
  syncText,
  privacyMode,
  onTogglePrivacy,
  onOpenAutomation
}) {
  const meta = PAGE_META[activeTab] || PAGE_META.portfolio;
  return (
    <div className="no-print hidden lg:block sticky top-0 z-20 frost-header">
      <div className="shimmer-line w-full" />
      <div className="w-full max-w-[1600px] mx-auto px-6 xl:px-10 py-3.5 flex items-center justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-lg font-extrabold tracking-tight text-slate-900 dark:text-white leading-tight">
            {meta.title}
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{meta.subtitle}</p>
        </div>
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onTogglePrivacy}
            title={privacyMode ? 'Show amounts' : 'Hide amounts (Privacy Mode)'}
            aria-label={privacyMode ? 'Show amounts' : 'Hide amounts'}
            className={`inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-xl border transition-colors ${
              privacyMode
                ? 'bg-amber-100/90 dark:bg-amber-950/60 border-amber-300/70 dark:border-amber-700/70 text-amber-800 dark:text-amber-200'
                : 'bg-white/75 dark:bg-slate-800/75 border-sky-200/70 dark:border-slate-700/60 text-slate-600 dark:text-slate-300 hover:bg-sky-50 dark:hover:bg-slate-700'
            }`}
          >
            {privacyMode ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
            <span>{privacyMode ? 'Hidden' : 'Hide ₹'}</span>
          </button>
          <button
            type="button"
            onClick={onOpenAutomation}
            className="inline-flex items-center gap-1.5 text-xs font-bold px-3.5 py-1.5 rounded-xl bg-sky-100/85 dark:bg-sky-950/65 border border-sky-300/70 dark:border-sky-700/70 text-sky-900 dark:text-sky-100 hover:bg-sky-200/80 dark:hover:bg-sky-900/70 shadow-sm transition-colors"
          >
            <Mic className="w-3.5 h-3.5 text-sky-600 dark:text-sky-300" />
            <span>Automate</span>
          </button>
          <span className="inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-xl bg-white/75 dark:bg-slate-800/75 border border-sky-200/70 dark:border-slate-700/60 text-slate-600 dark:text-slate-300">
            {syncText}
          </span>
          <span className="ny-badge inline-flex items-center gap-1 text-xs font-semibold px-3 py-1.5 rounded-xl">
            <Sparkles className="w-3.5 h-3.5" />
            2027
          </span>
        </div>
      </div>
    </div>
  );
}
