import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Check, Loader2 } from "lucide-react";
import OnboardingShell from "../../components/onboarding/OnboardingShell";
import { voucherAPI } from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import { GOAL_MAX_CREDITS, goalPriceFromCredits, surveysForCredits } from "../../utils/voucherGoal";
import "../../components/onboarding/onboarding.css";

const GoalPicker = () => {
  const navigate = useNavigate();
  const { refreshUser } = useAuth();
  const [rows, setRows] = useState([]);
  const [selected, setSelected] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancel = false;
    voucherAPI.getOffers({ all: 1, skipErrorToast: true })
      .then((res) => {
        const data = res.data?.data || res.data;
        const offers = Array.isArray(data) ? data : [];
        const next = offers
          .filter((offer) => !offer.status || offer.status === "active")
          .map((offer) => {
            const full = Number(offer.creditsRequired) || 0;
            const blocked = full >= GOAL_MAX_CREDITS;
            const goalPrice = blocked ? full : goalPriceFromCredits(full, 15);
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
        <h1 className="onboard-title">Pick your goal</h1>
        <p className="onboard-copy">15% off if you earn the Ruchi Credits within 14 days.</p>
        {loading ? (
          <div className="min-h-[20vh] flex items-center justify-center">
            <Loader2 className="w-8 h-8 animate-spin text-[var(--navy)]" />
          </div>
        ) : (
          <form onSubmit={save}>
            <div className="onboard-vouchers">
              {rows.map((row) => {
                const on = row.id === selected;
                return (
                  <button
                    key={row.id}
                    type="button"
                    className={`onboard-voucher ${on ? "is-on" : ""}`}
                    disabled={row.blocked}
                    aria-pressed={on}
                    onClick={() => setSelected(row.id)}
                  >
                    {row.logo ? <img src={row.logo} alt="" /> : null}
                    <span>
                      <strong>{row.businessName}. {row.title}</strong>
                      {row.blocked ? (
                        <span>{row.full} Ruchi Credits</span>
                      ) : (
                        <span><b>{row.goalPrice}</b> instead of {row.full} Ruchi Credits</span>
                      )}
                      {row.blocked ? (
                        <span className="goal-difficulty">Not available as a goal</span>
                      ) : (
                        <span>About {row.surveys} {row.surveys === 1 ? "survey" : "surveys"}</span>
                      )}
                      {row.highDifficulty ? <span className="goal-difficulty">High difficulty</span> : null}
                    </span>
                    <span className="onboard-tick" aria-hidden="true">{on ? <Check size={14} /> : null}</span>
                  </button>
                );
              })}
            </div>
            <ul className="onboard-rules">
              <li>Every Ruchi Credit you earn counts towards your goal.</li>
              <li>Spending Ruchi Credits elsewhere never takes away from your progress.</li>
            </ul>
            {error && <p className="onboard-error">{error}</p>}
            <div className="onboard-actions">
              <button type="submit" className="home-pill home-pill-lg home-pill-blue" disabled={!selected || saving}>
                {saving ? "Saving..." : "Make this my goal"}
              </button>
            </div>
          </form>
        )}
      </div>
    </OnboardingShell>
  );
};

export default GoalPicker;
