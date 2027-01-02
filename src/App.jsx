import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import SnowCanvas from './components/SnowCanvas.jsx';
import ToastBox from './components/ToastBox.jsx';
import AuthScreen from './components/AuthScreen.jsx';
import { DesktopSidebar, DesktopTopBar, MobileBottomNav, MobileHeader, MobileMenuSheet } from './components/Sidebar.jsx';
import PortfolioTab from './components/PortfolioTab.jsx';
import ExpensesTab from './components/ExpensesTab.jsx';
import SavingsTab from './components/SavingsTab.jsx';
import MfModal from './components/MfModal.jsx';
import FdModal from './components/FdModal.jsx';
import OtherModal from './components/OtherModal.jsx';
import DataModal from './components/DataModal.jsx';
import AutomationModal from './components/AutomationModal.jsx';
import MonthlyReportModal from './components/MonthlyReportModal.jsx';
import PromptModal from './components/PromptModal.jsx';
import {
  ALLOWED_FUNDS,
  LOCAL_SESSION_KEY,
  LOCAL_USERS_KEY,
  PRIVACY_PREF_KEY,
  SNOW_PREF_KEY,
  buildMonthOptions,
  emptyData,
  fetchAllNavsBatch,
  fetchLatestNav,
  filterByMonth,
  getApiBase,
  getCurrentMonthKey,
  getHoldingValuation,
  getTodayIsoLocal,
  parseNavDateMs,
  readLocalJson,
  sha256Hex,
  shouldApplyNav,
  writeLocalJson
} from './lib/finance.js';

