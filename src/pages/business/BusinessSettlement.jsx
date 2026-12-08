import { useCallback, useEffect, useState } from "react";
import { businessAPI } from "../../services/api";

const ISSUE_REASONS = [
  "Wrong amount",
  "Receipt unreadable",
  "Payment not received",
  "Other",
];

const badgeClass = (tone) => {
  if (tone === "green") return "bg-emerald-50 text-emerald-700 border-emerald-200";
  if (tone === "amber") return "bg-amber-50 text-amber-800 border-amber-200";
  if (tone === "blue") return "bg-sky-50 text-sky-800 border-sky-200";
  return "bg-gray-50 text-gray-600 border-gray-200";
};

function Modal({ title, subtitle, children, onClose }) {
  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/40 sm:px-4">
      <div className="bg-white w-full sm:max-w-md sm:rounded-2xl rounded-t-2xl p-5 sm:p-6 shadow-xl max-h-[92vh] overflow-y-auto">
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="min-w-0">
            <h3 className="text-base sm:text-lg font-bold text-gray-900 leading-snug">{title}</h3>
            {subtitle ? (
              <p className="text-sm text-gray-500 mt-1 leading-snug">{subtitle}</p>
            ) : null}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="shrink-0 w-9 h-9 rounded-full text-gray-400 hover:text-gray-700 hover:bg-gray-100 text-lg leading-none"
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

export default function BusinessSettlement() {
  const [tab, setTab] = useState("redemptions");
  const [bsYear, setBsYear] = useState(null);
  const [bsMonth, setBsMonth] = useState(null);
  const [redemptionData, setRedemptionData] = useState(null);
  const [monthly, setMonthly] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedSettlement, setSelectedSettlement] = useState(null);
  const [acceptConfirm, setAcceptConfirm] = useState(null);
  const [issueForm, setIssueForm] = useState(null);
  const [issueDone, setIssueDone] = useState(false);
  const [busy, setBusy] = useState(false);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const params = bsYear && bsMonth ? { bsYear, bsMonth } : {};
      const [redRes, monthlyRes] = await Promise.all([
        businessAPI.getSettlementRedemptions(params),
        businessAPI.getMonthlySettlements(),
      ]);
      const red = redRes.data.data;
      setRedemptionData(red);
      setMonthly(monthlyRes.data.data || []);
      if (!bsYear || !bsMonth) {
        setBsYear(red.bsYear);
        setBsMonth(red.bsMonth);
      }
    } catch (err) {
      setError(err.response?.data?.message || err.message || "Failed to load settlements");
    } finally {
      setLoading(false);
    }
  }, [bsYear, bsMonth]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const onMonthChange = (value) => {
    const [y, m] = String(value).split("-").map(Number);
    setBsYear(y);
    setBsMonth(m);
  };

  const handleAccept = async () => {
    if (!selectedSettlement) return;
    setBusy(true);
    try {
      await businessAPI.acceptSettlement(selectedSettlement.id);
      setAcceptConfirm(selectedSettlement.label || selectedSettlement.title);
      setSelectedSettlement(null);
      await refresh();
    } catch (err) {
      setError(err.response?.data?.message || "Could not accept settlement");
    } finally {
      setBusy(false);
    }
  };

  const handleRaiseIssue = async () => {
    if (!selectedSettlement || !issueForm?.reason) return;
    setBusy(true);
    try {
      await businessAPI.raiseSettlementIssue(selectedSettlement.id, {
        reason: issueForm.reason,
        note: issueForm.note || "",
      });
      setIssueForm(null);
      setSelectedSettlement(null);
      setIssueDone(true);
      await refresh();
    } catch (err) {
      setError(err.response?.data?.message || "Could not raise issue");
    } finally {
      setBusy(false);
    }
  };

  const options = redemptionData?.monthOptions || [];
  const selectValue =
    bsYear && bsMonth
      ? `${bsYear}-${bsMonth}`
      : options[0]
        ? `${options[0].bsYear}-${options[0].bsMonth}`
        : "";

  return (
    <div className="space-y-5 sm:space-y-6">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-gray-900">Settlement</h1>
        <p className="text-sm text-gray-500 mt-1 max-w-2xl">
          Split-cost redemptions and monthly payment records from eRuchi.
        </p>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-1 -mx-1 px-1">
        {[
          { id: "redemptions", label: "Redemptions" },
          { id: "monthly", label: "Monthly Settlements" },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`shrink-0 px-4 py-2 rounded-full text-sm font-medium ${
              tab === item.id
                ? "bg-[#2f6fed] text-white"
                : "bg-white text-gray-600 border border-gray-200"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 text-red-700 text-sm px-4 py-3">
          {error}
        </div>
      )}

      {tab === "redemptions" && (
        <div className="space-y-4">
          <div className="bg-white rounded-2xl border border-gray-100 p-4 space-y-3">
            <label className="block text-sm font-medium text-gray-700">
              Nepali month
              <select
                className="mt-1.5 w-full sm:w-auto min-w-[12rem] border border-gray-200 rounded-xl px-3 py-2.5 text-sm bg-white"
                value={selectValue}
                onChange={(e) => onMonthChange(e.target.value)}
              >
                {options.map((opt) => (
                  <option key={`${opt.bsYear}-${opt.bsMonth}`} value={`${opt.bsYear}-${opt.bsMonth}`}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </label>
            {redemptionData && (
              <div className="flex flex-wrap gap-2">
                <span
                  className={`text-xs font-medium px-2.5 py-1 rounded-full border ${badgeClass(
                    redemptionData.cycleStatus === "ongoing" ? "blue" : "gray"
                  )}`}
                >
                  Cycle: {redemptionData.cycleStatus === "ongoing" ? "Ongoing" : "Completed"}
                </span>
                <span
                  className={`text-xs font-medium px-2.5 py-1 rounded-full border ${badgeClass(
                    redemptionData.paymentStatus === "settled" ? "green" : "amber"
                  )}`}
                >
                  Payment: {redemptionData.paymentStatus === "settled" ? "Settled" : "Unsettled"}
                </span>
                <span className="text-xs font-medium px-2.5 py-1 rounded-full border bg-white text-gray-700 border-gray-200">
                  Total owed: Rs. {redemptionData.totalOwed}
                </span>
              </div>
            )}
          </div>

          {loading && <p className="text-sm text-gray-500">Loading…</p>}

          {!loading && redemptionData?.redemptions?.length === 0 && (
            <div className="bg-white rounded-2xl border border-gray-100 p-6 text-sm text-gray-500">
              No split-cost redemptions in this month.
            </div>
          )}

          <div className="flex flex-col gap-2">
            {(redemptionData?.redemptions || []).map((row) => (
              <div
                key={row.id}
                className="bg-white rounded-2xl border border-gray-100 px-4 py-3.5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-semibold text-gray-900 break-words">{row.title}</p>
                    <p className="text-xs text-gray-500 mt-1">{row.usedAtNepali}</p>
                    <p className="text-xs text-gray-400">{row.usedAtEnglish}</p>
                  </div>
                  <p className="shrink-0 text-sm font-semibold text-gray-900 tabular-nums">
                    Rs. {row.eruchiOwedAmount}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === "monthly" && (
        <div className="space-y-3">
          {loading && <p className="text-sm text-gray-500">Loading…</p>}
          {!loading && monthly.length === 0 && (
            <div className="bg-white rounded-2xl border border-gray-100 p-6 text-sm text-gray-500">
              No settlements published yet.
            </div>
          )}
          {monthly.map((row) => (
            <button
              key={row.id}
              type="button"
              onClick={() => setSelectedSettlement(row)}
              className="w-full text-left bg-white rounded-2xl border border-gray-100 px-4 py-3.5 hover:border-gray-300 transition-colors"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-semibold text-gray-900 break-words">{row.title}</p>
                  <p className="text-xs text-gray-500 mt-1 capitalize">
                    {String(row.status).replace(/_/g, " ")}
                  </p>
                </div>
                <p className="shrink-0 text-sm font-semibold text-gray-900 tabular-nums">
                  Rs. {row.settledAmount}
                </p>
              </div>
            </button>
          ))}
        </div>
      )}

      {selectedSettlement && !issueForm && (
        <Modal
          title={selectedSettlement.title || selectedSettlement.label}
          onClose={() => setSelectedSettlement(null)}
        >
          <div className="space-y-4">
            <div>
              <p className="text-xs uppercase font-semibold text-gray-500">Settled amount</p>
              <p className="text-xl font-bold text-gray-900 tabular-nums">
                Rs. {selectedSettlement.settledAmount}
              </p>
              <p className="text-xs text-gray-400 mt-1">
                System total was Rs. {selectedSettlement.systemAmount}
              </p>
            </div>
            {selectedSettlement.receiptImage && (
              <div>
                <p className="text-xs uppercase font-semibold text-gray-500 mb-2">Receipt</p>
                <img
                  src={selectedSettlement.receiptImage}
                  alt="Settlement receipt"
                  className="w-full rounded-xl border border-gray-100 max-h-64 sm:max-h-72 object-contain bg-gray-50"
                />
              </div>
            )}
            {selectedSettlement.status === "pending_merchant" && (
              <div className="flex flex-col gap-2 pt-1">
                <button
                  type="button"
                  disabled={busy}
                  onClick={handleAccept}
                  className="w-full min-h-[44px] px-4 py-2.5 rounded-xl text-white text-sm font-medium bg-[#2f6fed] disabled:opacity-60"
                >
                  Accept Settlement
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => setIssueForm({ reason: ISSUE_REASONS[0], note: "" })}
                  className="w-full min-h-[44px] px-4 py-2.5 rounded-xl text-sm font-medium border border-gray-200 text-gray-700"
                >
                  Raise Issue
                </button>
              </div>
            )}
            {selectedSettlement.status === "issue_raised" && (
              <p className="text-sm text-amber-700 bg-amber-50 border border-amber-100 rounded-xl px-3 py-2">
                Issue raised: {selectedSettlement.issueReason}
                {selectedSettlement.issueNote ? ` — ${selectedSettlement.issueNote}` : ""}
              </p>
            )}
            {selectedSettlement.status === "accepted" && (
              <p className="text-sm text-emerald-700 bg-emerald-50 border border-emerald-100 rounded-xl px-3 py-2">
                You accepted this settlement.
              </p>
            )}
          </div>
        </Modal>
      )}

      {issueForm && selectedSettlement && (
        <Modal title="Raise an issue" onClose={() => setIssueForm(null)}>
          <div className="space-y-3">
            <label className="block text-sm font-medium text-gray-700">
              Reason
              <select
                className="mt-1 w-full border border-gray-200 rounded-xl px-3 py-2.5 bg-white min-h-[44px]"
                value={issueForm.reason}
                onChange={(e) => setIssueForm((f) => ({ ...f, reason: e.target.value }))}
              >
                {ISSUE_REASONS.map((reason) => (
                  <option key={reason} value={reason}>
                    {reason}
                  </option>
                ))}
              </select>
            </label>
            <label className="block text-sm font-medium text-gray-700">
              Note (optional)
              <textarea
                className="mt-1 w-full border border-gray-200 rounded-xl px-3 py-2"
                rows={3}
                value={issueForm.note}
                onChange={(e) => setIssueForm((f) => ({ ...f, note: e.target.value }))}
              />
            </label>
            <button
              type="button"
              disabled={busy}
              onClick={handleRaiseIssue}
              className="w-full min-h-[44px] px-4 py-2.5 rounded-xl text-white text-sm font-medium bg-[#2f6fed] disabled:opacity-60"
            >
              Submit
            </button>
          </div>
        </Modal>
      )}

      {acceptConfirm && (
        <Modal
          title="Thanks!"
          subtitle={`Please prepare a bill/receipt for the Settlement of ${acceptConfirm}.`}
          onClose={() => setAcceptConfirm(null)}
        >
          <p className="text-sm text-gray-600">
            A representative from eRuchi will come to receive the bill/receipt soon!
          </p>
          <button
            type="button"
            onClick={() => setAcceptConfirm(null)}
            className="mt-4 w-full min-h-[44px] px-4 py-2.5 rounded-xl text-white text-sm font-medium bg-[#2f6fed]"
          >
            Done
          </button>
        </Modal>
      )}

      {issueDone && (
        <Modal title="Your concern has been registered." onClose={() => setIssueDone(false)}>
          <p className="text-sm text-gray-600">A representative will reach out shortly.</p>
          <button
            type="button"
            onClick={() => setIssueDone(false)}
            className="mt-4 w-full min-h-[44px] px-4 py-2.5 rounded-xl text-white text-sm font-medium bg-[#2f6fed]"
          >
            Done
          </button>
        </Modal>
      )}
    </div>
  );
}
