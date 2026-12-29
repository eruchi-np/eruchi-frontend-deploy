import React, { useEffect, useState } from "react";
import { Check, Loader2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import OnboardingShell from "../../components/onboarding/OnboardingShell";
import { userAPI } from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import { consumeReturnPath, isDirectSurveyPath, peekReturnPath } from "../../utils/auth";
import { COPY_LINKS, ERROR_TEXT, PILL_BLUE, PILL_LG, TITLE } from "../../components/onboarding/onboardingStyles";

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

const OnboardingGoal = () => {
  const navigate = useNavigate();
  const { refreshUser } = useAuth();
  const [vouchers, setVouchers] = useState([]);
  const [selected, setSelected] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [picking, setPicking] = useState(false);

  useEffect(() => {
    let cancel = false;
    userAPI.getOnboardingVouchers({ skipErrorToast: true })
      .then((res) => {
        const rows = res.data?.data?.vouchers || [];
        if (cancel) return;
        setVouchers(rows);
        setSelected(rows[0] ? String(rows[0].offerId) : "");
      })
      .catch((err) => {
        if (!cancel) setError(err.response?.data?.message || "Could not load vouchers.");
      })
      .finally(() => {
        if (!cancel) setLoading(false);
      });
    return () => {
      cancel = true;
    };
  }, []);

  const pick = async (event) => {
    event.preventDefault();
    if (!selected) return;
    setPicking(true);
    setError("");
    try {
      await userAPI.pickOnboardingGoal(selected);
      await refreshUser();
      // Only a Meta direct link skips the survey list; everyone else lands on it as before.
      if (isDirectSurveyPath(peekReturnPath())) {
        navigate(consumeReturnPath(), { replace: true, state: { goalJustSet: true } });
      } else {
        navigate("/standalone-surveys", {
          replace: true,
          state: { firstSurveyNudge: true, scrollToCatalog: true, goalJustSet: true },
        });
      }
    } catch (err) {
      setError(err.response?.data?.message || "Could not set that goal.");
      setPicking(false);
    }
  };

  return (
    <OnboardingShell footer={false}>
      <div className="onboard-card bg-white">
        <h1 data-ob="title" className={TITLE}>Pick the voucher you want first</h1>
        <p data-ob="copy" className={COPY_LINKS}>
          Your first goal becomes easier. Earn the discounted Ruchi Credits within 14 days, then buy it for less.
        </p>
        {loading ? (
          <div className="flex min-h-[20vh] items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-[#0c1520]" />
          </div>
        ) : (
          <form onSubmit={pick}>
            <div className="flex flex-col gap-2.5">
              {vouchers.map((voucher) => {
                const on = String(voucher.offerId) === selected;
                const surveys = Number(voucher.surveys) || 0;
                return (
                  <button
                    key={voucher.offerId}
                    type="button"
                    className={`flex w-full items-start gap-3 rounded-[18px] border-[1.5px] px-4 py-3.5 text-left ${
                      on
                        ? "border-[#3399ff] bg-[#f3f8ff] text-[#0c1520]"
                        : "border-[#e4e8ee] bg-white text-[#0c1520]"
                    }`}
                    aria-pressed={on}
                    onClick={() => setSelected(String(voucher.offerId))}
                  >
                    <VoucherLogo src={voucher.businessLogo} name={voucher.businessName} />
                    <span className="min-w-0 flex-1">
                      <strong className="block text-base font-bold text-[#0c1520]">
                        {voucher.businessName}. {voucher.title}
                      </strong>
                      <span
                        className={`mt-1 block text-[13px] leading-snug ${
                          on ? "text-[#3d4650]" : "text-[#5b6168]"
                        }`}
                      >
                        <b className="font-bold text-[#0c1520]">{voucher.goalPrice}</b>{" "}
                        instead of {voucher.creditsRequired} Ruchi Credits
                      </span>
                      <span
                        className={`mt-1 block text-[13px] leading-snug ${
                          on ? "text-[#3d4650]" : "text-[#5b6168]"
                        }`}
                      >
                        About {surveys} {surveys === 1 ? "survey" : "surveys"}
                      </span>
                      {voucher.highDifficulty ? (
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
              {!vouchers.length && !error ? (
                <p className={COPY_LINKS}>
                  None of those categories have a voucher between 150 and 499 Ruchi Credits right now.
                </p>
              ) : null}
            </div>
            <ul className="mt-4 list-none p-0">
              <li className="mb-2 text-sm leading-snug text-[#5b6470]">
                Every Ruchi Credit you earn counts: surveys, your profile and streak bonuses.
              </li>
              <li className="mb-2 text-sm leading-snug text-[#5b6470]">
                Spending Ruchi Credits elsewhere never takes away from your progress.
              </li>
              <li className="mb-2 text-sm leading-snug text-[#5b6470]">
                You can swap your goal until you finish your first survey.
              </li>
            </ul>
            {error && <p className={ERROR_TEXT}>{error}</p>}
            <div data-ob="actions" className="mt-[12px] flex flex-wrap gap-[10px]">
              <button
                type="submit"
                className={`${PILL_LG} ${PILL_BLUE}`}
                disabled={!selected || picking}
              >
                {picking ? "Saving..." : "Make this my goal"}
              </button>
            </div>
          </form>
        )}
      </div>
    </OnboardingShell>
  );
};

export default OnboardingGoal;
