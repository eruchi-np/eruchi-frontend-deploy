import React, { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { adminAPI } from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import { canAdjustCredits } from "../../utils/adminRoles";

const NAVY = "#0f172a";

const formatWhen = (value) => {
  if (!value) return "—";
  return new Date(value).toLocaleString("en-GB", {
    timeZone: "Asia/Kathmandu",
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
};

export default function AdminGoldPayouts() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const canUnlink = canAdjustCredits(user);
  const [rows, setRows] = useState([]);
  const [status, setStatus] = useState("");
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(true);
  const [unlinkKey, setUnlinkKey] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminAPI.getGoldPayouts({
        status: status || undefined,
        q: q || undefined,
        limit: 50,
        skipErrorToast: true,
      });
      setRows(res.data?.data || []);
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to load payouts");
    } finally {
      setLoading(false);
    }
  }, [status, q]);

  useEffect(() => {
    load();
  }, [load]);

  const onUnlink = async (e) => {
    e.preventDefault();
    const key = unlinkKey.replace(/\D/g, "");
    if (key.length !== 10) {
      toast.error("Enter a 10-digit Khalti mobile");
      return;
    }
    if (!window.confirm(`Unlink Khalti ${key} from its eRuchi account?`)) return;
    try {
      await adminAPI.unlinkKhaltiDestination(key, { skipErrorToast: true });
      toast.success("Unlinked");
      setUnlinkKey("");
      await load();
    } catch (err) {
      toast.error(err.response?.data?.message || "Unlink failed");
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 p-4 sm:p-8">
      <div className="mx-auto max-w-6xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <button type="button" onClick={() => navigate("/admin")} className="text-sm text-slate-500 hover:text-slate-800">
              ← Admin
            </button>
            <h1 className="text-2xl font-bold text-slate-900">Gold payouts</h1>
            <p className="text-sm text-slate-500">Khalti cashout / top-up loads</p>
          </div>
          <button
            type="button"
            onClick={load}
            className="rounded-xl border-2 px-4 py-2 text-sm font-medium"
            style={{ borderColor: NAVY, color: NAVY }}
          >
            Refresh
          </button>
        </div>

        <div className="flex flex-wrap gap-3 rounded-2xl border border-slate-200 bg-white p-4">
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
          >
            <option value="">All statuses</option>
            <option value="processing">Processing</option>
            <option value="success">Success</option>
            <option value="failed_refunded">Failed (refunded)</option>
          </select>
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search reference or phone digits"
            className="min-w-[200px] flex-1 rounded-lg border border-slate-200 px-3 py-2 text-sm"
          />
          <button type="button" onClick={load} className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white">
            Search
          </button>
        </div>

        {canUnlink && (
          <form onSubmit={onUnlink} className="flex flex-wrap items-end gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4">
            <label className="text-sm font-medium text-slate-800">
              Unlink Khalti number
              <input
                value={unlinkKey}
                onChange={(e) => setUnlinkKey(e.target.value)}
                placeholder="98XXXXXXXX"
                className="mt-1 block w-48 rounded-lg border border-slate-200 px-3 py-2 text-sm"
              />
            </label>
            <button type="submit" className="rounded-lg bg-amber-700 px-4 py-2 text-sm font-medium text-white">
              Unlink
            </button>
          </form>
        )}

        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
          {loading ? (
            <p className="p-6 text-sm text-slate-500">Loading…</p>
          ) : rows.length === 0 ? (
            <p className="p-6 text-sm text-slate-500">No payouts yet.</p>
          ) : (
            <table className="min-w-full text-left text-sm">
              <thead className="border-b border-slate-100 bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-3 py-2">When (NPT)</th>
                  <th className="px-3 py-2">User</th>
                  <th className="px-3 py-2">Kind</th>
                  <th className="px-3 py-2">Rs</th>
                  <th className="px-3 py-2">Gold</th>
                  <th className="px-3 py-2">Destination</th>
                  <th className="px-3 py-2">Status</th>
                  <th className="px-3 py-2">Reference</th>
                  <th className="px-3 py-2">Error</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row._id} className="border-b border-slate-50 align-top">
                    <td className="px-3 py-2 whitespace-nowrap text-slate-600">{formatWhen(row.createdAt)}</td>
                    <td className="px-3 py-2">
                      <div className="font-medium text-slate-900">
                        {[row.user?.firstName, row.user?.lastName].filter(Boolean).join(" ") || "—"}
                      </div>
                      <div className="text-xs text-slate-500">{row.user?.email}</div>
                    </td>
                    <td className="px-3 py-2">{row.goldKind}</td>
                    <td className="px-3 py-2">{row.payoutRupees}</td>
                    <td className="px-3 py-2">{row.goldCost}</td>
                    <td className="px-3 py-2 font-mono text-xs">{row.destinationDisplay || row.destinationKey}</td>
                    <td className="px-3 py-2">
                      <span
                        className={
                          row.status === "success"
                            ? "text-emerald-700"
                            : row.status === "processing"
                              ? "text-amber-700"
                              : "text-red-700"
                        }
                      >
                        {row.status}
                      </span>
                    </td>
                    <td className="px-3 py-2 font-mono text-xs break-all">{row.reference}</td>
                    <td className="px-3 py-2 text-xs text-slate-500 max-w-[180px]">
                      {row.lastErrorCode || row.lastErrorDetail
                        ? `${row.lastErrorCode || ""} ${row.lastErrorDetail || ""}`.trim()
                        : "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