export default function App() {
  const [booting, setBooting] = useState(true);
  const [useCloudApi, setUseCloudApi] = useState(false);
  const [authMode, setAuthMode] = useState('login');
  const [authHint, setAuthHint] = useState('Checking storage mode...');
  const [authError, setAuthError] = useState('');
  const [authSubmitting, setAuthSubmitting] = useState(false);

  const [user, setUser] = useState(null);
  const [data, setData] = useState(emptyData);
  const [syncText, setSyncText] = useState('Saved');

  const [activeTab, setActiveTab] = useState('portfolio');
  const [holdingFilter, setHoldingFilter] = useState('all');
  const [selectedMonth, setSelectedMonth] = useState(getCurrentMonthKey);

  const [liveNavCache, setLiveNavCache] = useState({});
  const [navBadge, setNavBadge] = useState({ text: 'Manual / Saved NAV', tone: 'neutral' });
  const [navStatus, setNavStatus] = useState('Using your entered NAVs');

  const [snowEnabled, setSnowEnabled] = useState(() => {
    try {
      const saved = localStorage.getItem(SNOW_PREF_KEY);
      if (saved !== null) return saved === '1';
    } catch {}
    return !(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  });

  const [privacyMode, setPrivacyMode] = useState(() => {
    try {
      return localStorage.getItem(PRIVACY_PREF_KEY) === '1';
    } catch {
      return false;
    }
  });

  // Modals
  const [mfModal, setMfModal] = useState({ open: false, editing: null, preselectCode: '' });
  const [fdModal, setFdModal] = useState({ open: false, editing: null });
  const [otherModal, setOtherModal] = useState({ open: false, editing: null });
  const [dataModalOpen, setDataModalOpen] = useState(false);
  const [automationOpen, setAutomationOpen] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [promptState, setPromptState] = useState(null);
  const [toasts, setToasts] = useState([]);
  const [pendingExpenses, setPendingExpenses] = useState([]);
  const [pendingLoading, setPendingLoading] = useState(false);

  const saveTimerRef = useRef(null);
  const expTitleRef = useRef(null);
  const dataRef = useRef(data);
  const userRef = useRef(user);
  const cloudRef = useRef(useCloudApi);

  dataRef.current = data;
  userRef.current = user;
  cloudRef.current = useCloudApi;

  const toast = useCallback((msg, kind = 'ok') => {
    const id = Date.now() + Math.random();
    setToasts(prev => [...prev, { id, msg, kind }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 2600);
  }, []);

  // Keep <html> dark & privacy-mode classes synced
  useEffect(() => {
    document.documentElement.classList.toggle('dark', Boolean(data.darkMode));
  }, [data.darkMode]);

  useEffect(() => {
    document.documentElement.classList.toggle('privacy-mode', Boolean(privacyMode));
  }, [privacyMode]);

  // Persist user data to Vercel Cloud Redis API (PUT /api/data) or local vault fallback
  const persistData = useCallback((nextData) => {
    const activeUser = userRef.current;
    if (!activeUser) return;
    if (cloudRef.current) {
      setSyncText('Saving...');
      clearTimeout(saveTimerRef.current);
      saveTimerRef.current = setTimeout(async () => {
        try {
          const res = await fetch(getApiBase() + '/api/data', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(nextData)
          });
          setSyncText(res.ok ? 'Cloud Synced' : 'Sync Error');
        } catch {
          setSyncText('Offline');
        }
      }, 250);
    } else {
      writeLocalJson('wf_local_data_' + activeUser.username, nextData);
      setSyncText('Local Vault');
    }
  }, []);

  const updateData = useCallback((updater) => {
    setData(prev => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      persistData(next);
      return next;
    });
  }, [persistData]);

  // Detect Vercel backend and existing session on boot (100% same endpoint contract)
  useEffect(() => {
    let cancelled = false;

    async function detect() {
      const base = getApiBase();
      if (base) {
        try {
          const res = await fetch(base + '/api/auth/me', { cache: 'no-store' });
          const ct = res.headers.get('content-type') || '';
          if (res.ok && ct.includes('application/json')) {
            const json = await res.json();
            if (cancelled) return;
            setUseCloudApi(true);
            setAuthHint('Cloud Backend Connected');
            if (json.authenticated && json.user) {
              setUser(json.user);
              setData(Object.assign(emptyData(), json.data || {}));
              setSyncText('Cloud Synced');
            } else {
              setAuthMode('login');
            }
            setBooting(false);
            return;
          }
        } catch {
          // Static preview mode — fall back cleanly
        }
      }

      if (cancelled) return;
      setUseCloudApi(false);
      const users = readLocalJson(LOCAL_USERS_KEY, {});
      const hasUsers = Object.keys(users).length > 0;
      setAuthHint('Preview Vault (Deploy to Vercel for Cloud DB)');

      const savedUser = readLocalJson(LOCAL_SESSION_KEY, null);
      if (savedUser && users[savedUser]) {
        const u = users[savedUser];
        const savedData = readLocalJson('wf_local_data_' + savedUser, emptyData());
        setUser({ name: u.name, username: u.username });
        setData(Object.assign(emptyData(), savedData));
        setSyncText('Local Vault');
      } else {
        setAuthMode(hasUsers ? 'login' : 'register');
      }
      setBooting(false);
    }

    detect();
    return () => {
      cancelled = true;
    };
  }, []);

  async function handleAuthSubmit({ name, username, password }) {
    const cleanName = String(name || '').trim();
    const cleanUsername = String(username || '').trim().toLowerCase().replace(/[^a-z0-9._-]/g, '');
    setAuthError('');

    if (cleanUsername.length < 3) return setAuthError('Username must be at least 3 characters.');
    if (String(password || '').length < 6) return setAuthError('Password must be at least 6 characters.');

    setAuthSubmitting(true);
    try {
      if (useCloudApi) {
        const endpoint = authMode === 'register' ? '/api/auth/register' : '/api/auth/login';
        const res = await fetch(getApiBase() + endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name: cleanName, username: cleanUsername, password })
        });
        const json = await res.json();
        if (!res.ok) {
          setAuthError(json.error || 'Authentication failed');
          return;
        }
        setUser(json.user);
        setData(Object.assign(emptyData(), json.data || {}));
        setSyncText('Cloud Synced');
        setActiveTab('portfolio');
      } else {
        const users = readLocalJson(LOCAL_USERS_KEY, {});
        const passHash = await sha256Hex(cleanUsername + ':' + password);
        if (authMode === 'register') {
          if (!cleanName) return setAuthError('Please enter your name.');
          if (users[cleanUsername]) return setAuthError('Username already exists. Please Sign In.');
          users[cleanUsername] = { name: cleanName, username: cleanUsername, passHash };
          writeLocalJson(LOCAL_USERS_KEY, users);
          writeLocalJson('wf_local_data_' + cleanUsername, emptyData());
          writeLocalJson(LOCAL_SESSION_KEY, cleanUsername);
          setUser({ name: cleanName, username: cleanUsername });
          setData(emptyData());
          setSyncText('Local Vault');
          setActiveTab('portfolio');
        } else {
          const u = users[cleanUsername];
          if (!u || u.passHash !== passHash) return setAuthError('Invalid username or password.');
          writeLocalJson(LOCAL_SESSION_KEY, cleanUsername);
          const localData = readLocalJson('wf_local_data_' + cleanUsername, emptyData());
          setUser({ name: u.name, username: u.username });
          setData(Object.assign(emptyData(), localData));
          setSyncText('Local Vault');
          setActiveTab('portfolio');
        }
      }
    } catch {
      setAuthError('Network error. Please try again.');
    } finally {
      setAuthSubmitting(false);
    }
  }

  async function handleLogout() {
    if (useCloudApi) {
      try {
        await fetch(getApiBase() + '/api/auth/logout', { method: 'POST' });
      } catch {}
    } else {
      try {
        localStorage.removeItem(LOCAL_SESSION_KEY);
      } catch {}
    }
    setUser(null);
    setData(emptyData());
    setAuthMode('login');
    setAuthError('');
    toast('Signed out securely', 'info');
  }

  function handleToggleTheme() {
    updateData(prev => ({ ...prev, darkMode: !prev.darkMode }));
  }

  function handleToggleSnow() {
    setSnowEnabled(prev => {
      const next = !prev;
      try {
        localStorage.setItem(SNOW_PREF_KEY, next ? '1' : '0');
      } catch {}
      return next;
    });
  }

  function handleTogglePrivacy() {
    setPrivacyMode(prev => {
      const next = !prev;
      try {
        localStorage.setItem(PRIVACY_PREF_KEY, next ? '1' : '0');
      } catch {}
      return next;
    });
  }

  // Optional manual AMFI refresh — never touches purchase entries, units, or avg buy NAV
  async function handleRefreshNav() {
    setNavBadge({ text: 'Fetching live AMFI NAVs...', tone: 'neutral' });
    setNavStatus('Fetching live AMFI NAVs...');

    const fetchedByCode = {};
    const batch = await fetchAllNavsBatch(true);
    if (batch) {
      ALLOWED_FUNDS.forEach(f => {
        const item = batch[f.schemeCode];
        if (item && item.nav && !isNaN(Number(item.nav))) {
          fetchedByCode[f.schemeCode] = {
            nav: Number(item.nav),
            date: item.date || '',
            source: item.source || 'amfi',
            live: true
          };
        }
      });
    }

    const missingFunds = ALLOWED_FUNDS.filter(f => !fetchedByCode[f.schemeCode]);
    if (missingFunds.length > 0) {
      const fallbackResults = await Promise.allSettled(
        missingFunds.map(f => fetchLatestNav(f.schemeCode, true))
      );
      fallbackResults.forEach((r, idx) => {
        if (r.status === 'fulfilled' && r.value) {
          fetchedByCode[missingFunds[idx].schemeCode] = r.value;
        }
      });
    }

    let liveCount = 0;
    let amfiCount = 0;
    let latestDate = '';
    let latestDateMs = 0;

    setLiveNavCache(prev => {
      const next = { ...prev };
      ALLOWED_FUNDS.forEach(fund => {
        const entry = fetchedByCode[fund.schemeCode];
        if (!entry) return;
        const existing = next[fund.schemeCode];
        if (!existing || shouldApplyNav(existing.date, entry.date)) {
          next[fund.schemeCode] = entry;
        }
      });
      return next;
    });

    ALLOWED_FUNDS.forEach(fund => {
      const entry = fetchedByCode[fund.schemeCode];
      if (!entry) return;
      liveCount++;
      if (entry.source === 'amfi') amfiCount++;
      const ms = parseNavDateMs(entry.date);
      if (entry.date && ms >= latestDateMs) {
        latestDateMs = ms;
        latestDate = entry.date;
      }
    });

    if (liveCount > 0) {
      updateData(prev => {
        let changed = false;
        const nextHoldings = prev.holdings.map(h => {
          if (h.type === 'mf' && fetchedByCode[h.schemeCode]) {
            const entry = fetchedByCode[h.schemeCode];
            if (!h.nav || shouldApplyNav(h.navDate, entry.date)) {
              if (h.nav !== entry.nav || h.navDate !== entry.date || h.navSource !== entry.source) {
                changed = true;
                return { ...h, nav: entry.nav, navDate: entry.date, navSource: entry.source };
              }
            }
          }
          return h;
        });
        return changed ? { ...prev, holdings: nextHoldings } : prev;
      });
    }

    if (liveCount === ALLOWED_FUNDS.length && amfiCount === ALLOWED_FUNDS.length) {
      setNavBadge({ text: `Live AMFI NAV${latestDate ? ' • ' + latestDate : ''}`, tone: 'ok' });
      setNavStatus(`All 5 funds synced${latestDate ? ' • ' + latestDate : ''}`);
      toast('All 5 mutual fund NAVs updated from AMFI');
    } else if (liveCount === ALLOWED_FUNDS.length) {
      setNavBadge({ text: `NAV synced (${amfiCount}/${ALLOWED_FUNDS.length} AMFI)${latestDate ? ' • ' + latestDate : ''}`, tone: 'warn' });
      setNavStatus(`${amfiCount}/5 AMFI • ${latestDate || 'Fallback used'}`);
      toast('Updated NAVs (some from fallback source)', 'info');
    } else if (liveCount > 0) {
      setNavBadge({ text: `Live NAV (${liveCount}/${ALLOWED_FUNDS.length} synced)${latestDate ? ' • ' + latestDate : ''}`, tone: 'warn' });
      setNavStatus(`${liveCount}/5 funds synced`);
      toast(`Synced ${liveCount} of ${ALLOWED_FUNDS.length} fund NAVs`, 'info');
    } else {
      setNavBadge({ text: 'Using last saved NAV', tone: 'neutral' });
      setNavStatus('Using saved NAVs (offline)');
      toast('AMFI server unreachable right now; kept saved NAVs', 'info');
    }
  }

  // Dynamic month list synced across Expenses & Savings
  const monthOptions = useMemo(
    () => buildMonthOptions(data.expenses, data.incomes, selectedMonth),
    [data.expenses, data.incomes, selectedMonth]
  );

  const monthExpensesTotal = useMemo(
    () => filterByMonth(data.expenses, selectedMonth).reduce((s, e) => s + Number(e.amount || 0), 0),
    [data.expenses, selectedMonth]
  );

  const monthIncomeTotal = useMemo(
    () => filterByMonth(data.incomes, selectedMonth).reduce((s, i) => s + Number(i.amount || 0), 0),
    [data.incomes, selectedMonth]
  );

  const savingsRatePct = monthIncomeTotal > 0 ? ((monthIncomeTotal - monthExpensesTotal) / monthIncomeTotal) * 100 : 0;

  // Holdings handlers
  function handleSaveHolding(payload, isEdit, successMsg) {
    updateData(prev => ({
      ...prev,
      holdings: isEdit
        ? prev.holdings.map(h => (h.id === payload.id ? payload : h))
        : [payload, ...prev.holdings]
    }));
    toast(successMsg);
  }

  function handleDeleteHolding(id) {
    updateData(prev => ({ ...prev, holdings: prev.holdings.filter(h => h.id !== id) }));
    toast('Holding removed', 'info');
  }

  function handleQuickFund(code) {
    const existing = data.holdings.find(h => h.type === 'mf' && h.schemeCode === code);
    if (existing) setMfModal({ open: true, editing: existing, preselectCode: '' });
    else setMfModal({ open: true, editing: null, preselectCode: code });
  }

  function handleEditHolding(h) {
    if (h.type === 'mf') setMfModal({ open: true, editing: h, preselectCode: '' });
    else if (h.type === 'deposit') setFdModal({ open: true, editing: h });
    else setOtherModal({ open: true, editing: h });
  }

  const fetchPendingExpenses = useCallback(async () => {
    const activeUser = userRef.current;
    if (!activeUser) return;
    if (!cloudRef.current) {
      const localPending = readLocalJson('wf_local_pending_' + activeUser.username, []);
      setPendingExpenses(Array.isArray(localPending) ? localPending : []);
      return;
    }
    setPendingLoading(true);
    try {
      const res = await fetch(getApiBase() + '/api/pending', { cache: 'no-store' });
      if (res.ok) {
        const json = await res.json();
        setPendingExpenses(Array.isArray(json.pending) ? json.pending : []);
      }
    } catch {}
    finally {
      setPendingLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!user) {
      setPendingExpenses([]);
      return;
    }
    fetchPendingExpenses();
    const onFocus = () => fetchPendingExpenses();
    window.addEventListener('focus', onFocus);
    return () => window.removeEventListener('focus', onFocus);
  }, [user, useCloudApi, fetchPendingExpenses]);

  useEffect(() => {
    if (user && activeTab === 'expenses') {
      fetchPendingExpenses();
    }
  }, [user, activeTab, fetchPendingExpenses]);

  async function removePendingIds(ids, clearAll = false) {
    const idSet = new Set(ids.map(String));
    setPendingExpenses(prev => {
      const next = clearAll ? [] : prev.filter(p => !idSet.has(String(p.id)));
      if (!cloudRef.current && userRef.current) {
        writeLocalJson('wf_local_pending_' + userRef.current.username, next);
      }
      return next;
    });
    if (cloudRef.current) {
      try {
        if (clearAll) {
          await fetch(getApiBase() + '/api/pending?all=1', { method: 'DELETE' });
        } else if (ids.length === 1) {
          await fetch(getApiBase() + `/api/pending?id=${encodeURIComponent(ids[0])}`, { method: 'DELETE' });
        } else if (ids.length > 1) {
          await fetch(getApiBase() + '/api/pending', {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ removeIds: ids })
          });
        }
      } catch {}
    }
  }

  function handleApprovePending(id, edited) {
    const original = pendingExpenses.find(p => p.id === id);
    if (!original) return;
    const entry = {
      id: 'e-' + Date.now(),
      title: String(edited.title || original.title || 'Quick Expense').trim(),
      amount: Number(edited.amount ?? original.amount) || 0,
      category: edited.category || original.category || 'Other',
      date: edited.date || original.date,
      source: original.source || 'siri'
    };
    if (entry.amount <= 0) return toast('Enter a valid amount before approving', 'err');
    updateData(prev => ({ ...prev, expenses: [entry, ...prev.expenses] }));
    const entryMonth = (entry.date || '').slice(0, 7);
    if (selectedMonth !== 'all' && /^\d{4}-\d{2}$/.test(entryMonth)) {
      setSelectedMonth(entryMonth);
    }
    removePendingIds([id]);
    toast(`Approved ${entry.title}`);
  }

  function handleApproveAllPending() {
    if (!pendingExpenses.length) return;
    const baseTs = Date.now();
    const newEntries = pendingExpenses.map((p, idx) => ({
      id: `e-${baseTs}-${idx}`,
      title: String(p.title || 'Quick Expense').trim(),
      amount: Number(p.amount) || 0,
      category: p.category || 'Other',
      date: p.date,
      source: p.source || 'siri'
    })).filter(e => e.amount > 0);
    const ids = pendingExpenses.map(p => p.id);
    if (newEntries.length > 0) {
      updateData(prev => ({ ...prev, expenses: [...newEntries, ...prev.expenses] }));
    }
    removePendingIds(ids, true);
    toast(`Approved ${newEntries.length} expense${newEntries.length === 1 ? '' : 's'}`);
  }

  function handleDiscardPending(id) {
    removePendingIds([id]);
    toast('Pending entry discarded', 'info');
  }

  // Auto-queue due Recurring Bills & SIP Reminders into Pending Review (once per month!)
  const queuePendingItems = useCallback(async (itemsToQueue) => {
    if (!itemsToQueue || itemsToQueue.length === 0) return;
    if (cloudRef.current) {
      try {
        const res = await fetch(getApiBase() + '/api/pending', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ items: itemsToQueue })
        });
        if (res.ok) {
          const json = await res.json();
          if (Array.isArray(json.pending)) setPendingExpenses(json.pending);
          return;
        }
      } catch {}
    }
    setPendingExpenses(prev => {
      const seen = new Set(prev.map(p => String(p.id)));
      const fresh = itemsToQueue.filter(it => !seen.has(String(it.id)));
      const next = [...fresh, ...prev];
      if (!cloudRef.current && userRef.current) {
        writeLocalJson('wf_local_pending_' + userRef.current.username, next);
      }
      return next;
    });
  }, []);

  const checkRecurringDue = useCallback(async () => {
    const activeUser = userRef.current;
    if (!activeUser) return;
    const items = Array.isArray(dataRef.current.recurringItems) ? dataRef.current.recurringItems : [];
    if (!items.length) return;

    const now = new Date();
    const curMonth = getCurrentMonthKey();
    const todayDay = now.getDate();
    const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
    const dueItems = items.filter(it => {
      if (!it || it.active === false) return false;
      if (it.lastQueuedMonth === curMonth) return false;
      const dueDay = Math.min(Number(it.dayOfMonth) || 1, daysInMonth);
      return todayDay >= dueDay;
    });

    if (!dueItems.length) return;
    const todayIso = getTodayIsoLocal();
    const pendingPayload = dueItems.map(it => ({
      id: `p-rec-${it.id}-${curMonth}`,
      title: it.title,
      amount: Number(it.amount) || 0,
      category: it.category || 'Other',
      date: todayIso,
      rawText: it.kind === 'sip' ? `Recurring SIP reminder (${it.title})` : `Recurring monthly bill (${it.title})`,
      source: 'recurring',
      createdAt: new Date().toISOString()
    }));

    await queuePendingItems(pendingPayload);
    const dueIds = new Set(dueItems.map(it => it.id));
    updateData(prev => ({
      ...prev,
      recurringItems: (prev.recurringItems || []).map(it =>
        dueIds.has(it.id) ? { ...it, lastQueuedMonth: curMonth } : it
      )
    }));
    toast(
      `${dueItems.length} recurring item${dueItems.length === 1 ? '' : 's'} added to Pending Review`,
      'info'
    );
  }, [queuePendingItems, updateData, toast]);

  useEffect(() => {
    if (!user) return;
    checkRecurringDue();
  }, [user, data.recurringItems?.length, checkRecurringDue]);

  // Auto-upsert current month Net Worth snapshot whenever holdings or current month savings change
  const currentPortfolioTotal = useMemo(
    () => Math.round(data.holdings.reduce((s, h) => s + getHoldingValuation(h).current, 0)),
    [data.holdings]
  );

  useEffect(() => {
    if (!user || booting) return;
    const curMonth = getCurrentMonthKey();
    const curExp = filterByMonth(data.expenses, curMonth).reduce((s, e) => s + Number(e.amount || 0), 0);
    const curInc = filterByMonth(data.incomes, curMonth).reduce((s, i) => s + Number(i.amount || 0), 0);
    const curNetSav = Math.round(curInc - curExp);
    const history = Array.isArray(data.netWorthHistory) ? data.netWorthHistory : [];
    const existing = history.find(x => x.month === curMonth);
    if (
      currentPortfolioTotal === 0 &&
      curInc === 0 &&
      curExp === 0 &&
      !existing
    ) {
      return;
    }
    if (
      existing &&
      Number(existing.portfolioValue) === currentPortfolioTotal &&
      Number(existing.netSavings) === curNetSav
    ) {
      return;
    }
    const snap = {
      month: curMonth,
      portfolioValue: currentPortfolioTotal,
      netSavings: curNetSav,
      updatedAt: new Date().toISOString()
    };
    const nextHist = [...history.filter(x => x.month !== curMonth), snap].sort((a, b) =>
      a.month.localeCompare(b.month)
    );
    updateData(prev => ({ ...prev, netWorthHistory: nextHist }));
  }, [user, booting, currentPortfolioTotal, data.expenses, data.incomes, updateData]);

  function handleAddSnapshot(month, value) {
    const snap = {
      month,
      portfolioValue: Math.round(Number(value) || 0),
      netSavings: 0,
      updatedAt: new Date().toISOString()
    };
    updateData(prev => ({
      ...prev,
      netWorthHistory: [...(prev.netWorthHistory || []).filter(x => x.month !== month), snap].sort((a, b) =>
        a.month.localeCompare(b.month)
      )
    }));
    toast(`Snapshot saved for ${month}`);
  }

  function handleAddRecurring(item) {
    updateData(prev => ({
      ...prev,
      recurringItems: [item, ...(prev.recurringItems || [])]
    }));
    toast(`Saved recurring ${item.kind === 'sip' ? 'SIP reminder' : 'bill'}`);
  }

  function handleToggleRecurring(id) {
    updateData(prev => ({
      ...prev,
      recurringItems: (prev.recurringItems || []).map(it =>
        it.id === id ? { ...it, active: it.active === false } : it
      )
    }));
  }

  async function handleQueueRecurring(item) {
    const curMonth = getCurrentMonthKey();
    const pendingItem = {
      id: `p-rec-${item.id}-${Date.now()}`,
      title: item.title,
      amount: Number(item.amount) || 0,
      category: item.category || 'Other',
      date: getTodayIsoLocal(),
      rawText: item.kind === 'sip' ? `SIP reminder (${item.title})` : `Recurring bill (${item.title})`,
      source: 'recurring',
      createdAt: new Date().toISOString()
    };
    await queuePendingItems([pendingItem]);
    updateData(prev => ({
      ...prev,
      recurringItems: (prev.recurringItems || []).map(it =>
        it.id === item.id ? { ...it, lastQueuedMonth: curMonth } : it
      )
    }));
    toast(`Sent "${item.title}" to Pending Review`);
  }

  function handleDeleteRecurring(id) {
    updateData(prev => ({
      ...prev,
      recurringItems: (prev.recurringItems || []).filter(it => it.id !== id)
    }));
    toast('Recurring item removed', 'info');
  }

  function handleUpdateExpense(updated) {
    updateData(prev => ({
      ...prev,
      expenses: prev.expenses.map(e => (e.id === updated.id ? updated : e))
    }));
    toast('Expense updated');
  }

  function handleAddExpense(entry) {
    updateData(prev => ({ ...prev, expenses: [entry, ...prev.expenses] }));
    const entryMonth = (entry.date || '').slice(0, 7);
    if (selectedMonth !== 'all' && /^\d{4}-\d{2}$/.test(entryMonth)) {
      setSelectedMonth(entryMonth);
    }
    toast('Expense added');
  }

  function handleDeleteExpense(id) {
    updateData(prev => ({ ...prev, expenses: prev.expenses.filter(e => e.id !== id) }));
    toast('Expense deleted', 'info');
  }

  function handleAddIncome(entry) {
    updateData(prev => ({ ...prev, incomes: [entry, ...prev.incomes] }));
    const entryMonth = (entry.date || '').slice(0, 7);
    if (selectedMonth !== 'all' && /^\d{4}-\d{2}$/.test(entryMonth)) {
      setSelectedMonth(entryMonth);
    }
    toast('Income added');
  }

  function handleDeleteIncome(id) {
    updateData(prev => ({ ...prev, incomes: prev.incomes.filter(i => i.id !== id) }));
    toast('Income deleted', 'info');
  }

  function handleExportJson() {
    const blob = new Blob([JSON.stringify(dataRef.current, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `wealthflow-${user ? user.username : 'backup'}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast('Backup exported');
  }

  function handleImportJson(rawText) {
    try {
      const parsed = JSON.parse(rawText);
      if (Array.isArray(parsed.holdings)) {
        updateData(Object.assign(emptyData(), parsed));
        setDataModalOpen(false);
        toast('Backup imported');
      } else {
        toast('Invalid backup file', 'err');
      }
    } catch {
      toast('Invalid backup file', 'err');
    }
  }

  function handleClearAll() {
    setDataModalOpen(false);
    setPromptState({
      title: 'Clear All & Start Empty?',
      desc: 'This clears all holdings, expenses, and income for your account.',
      showInput: false,
      okText: 'Clear All',
      onOk: () => {
        updateData(prev => ({ ...prev, holdings: [], expenses: [], incomes: [] }));
        toast('Cleared — ready for fresh entries', 'info');
      }
    });
  }

  function handleEditBudget() {
    setPromptState({
      title: 'Monthly Budget (₹)',
      desc: 'Set your monthly spending limit.',
      val: data.monthlyBudget,
      showInput: true,
      okText: 'Save',
      onOk: (val) => {
        if (val > 0) {
          updateData(prev => ({ ...prev, monthlyBudget: val }));
          toast('Budget updated');
        }
      }
    });
  }

  function handleQuickAddExpense() {
    setActiveTab('expenses');
    setTimeout(() => expTitleRef.current?.focus(), 80);
  }

  return (
    <>
      <SnowCanvas enabled={snowEnabled} />

      {booting ? (
        <div className="relative z-10 min-h-screen flex items-center justify-center p-4">
          <div className="frost-card rounded-3xl px-8 py-6 text-center space-y-2">
            <p className="font-extrabold text-lg tracking-tight">WealthFlow</p>
            <p className="text-xs text-slate-500 dark:text-slate-400">Opening your private vault...</p>
          </div>
        </div>
      ) : !user ? (
        <AuthScreen
          authMode={authMode}
          setAuthMode={setAuthMode}
          authHint={authHint}
          onSubmit={handleAuthSubmit}
          submitting={authSubmitting}
          error={authError}
        />
      ) : (
        <div className={`relative z-10 min-h-screen w-full lg:flex ${reportOpen ? 'no-print' : ''}`}>
          <DesktopSidebar
            user={user}
            activeTab={activeTab}
            onSelectTab={setActiveTab}
            holdingsCount={data.holdings.length}
            monthExpenseTotal={monthExpensesTotal}
            pendingCount={pendingExpenses.length}
            savingsRatePct={savingsRatePct}
            syncText={syncText}
            navStatus={navStatus}
            snowEnabled={snowEnabled}
            privacyMode={privacyMode}
            darkMode={Boolean(data.darkMode)}
            onToggleSnow={handleToggleSnow}
            onTogglePrivacy={handleTogglePrivacy}
            onToggleTheme={handleToggleTheme}
            onOpenSettings={() => setDataModalOpen(true)}
            onOpenAutomation={() => setAutomationOpen(true)}
            onLogout={handleLogout}
            onQuickAddMf={() => setMfModal({ open: true, editing: null, preselectCode: '' })}
            onQuickAddFd={() => setFdModal({ open: true, editing: null })}
            onQuickAddExpense={handleQuickAddExpense}
            onRefreshNav={handleRefreshNav}
          />

          <div className="flex-1 min-w-0 flex flex-col">
            <MobileHeader
              user={user}
              activeTab={activeTab}
              syncText={syncText}
              privacyMode={privacyMode}
              onTogglePrivacy={handleTogglePrivacy}
              onOpenAutomation={() => setAutomationOpen(true)}
              onOpenMenu={() => setMobileMenuOpen(true)}
            />

            <DesktopTopBar
              activeTab={activeTab}
              syncText={syncText}
              privacyMode={privacyMode}
              onTogglePrivacy={handleTogglePrivacy}
              onOpenAutomation={() => setAutomationOpen(true)}
            />

            <main className="flex-1 w-full max-w-[1600px] mx-auto px-4 sm:px-6 xl:px-10 pt-5 lg:py-7 pb-[calc(6.5rem+env(safe-area-inset-bottom,0px))] lg:pb-16 space-y-6">
              {activeTab === 'portfolio' && (
                <PortfolioTab
                  holdings={data.holdings}
                  holdingFilter={holdingFilter}
                  setHoldingFilter={setHoldingFilter}
                  navBadge={navBadge}
                  onRefreshNav={handleRefreshNav}
                  onAddMf={() => setMfModal({ open: true, editing: null, preselectCode: '' })}
                  onAddFd={() => setFdModal({ open: true, editing: null })}
                  onAddOther={() => setOtherModal({ open: true, editing: null })}
                  onEditHolding={handleEditHolding}
                  onDeleteHolding={handleDeleteHolding}
                />
              )}

              {activeTab === 'expenses' && (
                <ExpensesTab
                  expenses={data.expenses}
                  pendingExpenses={pendingExpenses}
                  pendingLoading={pendingLoading}
                  recurringItems={data.recurringItems || []}
                  monthlyBudget={data.monthlyBudget}
                  monthOptions={monthOptions}
                  selectedMonth={selectedMonth}
                  setSelectedMonth={setSelectedMonth}
                  onAddExpense={handleAddExpense}
                  onUpdateExpense={handleUpdateExpense}
                  onDeleteExpense={handleDeleteExpense}
                  onRefreshPending={fetchPendingExpenses}
                  onApprovePending={handleApprovePending}
                  onApproveAllPending={handleApproveAllPending}
                  onDiscardPending={handleDiscardPending}
                  onAddRecurring={handleAddRecurring}
                  onToggleRecurring={handleToggleRecurring}
                  onQueueRecurring={handleQueueRecurring}
                  onDeleteRecurring={handleDeleteRecurring}
                  onOpenAutomation={() => setAutomationOpen(true)}
                  onOpenReport={() => setReportOpen(true)}
                  onEditBudget={handleEditBudget}
                  titleInputRef={expTitleRef}
                />
              )}

              {activeTab === 'savings' && (
                <SavingsTab
                  holdings={data.holdings}
                  expenses={data.expenses}
                  incomes={data.incomes}
                  netWorthHistory={data.netWorthHistory || []}
                  monthOptions={monthOptions}
                  selectedMonth={selectedMonth}
                  setSelectedMonth={setSelectedMonth}
                  onAddIncome={handleAddIncome}
                  onDeleteIncome={handleDeleteIncome}
                  onAddSnapshot={handleAddSnapshot}
                  onOpenReport={() => setReportOpen(true)}
                />
              )}
            </main>

            <MobileBottomNav
              activeTab={activeTab}
              onSelectTab={(tab) => {
                setActiveTab(tab);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              pendingCount={pendingExpenses.length}
            />
          </div>
        </div>
      )}

      <MobileMenuSheet
        open={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
        user={user}
        syncText={syncText}
        snowEnabled={snowEnabled}
        privacyMode={privacyMode}
        darkMode={Boolean(data.darkMode)}
        onToggleSnow={handleToggleSnow}
        onTogglePrivacy={handleTogglePrivacy}
        onToggleTheme={handleToggleTheme}
        onRefreshNav={handleRefreshNav}
        onOpenReport={() => setReportOpen(true)}
        onOpenAutomation={() => setAutomationOpen(true)}
        onOpenSettings={() => setDataModalOpen(true)}
        onLogout={handleLogout}
      />

      {/* Modals */}
      <MfModal
        open={mfModal.open}
        editing={mfModal.editing}
        preselectCode={mfModal.preselectCode}
        holdings={data.holdings}
        liveNavCache={liveNavCache}
        onClose={() => setMfModal({ open: false, editing: null, preselectCode: '' })}
        onSave={(payload, isEdit) => {
          handleSaveHolding(payload, isEdit, isEdit ? 'Mutual fund updated' : `${payload.name} saved`);
          setMfModal({ open: false, editing: null, preselectCode: '' });
        }}
        toast={toast}
      />

      <FdModal
        open={fdModal.open}
        editing={fdModal.editing}
        onClose={() => setFdModal({ open: false, editing: null })}
        onSave={(payload, isEdit) => {
          handleSaveHolding(
            payload,
            isEdit,
            isEdit ? 'Deposit updated' : `${payload.subtype} added with auto-accrual`
          );
          setFdModal({ open: false, editing: null });
        }}
      />

      <OtherModal
        open={otherModal.open}
        editing={otherModal.editing}
        onClose={() => setOtherModal({ open: false, editing: null })}
        onSave={(payload, isEdit) => {
          handleSaveHolding(payload, isEdit, 'Investment saved');
          setOtherModal({ open: false, editing: null });
        }}
      />

      <DataModal
        open={dataModalOpen}
        user={user}
        useCloudApi={useCloudApi}
        onClose={() => setDataModalOpen(false)}
        onOpenAutomation={() => {
          setDataModalOpen(false);
          setAutomationOpen(true);
        }}
        onOpenReport={() => {
          setDataModalOpen(false);
          setReportOpen(true);
        }}
        onExport={handleExportJson}
        onImport={handleImportJson}
        onClearAll={handleClearAll}
      />

      <MonthlyReportModal
        open={reportOpen}
        onClose={() => setReportOpen(false)}
        selectedMonth={selectedMonth}
        expenses={data.expenses}
        incomes={data.incomes}
        holdings={data.holdings}
        netWorthHistory={data.netWorthHistory || []}
        toast={toast}
      />

      <AutomationModal
        open={automationOpen}
        useCloudApi={useCloudApi}
        onClose={() => setAutomationOpen(false)}
        toast={toast}
      />

      <PromptModal promptState={promptState} onClose={() => setPromptState(null)} />
      <div className="no-print">
        <ToastBox toasts={toasts} />
      </div>
    </>
  );
}
