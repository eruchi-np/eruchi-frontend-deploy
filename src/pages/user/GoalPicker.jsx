import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Check, Loader2 } from "lucide-react";
import OnboardingShell from "../../components/onboarding/OnboardingShell";
import { userAPI, voucherAPI } from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import { ONBOARD_CARD, ONBOARD_KICKER, ONBOARD_COPY, ONBOARD_ERROR, ONBOARD_ACTIONS, ONBOARD_FORM, ONBOARD_LABEL, ONBOARD_INPUT, ONBOARD_INPUT_ERR, TITLE, TAB_ON, TAB_OFF } from "../../components/onboarding/onboardingStyles";
import { HOME_PILL_LG, HOME_PILL_BLUE, HOME_PILL_GHOST, HOME_PILL_NAVY } from "../../components/homepage/homeShellStyles";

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
  const { user, refreshUser } = useAuth();
  const [rows, setRows] = useState([]);
  const [selected, setSelected] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [discountPercent, setDiscountPercent] = useState(15);

  useEffect(() => {
    if (!user) return undefined;
    if (!Array.isArray(user.goalCategories) || user.goalCategories.length === 0) {
      navigate("/onboarding/categories", { replace: true });
      return undefined;
    }

    let cancel = false;
    Promise.all([
      userAPI.getOnboardingVouchers({ skipErrorToast: true }),
      voucherAPI.getGoal({ skipErrorToast: true }).catch(() => null),
    ])
      .then(([vouchersRes, goalRes]) => {
        if (cancel) return;
        const vouchers = vouchersRes.data?.data?.vouchers || [];
        const discount =
          Number(vouchersRes.data?.data?.nextDiscountPercent)
          || Number(goalRes?.data?.nextDiscountPercent)
          || 15;
        const next = vouchers.map((voucher) => ({
          id: String(voucher.offerId),
          title: voucher.title,
          businessName: voucher.businessName || "",
          logo: voucher.businessLogo || "",
          full: Number(voucher.creditsRequired) || 0,
          goalPrice: Number(voucher.goalPrice) || 0,
          surveys: Number(voucher.surveys) || 0,
          highDifficulty: Boolean(voucher.highDifficulty),
          blocked: false,
        }));
        setDiscountPercent(discount);
        setRows(next);
        setSelected(next[0] ? next[0].id : "");
      })
      .catch((err) => {
        if (!cancel) {
          setError(err.response?.data?.message || "Could not load vouchers.");
        }
      })
      .finally(() => {
        if (!cancel) setLoading(false);
      });
    return () => {
      cancel = true;
    };
  }, [user, navigate]);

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
      <div className={ONBOARD_CARD}>
        <h1 className={`onboard-title ${TITLE}`}>Pick the voucher you want next</h1>
        <p className={ONBOARD_COPY}>{discountPercent}% off if you earn the Ruchi Credits within 14 days.</p>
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
                      <span
                        className={`mt-1 block text-[13px] leading-snug ${
                          on ? "text-[#3d4650]" : "text-[#5b6168]"
                        }`}
                      >
                        About {row.surveys} {row.surveys === 1 ? "survey" : "surveys"}
                      </span>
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
            {!rows.length && !error ? (
              <p className={`${ONBOARD_COPY} mt-2`}>
                None of those categories have a voucher between 150 and 499 Ruchi Credits right now.
                Pick different categories, or skip for now.
              </p>
            ) : null}
            <ul className="mt-4 list-none p-0">
              <li className="mb-2 text-sm leading-snug text-[#5b6470]">
                Every Ruchi Credit you earn counts towards your goal.
              </li>
              <li className="mb-2 text-sm leading-snug text-[#5b6470]">
                Spending Ruchi Credits elsewhere never takes away from your progress.
              </li>
            </ul>
            {error && <p className={ONBOARD_ERROR}>{error}</p>}
            <div className={ONBOARD_ACTIONS}>
              <button
                type="submit"
                className={`${HOME_PILL_LG} ${HOME_PILL_BLUE}`}
                disabled={!selected || saving}
              >
                {saving ? "Saving..." : "Make this my goal"}
              </button>
              <button
                type="button"
                className={`${HOME_PILL_LG} ${HOME_PILL_GHOST}`}
                disabled={saving}
                onClick={() => navigate("/standalone-surveys", { replace: true })}
              >
                Skip for now
              </button>
              {!rows.length ? (
                <button
                  type="button"
                  className={`${HOME_PILL_LG} ${HOME_PILL_GHOST}`}
                  disabled={saving}
                  onClick={() => navigate("/onboarding/categories", { replace: true })}
                >
                  Change categories
                </button>
              ) : null}
            </div>
          </form>
        )}
      </div>
    </OnboardingShell>
  );
};

export default GoalPicker;
