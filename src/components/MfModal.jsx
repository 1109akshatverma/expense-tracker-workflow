import { useEffect, useState } from 'react';
import { ListPlus, Plus, SlidersHorizontal, Trash2, X } from 'lucide-react';
import {
  ALLOWED_FUNDS,
  calcUnitsForPurchase,
  fmtINR,
  fmtNav,
  getTodayIsoLocal,
  summarizeEntries
} from '../lib/finance.js';

const CUSTOM_FUND_VALUE = '__custom__';

export default function MfModal({ open, editing, preselectCode, holdings, liveNavCache, onClose, onSave, toast }) {
  const [schemeCode, setSchemeCode] = useState('');
  const [customName, setCustomName] = useState('');
  const [platform, setPlatform] = useState('Zerodha Coin');
  const [currentNav, setCurrentNav] = useState('');
  const [mode, setMode] = useState('entries'); // 'entries' | 'manual'
  const [stampDuty, setStampDuty] = useState(true);
  const [entries, setEntries] = useState([]);

  // Draft entry inputs
  const [entryDate, setEntryDate] = useState(getTodayIsoLocal());
  const [entryType, setEntryType] = useState('SIP');
  const [entryAmount, setEntryAmount] = useState('');
  const [entryNav, setEntryNav] = useState('');

  // Manual summary inputs
  const [units, setUnits] = useState('');
  const [invested, setInvested] = useState('');
  const [sip, setSip] = useState('0');

  useEffect(() => {
    if (!open) return;
    if (editing) {
      const isBuiltIn = ALLOWED_FUNDS.some(f => f.schemeCode === editing.schemeCode);
      if (isBuiltIn && !editing.isCustom) {
        setSchemeCode(editing.schemeCode || '');
        setCustomName('');
      } else {
        setSchemeCode(CUSTOM_FUND_VALUE);
        setCustomName(editing.name || '');
      }
      setPlatform(editing.platform || 'Zerodha Coin');
      setCurrentNav(editing.nav ? String(editing.nav) : '');
      setUnits(editing.units ? String(editing.units) : '');
      setInvested(editing.invested ? String(editing.invested) : '');
      setSip(String(editing.sip || 0));
      setEntryDate(getTodayIsoLocal());
      setEntryType('SIP');
      setEntryAmount(editing.sip > 0 ? String(editing.sip) : '');
      setEntryNav('');
      setStampDuty(editing.includeStampDuty !== false);
      if (Array.isArray(editing.entries) && editing.entries.length > 0) {
        setEntries(editing.entries.map(e => ({ ...e })));
        setMode('entries');
      } else {
        setEntries([]);
        setMode('manual');
      }
    } else {
      const code = preselectCode || '';
      setSchemeCode(code);
      setCustomName('');
      setPlatform('Zerodha Coin');
      const existing = code ? holdings.find(h => h.type === 'mf' && h.schemeCode === code) : null;
      const cached = code ? liveNavCache[code] : null;
      setCurrentNav(existing?.nav ? String(existing.nav) : cached?.nav ? String(cached.nav) : '');
      setEntries([]);
      setEntryDate(getTodayIsoLocal());
      setEntryType('SIP');
      setEntryAmount('');
      setEntryNav('');
      setUnits('');
      setInvested('');
      setSip('0');
      setStampDuty(true);
      setMode('entries');
    }
  }, [open, editing, preselectCode, holdings, liveNavCache]);

  if (!open) return null;

  const isCustomSelected = schemeCode === CUSTOM_FUND_VALUE;
  const selectedFund = isCustomSelected ? null : ALLOWED_FUNDS.find(f => f.schemeCode === schemeCode);
  const displayFundName = isCustomSelected
    ? customName.trim() || 'Other Mutual Fund'
    : selectedFund
      ? selectedFund.name
      : 'Choose a fund above';
  const previewUnits = calcUnitsForPurchase(entryAmount, entryNav, entryDate, stampDuty);
  const numCurNav = Number(currentNav) || 0;
  const ledgerSummary = summarizeEntries(entries, numCurNav);
  const sortedEntries = [...entries].sort((a, b) => (b.date || '').localeCompare(a.date || ''));

  const manualUnits = Number(units) || 0;
  const manualInvested = Number(invested) || 0;
  const manualAvgNav = manualUnits > 0 && manualInvested > 0 ? manualInvested / manualUnits : 0;
  const manualRefNav = numCurNav > 0 ? numCurNav : manualAvgNav;
  const manualVal = manualUnits * manualRefNav;
  const manualPnl = manualVal - manualInvested;

  function handleFundChange(newCode) {
    setSchemeCode(newCode);
    if (newCode === CUSTOM_FUND_VALUE) {
      return;
    }
    if (!currentNav && newCode) {
      const existing = holdings.find(h => h.type === 'mf' && h.schemeCode === newCode);
      if (existing?.nav) setCurrentNav(String(existing.nav));
      else if (liveNavCache[newCode]) setCurrentNav(String(liveNavCache[newCode].nav));
    }
  }

  function handleAddEntry() {
    const amt = Number(entryAmount) || 0;
    const nav = Number(entryNav) || 0;
    if (amt <= 0) return toast('Enter the amount you invested', 'err');
    if (nav <= 0) return toast('Enter the NAV at the time you invested', 'err');

    const u = calcUnitsForPurchase(amt, nav, entryDate, stampDuty);
    setEntries(prev => [
      ...prev,
      {
        id: 'tx-' + Date.now() + '-' + Math.floor(Math.random() * 1000),
        date: entryDate || getTodayIsoLocal(),
        type: entryType === 'Lumpsum' ? 'Lumpsum' : 'SIP',
        amount: amt,
        nav,
        units: u
      }
    ]);
    setEntryAmount('');
    setEntryNav('');
    toast(`${entryType} entry added (${u.toFixed(4)} units)`);
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (!isCustomSelected && !selectedFund) {
      return toast('Please select a mutual fund from the list', 'err');
    }
    const resolvedName = isCustomSelected ? customName.trim() : selectedFund.name;
    if (isCustomSelected && !resolvedName) {
      return toast('Please enter the mutual fund name', 'err');
    }
    const resolvedCode = isCustomSelected
      ? (editing && (editing.isCustom || !ALLOWED_FUNDS.some(f => f.schemeCode === editing.schemeCode))
          ? editing.schemeCode
          : 'custom-' + Date.now())
      : selectedFund.schemeCode;
    const cleanPlatform = platform.trim() || 'Zerodha Coin';

    if (mode === 'entries') {
      let nextEntries = entries;
      const pendingAmt = Number(entryAmount) || 0;
      const pendingNav = Number(entryNav) || 0;
      if (pendingAmt > 0 && pendingNav > 0) {
        const u = calcUnitsForPurchase(pendingAmt, pendingNav, entryDate, stampDuty);
        nextEntries = [
          ...entries,
          {
            id: 'tx-' + Date.now() + '-' + Math.floor(Math.random() * 1000),
            date: entryDate || getTodayIsoLocal(),
            type: entryType === 'Lumpsum' ? 'Lumpsum' : 'SIP',
            amount: pendingAmt,
            nav: pendingNav,
            units: u
          }
        ];
      }
      if (nextEntries.length === 0) {
        return toast('Add at least one SIP / purchase entry (Amount & NAV at that time)', 'err');
      }
      const s = summarizeEntries(nextEntries, numCurNav);
      const finalNav = numCurNav > 0 ? numCurNav : s.avgNav;
      const finalSummary = summarizeEntries(nextEntries, finalNav);
      const latestSip = [...nextEntries]
        .filter(en => en.type === 'SIP')
        .sort((a, b) => (b.date || '').localeCompare(a.date || ''))[0];

      onSave(
        {
          id: editing?.id || 'h-' + Date.now(),
          type: 'mf',
          calcMode: 'entries',
          isCustom: isCustomSelected,
          includeStampDuty: stampDuty,
          entries: nextEntries,
          schemeCode: resolvedCode,
          name: resolvedName,
          platform: cleanPlatform,
          units: finalSummary.totalUnits,
          invested: finalSummary.totalInvested,
          nav: finalNav,
          navDate: getTodayIsoLocal(),
          navSource: 'manual',
          sip: latestSip ? Number(latestSip.amount) || 0 : 0,
          xirr: finalSummary.xirr,
          installmentsCount: nextEntries.length
        },
        Boolean(editing)
      );
    } else {
      if (manualUnits <= 0 || manualInvested <= 0) {
        return toast('Enter valid Units Held and Total Invested', 'err');
      }
      const finalNav = numCurNav > 0 ? numCurNav : manualAvgNav;
      onSave(
        {
          id: editing?.id || 'h-' + Date.now(),
          type: 'mf',
          calcMode: 'manual',
          isCustom: isCustomSelected,
          schemeCode: resolvedCode,
          name: resolvedName,
          platform: cleanPlatform,
          units: manualUnits,
          invested: manualInvested,
          nav: finalNav,
          navDate: getTodayIsoLocal(),
          navSource: 'manual',
          sip: Number(sip) || 0
        },
        Boolean(editing)
      );
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/60 backdrop-blur-md p-0 sm:p-4">
      <div className="frost-modal sheet-slide-up rounded-t-3xl sm:rounded-3xl max-w-xl w-full p-5 sm:p-6 pb-[calc(1.5rem+env(safe-area-inset-bottom,0px))] sm:pb-6 max-h-[92vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="font-bold text-base">{editing ? 'Edit Mutual Fund' : 'Add Mutual Fund'}</h3>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Enter the amount &amp; exact NAV when you invested — no auto-overwrite
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close mutual fund modal"
            className="p-2.5 sm:p-1.5 rounded-xl sm:rounded-lg text-slate-400 hover:bg-sky-100/80 dark:hover:bg-slate-800 shrink-0"
          >
            <X className="w-5 h-5 sm:w-4 sm:h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
            <div className="sm:col-span-8">
              <label htmlFor="mfFundSelect" className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                Select Mutual Fund (Direct Plan - Growth) *
              </label>
              <select
                id="mfFundSelect"
                required
                value={schemeCode}
                onChange={e => handleFundChange(e.target.value)}
                className="w-full rounded-xl winter-input px-3.5 py-2.5 text-sm font-medium"
              >
                <option value="">-- Choose a mutual fund --</option>
                {ALLOWED_FUNDS.map(f => (
                  <option key={f.schemeCode} value={f.schemeCode}>
                    {f.name}
                  </option>
                ))}
                <option value={CUSTOM_FUND_VALUE}>+ Other Mutual Fund (Enter Name)</option>
              </select>
            </div>
            <div className="sm:col-span-4">
              <label htmlFor="mfPlatform" className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                App / Platform
              </label>
              <input
                id="mfPlatform"
                type="text"
                value={platform}
                onChange={e => setPlatform(e.target.value)}
                placeholder="Zerodha Coin"
                className="w-full rounded-xl winter-input px-3.5 py-2.5 text-sm"
              />
            </div>
          </div>

          {isCustomSelected && (
            <div>
              <label htmlFor="mfCustomName" className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                Mutual Fund Name *
              </label>
              <input
                id="mfCustomName"
                type="text"
                required
                value={customName}
                onChange={e => setCustomName(e.target.value)}
                placeholder="e.g., Parag Parikh Flexi Cap Fund Direct Growth"
                className="w-full rounded-xl winter-input px-3.5 py-2.5 text-sm font-medium"
              />
            </div>
          )}

          <div className="rounded-2xl bg-sky-50/85 dark:bg-sky-950/45 border border-sky-200/80 dark:border-sky-800/60 p-3.5 flex flex-wrap items-center justify-between gap-3">
            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold text-sky-950 dark:text-sky-100 truncate">
                {displayFundName}
              </p>
              <p className="text-[11px] text-sky-700/80 dark:text-sky-300/80 mt-0.5">
                {isCustomSelected
                  ? 'Custom mutual fund • Enter your exact buy & current NAV'
                  : selectedFund
                    ? 'Enter your exact buy NAV below • Current NAV is editable'
                    : 'Optional: enter current NAV to see value today'}
              </p>
            </div>
            <div className="text-right shrink-0">
              <label htmlFor="mfNavInput" className="block text-[10px] text-sky-600 dark:text-sky-400 font-semibold uppercase tracking-wide mb-0.5">
                Current NAV (₹)
              </label>
              <input
                id="mfNavInput"
                type="number"
                min="0.0001"
                step="any"
                value={currentNav}
                onChange={e => setCurrentNav(e.target.value)}
                placeholder="e.g., 59.57"
                className="w-28 rounded-lg winter-input px-2.5 py-1.5 text-sm font-bold text-right tabular"
              />
            </div>
          </div>

          {/* Mode Toggle */}
          <div className="grid grid-cols-2 gap-1.5 p-1 bg-sky-100/75 dark:bg-slate-800/80 rounded-xl border border-sky-200/60 dark:border-slate-700/60">
            <button
              type="button"
              onClick={() => setMode('entries')}
              className={`py-2 rounded-lg text-xs font-semibold transition-all flex items-center justify-center gap-1.5 ${
                mode === 'entries'
                  ? 'bg-white dark:bg-slate-900 text-sky-900 dark:text-white shadow-sm'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              <ListPlus className="w-3.5 h-3.5" />
              SIP / Purchase Entries
            </button>
            <button
              type="button"
              onClick={() => setMode('manual')}
              className={`py-2 rounded-lg text-xs font-semibold transition-all flex items-center justify-center gap-1.5 ${
                mode === 'manual'
                  ? 'bg-white dark:bg-slate-900 text-sky-900 dark:text-white shadow-sm'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              Quick Summary (Totals)
            </button>
          </div>

          {mode === 'entries' ? (
            <div className="space-y-3.5">
              <div className="rounded-2xl bg-white/75 dark:bg-slate-900/65 border border-sky-200/80 dark:border-slate-700/70 p-3.5 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-bold text-slate-800 dark:text-slate-100">Record a SIP / Purchase</p>
                  <span className="text-[11px] font-semibold text-sky-700 dark:text-sky-300 tabular">
                    {previewUnits.toFixed(4)} units
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-12 gap-2.5">
                  <div className="sm:col-span-4">
                    <label htmlFor="mfEntryDate" className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
                      Investment Date
                    </label>
                    <input
                      id="mfEntryDate"
                      type="date"
                      value={entryDate}
                      onChange={e => setEntryDate(e.target.value)}
                      className="w-full rounded-xl winter-input px-2.5 py-2 text-xs sm:text-sm"
                    />
                  </div>
                  <div className="sm:col-span-3">
                    <label htmlFor="mfEntryType" className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
                      Type
                    </label>
                    <select
                      id="mfEntryType"
                      value={entryType}
                      onChange={e => setEntryType(e.target.value)}
                      className="w-full rounded-xl winter-input px-2 py-2 text-xs sm:text-sm"
                    >
                      <option value="SIP">Monthly SIP</option>
                      <option value="Lumpsum">Lumpsum</option>
                    </select>
                  </div>
                  <div className="sm:col-span-5">
                    <label htmlFor="mfEntryAmount" className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
                      Amount Invested (₹)
                    </label>
                    <input
                      id="mfEntryAmount"
                      type="number"
                      min="0"
                      step="any"
                      value={entryAmount}
                      onChange={e => setEntryAmount(e.target.value)}
                      placeholder="e.g., 10000"
                      className="w-full rounded-xl winter-input px-3 py-2 text-sm tabular"
                    />
                  </div>
                  <div className="sm:col-span-7">
                    <label htmlFor="mfEntryNav" className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
                      NAV at That Time (₹)
                    </label>
                    <input
                      id="mfEntryNav"
                      type="number"
                      min="0.0001"
                      step="any"
                      value={entryNav}
                      onChange={e => setEntryNav(e.target.value)}
                      placeholder="Allotment NAV from Coin (e.g., 58.25)"
                      className="w-full rounded-xl winter-input px-3 py-2 text-sm tabular"
                    />
                  </div>
                  <div className="sm:col-span-5 flex items-end">
                    <button
                      type="button"
                      onClick={handleAddEntry}
                      className="w-full py-2 px-3 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs sm:text-sm font-semibold shadow-sm transition-colors flex items-center justify-center gap-1"
                    >
                      <Plus className="w-4 h-4" /> Add Entry
                    </button>
                  </div>
                </div>

                <label className="flex items-center gap-2 text-[11px] text-slate-600 dark:text-slate-300 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={stampDuty}
                    onChange={e => setStampDuty(e.target.checked)}
                    className="rounded border-sky-300 text-sky-600 focus:ring-sky-500"
                  />
                  <span>Deduct 0.005% SEBI stamp duty (matches Zerodha Coin exact units)</span>
                </label>
              </div>

              {sortedEntries.length > 0 && (
                <div className="max-h-44 overflow-y-auto rounded-2xl border border-sky-200/70 dark:border-slate-700/70 bg-white/80 dark:bg-slate-950/60">
                  <table className="w-full text-[11px] tabular">
                    <thead className="sticky top-0 bg-sky-50/95 dark:bg-slate-900/95 text-slate-500 dark:text-slate-400 border-b border-sky-100 dark:border-slate-800">
                      <tr>
                        <th className="text-left py-2 px-2.5 font-semibold">Date</th>
                        <th className="text-left py-2 px-2 font-semibold">Type</th>
                        <th className="text-right py-2 px-2 font-semibold">Invested</th>
                        <th className="text-right py-2 px-2 font-semibold">Buy NAV</th>
                        <th className="text-right py-2 px-2 font-semibold">Units</th>
                        <th className="w-7" />
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-sky-100/70 dark:divide-slate-800/70">
                      {sortedEntries.map(en => (
                        <tr key={en.id} className="hover:bg-sky-50/70 dark:hover:bg-slate-800/40">
                          <td className="py-1.5 px-2.5 whitespace-nowrap text-slate-700 dark:text-slate-200">{en.date}</td>
                          <td className="py-1.5 px-2 whitespace-nowrap">
                            <span
                              className={`text-[10px] font-semibold px-1.5 py-0.5 rounded ${
                                en.type === 'Lumpsum'
                                  ? 'bg-amber-100/80 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300'
                                  : 'bg-sky-100/80 dark:bg-sky-950/60 text-sky-800 dark:text-sky-200'
                              }`}
                            >
                              {en.type}
                            </span>
                          </td>
                          <td className="py-1.5 px-2 text-right font-medium">{fmtINR(en.amount)}</td>
                          <td className="py-1.5 px-2 text-right text-slate-600 dark:text-slate-300">{fmtNav(en.nav)}</td>
                          <td className="py-1.5 px-2 text-right font-semibold text-sky-700 dark:text-sky-300">
                            {Number(en.units).toFixed(4)}
                          </td>
                          <td className="py-1.5 px-1 text-right">
                            <button
                              type="button"
                              onClick={() => setEntries(prev => prev.filter(x => x.id !== en.id))}
                              aria-label="Remove entry"
                              className="p-1 text-slate-400 hover:text-rose-600"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              <div className="rounded-2xl bg-gradient-to-br from-emerald-50/85 via-white/80 to-sky-50/85 dark:from-emerald-950/35 dark:via-slate-900/70 dark:to-sky-950/40 border border-emerald-200/80 dark:border-emerald-800/50 p-4 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
                      {entries.length === 0
                        ? 'Add a SIP or lumpsum entry above'
                        : numCurNav > 0
                          ? `${entries.length} entr${entries.length === 1 ? 'y' : 'ies'} • Valued at Current NAV ${fmtNav(ledgerSummary.refNav)}`
                          : `${entries.length} entr${entries.length === 1 ? 'y' : 'ies'} • Cost basis (enter Current NAV above for P&L)`}
                    </p>
                    <p className="tabular text-2xl font-extrabold text-slate-900 dark:text-white mt-0.5">
                      {fmtINR(ledgerSummary.currentVal)}
                    </p>
                  </div>
                  {entries.length > 0 && numCurNav > 0 && ledgerSummary.xirr !== null && Number.isFinite(ledgerSummary.xirr) && (
                    <span className="ny-badge text-[11px] font-bold px-2.5 py-1 rounded-full tabular shrink-0">
                      XIRR {ledgerSummary.xirr >= 0 ? '+' : ''}
                      {ledgerSummary.xirr.toFixed(1)}%
                    </span>
                  )}
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-2.5 border-t border-emerald-200/60 dark:border-slate-700/60 text-xs tabular">
                  <div>
                    <p className="text-slate-500 dark:text-slate-400">Invested</p>
                    <p className="font-bold text-slate-800 dark:text-slate-100 mt-0.5">
                      {fmtINR(ledgerSummary.totalInvested)}
                    </p>
                  </div>
                  <div>
                    <p className="text-slate-500 dark:text-slate-400">Total Units</p>
                    <p className="font-bold text-slate-800 dark:text-slate-100 mt-0.5">
                      {ledgerSummary.totalUnits.toFixed(4)}
                    </p>
                  </div>
                  <div>
                    <p className="text-slate-500 dark:text-slate-400">Avg Buy NAV</p>
                    <p className="font-bold text-slate-800 dark:text-slate-100 mt-0.5">
                      {fmtNav(ledgerSummary.avgNav)}
                    </p>
                  </div>
                  <div className="sm:text-right">
                    <p className="text-slate-500 dark:text-slate-400">P&amp;L</p>
                    <p
                      className={`font-bold mt-0.5 ${
                        entries.length === 0
                          ? 'text-slate-500'
                          : ledgerSummary.pnl >= 0
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : 'text-rose-600 dark:text-rose-400'
                      }`}
                    >
                      {entries.length === 0
                        ? '₹0'
                        : `${ledgerSummary.pnl >= 0 ? '+' : ''}${fmtINR(ledgerSummary.pnl)} (${ledgerSummary.pnl >= 0 ? '+' : ''}${ledgerSummary.pnlPct.toFixed(1)}%)`}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-3.5">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="mfUnits" className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    Total Units Held *
                  </label>
                  <input
                    id="mfUnits"
                    type="number"
                    min="0.0001"
                    step="any"
                    required
                    value={units}
                    onChange={e => setUnits(e.target.value)}
                    placeholder="e.g., 1250.50"
                    className="w-full rounded-xl winter-input px-3.5 py-2 text-sm tabular"
                  />
                </div>
                <div>
                  <label htmlFor="mfInvested" className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    Total Invested (₹) *
                  </label>
                  <input
                    id="mfInvested"
                    type="number"
                    min="1"
                    step="any"
                    required
                    value={invested}
                    onChange={e => setInvested(e.target.value)}
                    placeholder="e.g., 100000"
                    className="w-full rounded-xl winter-input px-3.5 py-2 text-sm tabular"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="mfSip" className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    Monthly SIP (₹, optional)
                  </label>
                  <input
                    id="mfSip"
                    type="number"
                    min="0"
                    step="any"
                    value={sip}
                    onChange={e => setSip(e.target.value)}
                    className="w-full rounded-xl winter-input px-3.5 py-2 text-sm tabular"
                  />
                </div>
                <div className="rounded-xl bg-sky-50/70 dark:bg-slate-800/70 border border-sky-200/60 dark:border-slate-700/60 px-3.5 py-2 flex flex-col justify-center text-xs tabular">
                  <span className="text-[10px] text-slate-400">Avg Buy NAV</span>
                  <span className="font-bold text-slate-800 dark:text-slate-100">{fmtNav(manualAvgNav)}</span>
                </div>
              </div>
              <div className="rounded-xl bg-sky-50/70 dark:bg-slate-800/70 border border-sky-200/60 dark:border-slate-700/60 px-3.5 py-2.5 flex items-center justify-between text-xs tabular">
                <span className="text-slate-500 dark:text-slate-400">Calculated Value (using Current NAV above):</span>
                <span className="font-bold text-slate-900 dark:text-white">
                  {manualVal > 0 && manualInvested > 0
                    ? `${fmtINR(manualVal)} (${manualPnl >= 0 ? '+' : ''}${fmtINR(manualPnl)} / ${((manualPnl / manualInvested) * 100).toFixed(1)}%)`
                    : fmtINR(manualVal)}
                </span>
              </div>
            </div>
          )}

          <div className="flex justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-500 hover:bg-sky-100/70 dark:hover:bg-slate-800"
            >
              Cancel
            </button>
            <button type="submit" className="px-5 py-2.5 rounded-xl btn-winter-primary text-white text-xs font-semibold">
              Save Mutual Fund
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
