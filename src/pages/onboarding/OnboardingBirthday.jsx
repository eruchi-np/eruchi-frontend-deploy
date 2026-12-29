import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Loader2 } from "lucide-react";
import OnboardingShell from "../../components/onboarding/OnboardingShell";
import { userAPI } from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import {
  COPY_LINKS,
  ERROR_TEXT,
  FIELD_LABEL,
  PILL_BLUE,
  PILL_LG,
  TITLE,
  fieldInput,
} from "../../components/onboarding/onboardingStyles";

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
      <div className="onboard-card bg-white">
        <h1 data-ob="title" className={TITLE}>One last thing, {name}</h1>
        <p data-ob="copy" className={COPY_LINKS}>We have your name and email from Google. Just your date of birth to go.</p>
        {user?.email ? (
          <p className={COPY_LINKS}><b>{user.fullName || name}</b><br />{user.email}</p>
        ) : null}
        <form className="grid gap-[22px]" onSubmit={onSubmit}>
          <div data-ob="field">
            <label htmlFor="dateOfBirth" className={FIELD_LABEL}>Date of birth</label>
            <input
              id="dateOfBirth"
              type="date"
              className={fieldInput(Boolean(error))}
              value={dateOfBirth}
              onChange={(event) => setDateOfBirth(event.target.value)}
            />
            {error && <p className={ERROR_TEXT}>{error}</p>}
            <p className={COPY_LINKS}>
              You must be 16 or older to join. By continuing you agree to our <Link to="/terms">Terms</Link> and <Link to="/privacy-policy">Privacy Policy</Link>.
            </p>
          </div>
          <div data-ob="actions" className="mt-[12px] flex flex-wrap gap-[10px]">
            <button type="submit" className={`${PILL_LG} ${PILL_BLUE}`} disabled={saving}>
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
