import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Check, Loader2 } from "lucide-react";
import OnboardingShell from "../../components/onboarding/OnboardingShell";
import { userAPI } from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import "../../components/onboarding/onboarding.css";

const OnboardingCategories = () => {
  const navigate = useNavigate();
  const { user, refreshUser } = useAuth();
  const [choices, setChoices] = useState([]);
  const [selected, setSelected] = useState(user?.goalCategories || []);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let cancel = false;
    userAPI.getOnboardingCategories({ skipErrorToast: true })
      .then((res) => {
        if (!cancel) setChoices(res.data?.data?.categories || []);
      })
      .catch((err) => {
        if (!cancel) setError(err.response?.data?.message || "Could not load categories.");
      })
      .finally(() => {
        if (!cancel) setLoading(false);
      });
    return () => {
      cancel = true;
    };
  }, []);

  const toggle = (key) => {
    setError("");
    setSelected((current) => {
      if (current.includes(key)) return current.filter((item) => item !== key);
      if (current.length >= 3) return current;
      return [...current, key];
    });
  };

  const onSubmit = async (event) => {
    event.preventDefault();
    if (selected.length < 1) return;
    setSaving(true);
    setError("");
    try {
      await userAPI.saveOnboardingCategories(selected);
      await refreshUser();
      navigate("/onboarding/goal", { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || "Could not save those categories.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <OnboardingShell footer={false}>
      <div className="onboard-card">
        <h1 className="onboard-title">Where would you like a discount?</h1>
        <p className="onboard-copy">Pick up to 3. We will show you the best voucher from each.</p>
        {loading ? (
          <div className="min-h-[20vh] flex items-center justify-center">
            <Loader2 className="w-8 h-8 animate-spin text-[var(--navy)]" />
          </div>
        ) : (
          <form className="onboard-form" onSubmit={onSubmit}>
            <div className="onboard-choices" role="group" aria-label="Merchant categories">
              {choices.map((choice) => {
                const on = selected.includes(choice.key);
                const locked = !on && selected.length >= 3;
                return (
                  <button
                    key={choice.key}
                    type="button"
                    className={`onboard-choice ${on ? "is-on" : ""}`}
                    aria-pressed={on}
                    disabled={locked}
                    onClick={() => toggle(choice.key)}
                  >
                    <span>{choice.label}</span>
                    <span className="onboard-tick" aria-hidden="true">{on ? <Check size={14} /> : null}</span>
                  </button>
                );
              })}
            </div>
            {!choices.length && !error ? (
              <p className="onboard-copy">None of the categories have a voucher of 150 Ruchi Credits or more right now.</p>
            ) : null}
            {error && <p className="onboard-error">{error}</p>}
            <div className="onboard-dock">
              <p>
                {selected.length ? `${selected.length} of 3 picked` : "Pick up to 3"}
              </p>
              <button type="submit" className="home-pill home-pill-lg home-pill-blue" disabled={saving || selected.length < 1}>
                {saving ? "Saving..." : selected.length ? "Show my vouchers" : "Pick at least one"}
              </button>
            </div>
          </form>
        )}
      </div>
    </OnboardingShell>
  );
};

export default OnboardingCategories;
