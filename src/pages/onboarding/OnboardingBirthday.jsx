import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Loader2 } from "lucide-react";
import OnboardingShell from "../../components/onboarding/OnboardingShell";
import { userAPI } from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import "../../components/onboarding/onboarding.css";

const OnboardingBirthday = () => {
  const navigate = useNavigate();
  const { user, refreshUser } = useAuth();
  const name = user?.firstName || "there";
  const [dateOfBirth, setDateOfBirth] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const onSubmit = async (event) => {
    event.preventDefault();
    setError("");
    if (!dateOfBirth) {
      setError("Date of birth is required");
      return;
    }
    setSaving(true);
    try {
      await userAPI.saveOnboardingBirthday(dateOfBirth);
      await refreshUser();
      navigate("/onboarding/categories", { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || "Could not save your date of birth.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <OnboardingShell footer={false}>
      <div className="onboard-card">
        <h1 className="onboard-title">One last thing, {name}</h1>
        <p className="onboard-copy">We have your name and email from Google. Just your date of birth to go.</p>
        {user?.email ? (
          <p className="onboard-copy"><b>{user.fullName || name}</b><br />{user.email}</p>
        ) : null}
        <form className="onboard-form" onSubmit={onSubmit}>
          <div className={`onboard-field ${error ? "is-error" : ""}`}>
            <label htmlFor="dateOfBirth">Date of birth</label>
            <input
              id="dateOfBirth"
              type="date"
              value={dateOfBirth}
              onChange={(event) => setDateOfBirth(event.target.value)}
            />
            {error && <p className="onboard-error">{error}</p>}
            <p className="onboard-copy">
              You must be 16 or older to join. By continuing you agree to our <Link to="/terms">Terms</Link> and <Link to="/privacy-policy">Privacy Policy</Link>.
            </p>
          </div>
          <div className="onboard-actions">
            <button type="submit" className="home-pill home-pill-lg home-pill-blue" disabled={saving}>
              {saving ? (
                <span className="inline-flex items-center">
                  <Loader2 className="w-4 h-4 animate-spin mr-2" />
                  Saving...
                </span>
              ) : (
                "Continue"
              )}
            </button>
          </div>
        </form>
      </div>
    </OnboardingShell>
  );
};

export default OnboardingBirthday;
