import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Check, Loader2 } from "lucide-react";
import OnboardingShell from "../../components/onboarding/OnboardingShell";
import { voucherAPI } from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import { GOAL_MAX_CREDITS, goalPriceFromCredits, surveysForCredits } from "../../utils/voucherGoal";
import "../../components/onboarding/onboarding.css";

function VoucherLogo({ src, name }) {
  const [failed, setFailed] = useState(false);
  const showImg = Boolean(src) && !failed;

  if (showImg) {
    return (
      <img
        src={src}
        alt=""
        className="h-10 w-10 shrink-0 rounded-[10px] border border-[#e8ebef] bg-white object-contain object-center p-1"
        onError={() => setFailed(true)}
      />
    );
  }

  return (
    <span
      className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] bg-[#eef2f6] text-sm font-bold text-[#0c1520]"
      aria-hidden="true"
    >
      {(name || "R").charAt(0).toUpperCase()}
    </span>
  );
}

const GoalPicker = () => {
  const navigate = useNavigate();
  const { refreshUser } = useAuth();
  const [rows, setRows] = useState([]);
  const [selected, setSelected] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [discountPercent, setDiscountPercent] = useState(15);

  useEffect(() => {
    let cancel = false;
    Promise.all([
      voucherAPI.getOffers({ all: 1, skipErrorToast: true }),
      voucherAPI.getMyVouchers({ status: "active", limit: 100, skipErrorToast: true }).catch(() => null),
      voucherAPI.getGoal({ skipErrorToast: true }).catch(() => null),
    ])
      .then(([offersRes, mineRes, goalRes]) => {
        const discount = Number(goalRes?.data?.nextDiscountPercent) || 15;
        const data = offersRes.data?.data || offersRes.data;
        const offers = Array.isArray(data) ? data : [];
        const mine = mineRes?.data?.data || mineRes?.data || [];
        const held = new Set(
          (Array.isArray(mine) ? mine : [])
            .filter((row) => {
              const status = row.status || row.voucher?.status;
              const expiresAt = row.expiresAt || row.voucher?.expiresAt;
              if (status && status !== "active") return false;
              if (expiresAt && new Date(expiresAt).getTime() <= Date.now()) return false;
              return true;
            })
            .map((row) => String(row.offer?._id || row.offer || row.offerId || ""))
            .filter(Boolean)
        );
        const next = offers
          .filter((offer) => !offer.status || offer.status === "active")
          .filter((offer) => !held.has(String(offer._id)))
          .map((offer) => {
            const full = Number(offer.creditsRequired) || 0;
            const blocked = full >= GOAL_MAX_CREDITS;
            const goalPrice = blocked ? full : goalPriceFromCredits(full, discount);
            const surveys = surveysForCredits(goalPrice);
            return {
              id: String(offer._id),
              title: offer.title,
              businessName: offer.business?.brandName || offer.business?.name || "",
              logo: offer.business?.logo || offer.business?.logoUrl || "",
              full,
              goalPrice,
              surveys,
              highDifficulty: !blocked && surveys > 10,
              blocked,
            };
          })
          .sort((a, b) => Number(a.blocked) - Number(b.blocked) || a.businessName.localeCompare(b.businessName));
        if (cancel) return;
        setDiscountPercent(discount);
        setRows(next);
        const first = next.find((row) => !row.blocked);
        setSelected(first ? first.id : "");
      })
      .catch(() => {
        if (!cancel) setError("Could not load vouchers.");
      })
      .finally(() => {
        if (!cancel) setLoading(false);
      });
    return () => {
      cancel = true;
    };
  }, []);

  const save = async (event) => {
    event.preventDefault();
    if (!selected) return;
    setSaving(true);
    setError("");
    try {
      await voucherAPI.setGoal(selected, { skipErrorToast: true });
      await refreshUser();
      navigate("/standalone-surveys", {
        replace: true,
        state: { goalJustSet: true, firstSurveyNudge: true, scrollToCatalog: true },
      });
    } catch (err) {
      setError(err.response?.data?.message || "Could not set that goal.");
      setSaving(false);
    }
  };

  return (
    <OnboardingShell footer={false}>
      <div className="onboard-card">
        <h1 className="onboard-title">Pick the voucher you want next</h1>
        <p className="onboard-copy">{discountPercent}% off if you earn the Ruchi Credits within 14 days.</p>
        {loading ? (
          <div className="flex min-h-[20vh] items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-[#0c1520]" />
          </div>
        ) : (
          <form onSubmit={save}>
            <div className="flex flex-col gap-2.5">
              {rows.map((row) => {
                const on = row.id === selected;
                return (
                  <button
                    key={row.id}
                    type="button"
                    className={`flex w-full items-start gap-3 rounded-[18px] border-[1.5px] px-4 py-3.5 text-left disabled:cursor-default disabled:opacity-40 ${
                      on
                        ? "border-[#3399ff] bg-[#f3f8ff] text-[#0c1520]"
                        : "border-[#e4e8ee] bg-white text-[#0c1520]"
                    }`}
                    disabled={row.blocked}
                    aria-pressed={on}
                    onClick={() => setSelected(row.id)}
                  >
                    <VoucherLogo src={row.logo} name={row.businessName} />
                    <span className="min-w-0 flex-1">
                      <strong className="block text-base font-bold text-[#0c1520]">
                        {row.businessName}. {row.title}
                      </strong>
                      {row.blocked ? (
                        <span className="mt-1 block text-[13px] leading-snug text-[#5b6168]">
                          {row.full} Ruchi Credits
                        </span>
                      ) : (
                        <span
                          className={`mt-1 block text-[13px] leading-snug ${
                            on ? "text-[#3d4650]" : "text-[#5b6168]"
                          }`}
                        >
                          <b className={`font-bold ${on ? "text-[#0c1520]" : ""}`}>
                            {row.goalPrice}
                          </b>{" "}
                          instead of {row.full} Ruchi Credits
                        </span>
                      )}
                      {row.blocked ? (
                        <span className="mt-1.5 inline-block rounded-full bg-[#f3f5f7] px-2 py-0.5 text-xs font-semibold text-[#5b6470]">
                          Not available as a goal
                        </span>
                      ) : (
                        <span
                          className={`mt-1 block text-[13px] leading-snug ${
                            on ? "text-[#3d4650]" : "text-[#5b6168]"
                          }`}
                        >
                          About {row.surveys} {row.surveys === 1 ? "survey" : "surveys"}
                        </span>
                      )}
                      {row.highDifficulty ? (
                        <span className="mt-1.5 inline-block rounded-full bg-[#f3f5f7] px-2 py-0.5 text-xs font-semibold text-[#5b6470]">
                          High difficulty
                        </span>
                      ) : null}
                    </span>
                    <span
                      className={`mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-[1.5px] ${
                        on
                          ? "border-[#3399ff] bg-[#3399ff] text-[#0c1520]"
                          : "border-[#c5cad1] bg-white text-transparent"
                      }`}
                      aria-hidden="true"
                    >
                      {on ? <Check size={15} strokeWidth={3} className="text-white" /> : null}
                    </span>
                  </button>
                );
              })}
            </div>
            <ul className="mt-4 list-none p-0">
              <li className="mb-2 text-sm leading-snug text-[#5b6470]">
                Every Ruchi Credit you earn counts towards your goal.
              </li>
              <li className="mb-2 text-sm leading-snug text-[#5b6470]">
                Spending Ruchi Credits elsewhere never takes away from your progress.
              </li>
            </ul>
            {error && <p className="onboard-error">{error}</p>}
            <div className="onboard-actions">
              <button
                type="submit"
                className="home-pill home-pill-lg home-pill-blue"
                disabled={!selected || saving}
              >
                {saving ? "Saving..." : "Make this my goal"}
              </button>
              <button
                type="button"
                className="home-pill home-pill-lg home-pill-ghost"
                disabled={saving}
                onClick={() => navigate("/standalone-surveys", { replace: true })}
              >
                Skip for now
              </button>
            </div>
          </form>
        )}
      </div>
    </OnboardingShell>
  );
};

export default GoalPicker;
