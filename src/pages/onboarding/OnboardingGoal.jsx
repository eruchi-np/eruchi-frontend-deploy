import React, { useEffect, useState } from "react";
import { Check, Loader2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import OnboardingShell from "../../components/onboarding/OnboardingShell";
import { userAPI } from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import "../../components/onboarding/onboarding.css";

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
      navigate("/standalone-surveys", {
        replace: true,
        state: { firstSurveyNudge: true, scrollToCatalog: true, goalJustSet: true },
      });
    } catch (err) {
      setError(err.response?.data?.message || "Could not set that goal.");
      setPicking(false);
    }
  };

  return (
    <OnboardingShell footer={false}>
      <div className="onboard-card">
        <h1 className="onboard-title">Pick the voucher you want first</h1>
        <p className="onboard-copy">Your first goal is 25% off. Earn the Ruchi Credits within 14 days, then buy it for less.</p>
        {loading ? (
          <div className="min-h-[20vh] flex items-center justify-center">
            <Loader2 className="w-8 h-8 animate-spin text-[var(--navy)]" />
          </div>
        ) : (
          <form onSubmit={pick}>
            <div className="onboard-vouchers">
              {vouchers.map((voucher) => {
                const on = String(voucher.offerId) === selected;
                const surveys = Number(voucher.surveys) || 0;
                return (
                  <button
                    key={voucher.offerId}
                    type="button"
                    className={`onboard-voucher ${on ? "is-on" : ""}`}
                    aria-pressed={on}
                    onClick={() => setSelected(String(voucher.offerId))}
                  >
                    {voucher.businessLogo ? (
                      <img src={voucher.businessLogo} alt="" width="40" height="40" />
                    ) : null}
                    <span>
                      <strong>{voucher.businessName}. {voucher.title}</strong>
                      <span><b>{voucher.goalPrice}</b> instead of {voucher.creditsRequired} Ruchi Credits</span>
                      <span>About {surveys} {surveys === 1 ? "survey" : "surveys"}</span>
                      {voucher.highDifficulty ? <span className="goal-difficulty">High difficulty</span> : null}
                    </span>
                    <span className="onboard-tick" aria-hidden="true">{on ? <Check size={14} /> : null}</span>
                  </button>
                );
              })}
              {!vouchers.length && !error ? (
                <p className="onboard-copy">None of those categories have a voucher between 150 and 499 Ruchi Credits right now.</p>
              ) : null}
            </div>
            <ul className="onboard-rules">
              <li>Every Ruchi Credit you earn counts: surveys, your profile and streak bonuses.</li>
              <li>Spending Ruchi Credits elsewhere never takes away from your progress.</li>
              <li>You can swap your goal until you finish your first survey.</li>
            </ul>
            {error && <p className="onboard-error">{error}</p>}
            <div className="onboard-actions">
              <button type="submit" className="home-pill home-pill-lg home-pill-blue" disabled={!selected || picking}>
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
