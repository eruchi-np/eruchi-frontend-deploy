import { useEffect, useMemo, useState } from 'react';
import { adminAPI } from '../../../services/api';
import { NAVY } from './businessShared.js';

function Shell({ children, onClose, title, subtitle }) {
  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/40 sm:px-4">
      <div className="bg-white w-full sm:max-w-md sm:rounded-2xl rounded-t-2xl p-5 sm:p-6 shadow-xl max-h-[92vh] overflow-y-auto">
        <div className="flex items-start justify-between gap-3 mb-4">
          <div className="min-w-0">
            <h3 className="text-base sm:text-lg font-bold text-gray-900 leading-snug">{title}</h3>
            {subtitle ? <p className="text-xs text-gray-500 mt-0.5 break-words">{subtitle}</p> : null}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="shrink-0 w-9 h-9 rounded-full text-gray-400 hover:text-gray-700 hover:bg-gray-100"
            aria-label="Close"
          >
            ✕
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function SettleSettlementModal({
  business,
  openMonths,
  initialMonth,
  onClose,
  onSaved,
}) {
  const defaults = useMemo(() => {
    const match =
      openMonths.find(
        (m) => m.bsYear === initialMonth?.bsYear && m.bsMonth === initialMonth?.bsMonth
      ) || openMonths[0];
    return match || null;
  }, [openMonths, initialMonth]);

  const [bsYear, setBsYear] = useState(defaults?.bsYear || '');
  const [bsMonth, setBsMonth] = useState(defaults?.bsMonth || '');
  const [settledAmount, setSettledAmount] = useState(
    defaults?.systemAmount != null ? String(defaults.systemAmount) : ''
  );
  const [receipt, setReceipt] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!defaults) return;
    setBsYear(defaults.bsYear);
    setBsMonth(defaults.bsMonth);
    setSettledAmount(String(defaults.systemAmount));
  }, [defaults]);

  const selected = openMonths.find((m) => m.bsYear === Number(bsYear) && m.bsMonth === Number(bsMonth));
  const systemAmount = selected?.systemAmount ?? defaults?.systemAmount ?? 0;
  const mismatch =
    settledAmount !== '' &&
    Number.isFinite(Number(settledAmount)) &&
    Number(settledAmount) !== Number(systemAmount);

  const onMonthPick = (value) => {
    const [y, m] = String(value).split('-').map(Number);
    const row = openMonths.find((o) => o.bsYear === y && o.bsMonth === m);
    setBsYear(y);
    setBsMonth(m);
    if (row) setSettledAmount(String(row.systemAmount));
  };

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    if (!receipt) {
      setError('Receipt image is required');
      return;
    }
    setBusy(true);
    try {
      const form = new FormData();
      form.append('bsYear', String(bsYear));
      form.append('bsMonth', String(bsMonth));
      form.append('settledAmount', String(settledAmount));
      form.append('receipt', receipt);
      await adminAPI.createBusinessSettlement(business._id, form);
      onSaved?.();
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not publish settlement');
    } finally {
      setBusy(false);
    }
  };

  if (!openMonths.length) {
    return (
      <Shell onClose={onClose} title="Confirm Settled">
        <p className="text-sm text-gray-600">No open settlements for this business.</p>
        <button
          type="button"
          onClick={onClose}
          className="mt-4 min-h-[44px] text-sm font-medium text-gray-700"
        >
          Close
        </button>
      </Shell>
    );
  }

  return (
    <Shell
      onClose={onClose}
      title="Confirm Settled"
      subtitle={business.brandName || business.name}
    >
      <form onSubmit={submit} className="flex flex-col gap-3.5">
        <label className="block text-xs font-semibold text-gray-600 uppercase">
          Month
          <select
            className="mt-1 w-full border border-gray-200 rounded-xl px-3 py-2.5 bg-white text-sm font-normal normal-case text-gray-900 min-h-[44px]"
            value={`${bsYear}-${bsMonth}`}
            onChange={(e) => onMonthPick(e.target.value)}
          >
            {openMonths.map((m) => (
              <option key={`${m.bsYear}-${m.bsMonth}`} value={`${m.bsYear}-${m.bsMonth}`}>
                {m.label} — Rs. {m.systemAmount}
              </option>
            ))}
          </select>
        </label>

        <label className="block text-xs font-semibold text-gray-600 uppercase">
          Settled Amount (Rs.)
          <input
            type="number"
            min="1"
            required
            value={settledAmount}
            onChange={(e) => setSettledAmount(e.target.value)}
            className="mt-1 w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm font-normal normal-case text-gray-900 min-h-[44px]"
          />
        </label>
        {mismatch && (
          <p className="text-sm font-medium text-amber-700">Amount Mismatch</p>
        )}

        <label className="block text-xs font-semibold text-gray-600 uppercase">
          Receipt *
          <input
            type="file"
            accept="image/*"
            required
            className="mt-1 block w-full text-sm font-normal normal-case"
            onChange={(e) => setReceipt(e.target.files?.[0] || null)}
          />
        </label>

        {error && <p className="text-sm text-red-600">{error}</p>}

        <button
          type="submit"
          disabled={busy}
          className="mt-1 min-h-[44px] px-4 py-2.5 rounded-xl text-white text-sm font-medium disabled:opacity-60"
          style={{ backgroundColor: NAVY }}
        >
          {busy ? 'Publishing…' : 'Confirm Settled'}
        </button>
      </form>
    </Shell>
  );
}

export function ResolveIssueModal({ business, issue, onClose, onResolved }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const resolve = async (action) => {
    setBusy(true);
    setError('');
    try {
      const { data } = await adminAPI.resolveBusinessSettlementIssue(
        business._id,
        issue.settlementId,
        { action }
      );
      onResolved?.(data.data, action);
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not resolve issue');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Shell
      onClose={onClose}
      title="What to do about this issue?"
      subtitle={`${business.brandName || business.name} · ${issue.label}`}
    >
      <p className="text-sm text-gray-600 mb-1">
        Issue raised for Settlement of {issue.label}
      </p>
      {issue.issueReason && (
        <p className="text-sm text-gray-800 mb-4">
          <span className="font-medium">{issue.issueReason}</span>
          {issue.issueNote ? ` — ${issue.issueNote}` : ''}
        </p>
      )}
      <div className="flex flex-col gap-2">
        <button
          type="button"
          disabled={busy}
          onClick={() => resolve('same_receipt')}
          className="min-h-[44px] px-4 py-2.5 rounded-xl text-white text-sm font-medium disabled:opacity-60"
          style={{ backgroundColor: NAVY }}
        >
          Settled, same receipt
        </button>
        <button
          type="button"
          disabled={busy}
          onClick={() => resolve('new_receipt')}
          className="min-h-[44px] px-4 py-2.5 rounded-xl text-sm font-medium border border-gray-200 text-gray-800 disabled:opacity-60"
        >
          New receipt entry
        </button>
      </div>
      {error && <p className="text-sm text-red-600 mt-3">{error}</p>}
    </Shell>
  );
}
