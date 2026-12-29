import React, { useEffect, useRef, useState } from "react";
import { ONBOARD_CARD, ONBOARD_KICKER, ONBOARD_COPY, ONBOARD_ERROR, ONBOARD_ACTIONS, ONBOARD_FORM, ONBOARD_LABEL, ONBOARD_INPUT, ONBOARD_INPUT_ERR, ONBOARD_PROGRESS, ONBOARD_PILLS, ONBOARD_PILL_OFF, ONBOARD_PILL_ON, TITLE, TAB_ON, TAB_OFF } from "../../components/onboarding/onboardingStyles";
import { useLocation, useNavigate } from "react-router-dom";
import AdditionalProfileSurvey from "../../components/demographics/AdditionalProfileSurvey";
import OnboardingShell from "../../components/onboarding/OnboardingShell";
import CreditRewardBadge from "../../components/onboarding/CreditRewardBadge";
import { PROFILE_COMPLETION_3_CREDITS, PROFILE_COMPLETION_3_QUESTION_COUNT } from "../../utils/onboardingCredits";
import { PROFILE_REFRESH_BODY } from "../../utils/profileRefreshCopy";
import { useAuth } from "../../context/AuthContext";
import { consumeReturnPath, getPostLoginPath } from "../../utils/auth";

const CompleteAdditionalProfile = ({ mode = "registration" }) => {
  const isRefresh = mode === "refresh";
  const navigate = useNavigate();
  const location = useLocation();
  const { logout, user, refreshUser } = useAuth();
  const justSavedDemographics = location.state?.demographicsSaved === true;
  const refreshPays = isRefresh && (justSavedDemographics || user?.profileRefreshDemographicsDone === true);
  const sendToDemographics = isRefresh
    && !justSavedDemographics
    && !!user?.profileOutdated
    && user?.profileRefreshDemographicsDone === false;
  const [loggingOut, setLoggingOut] = useState(false);
  const leavingRef = useRef(false);

  useEffect(() => {
    if (sendToDemographics) navigate("/refresh-profile", { replace: true });
  }, [sendToDemographics, navigate]);

  useEffect(() => {
    if (leavingRef.current || isRefresh || !user?.isAdditionalProfileComplete) return;
    navigate(getPostLoginPath(user), { replace: true });
  }, [isRefresh, user, navigate]);

  const handleComplete = async () => {
    leavingRef.current = true;
    window.dispatchEvent(new Event("profileComplete"));
    if (isRefresh) {
      navigate("/profile", { replace: true });
      return;
    }
    await refreshUser();
    const next = consumeReturnPath();
    if (next) {
      navigate(next, { replace: true });
      return;
    }
    navigate("/standalone-surveys", {
      replace: true,
      state: { scrollToCatalog: true },
    });
  };

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await logout();
      navigate("/login", { replace: true });
    } finally {
      setLoggingOut(false);
    }
  };

  if (sendToDemographics) return null;

  return (
    <OnboardingShell onLogout={handleLogout} loggingOut={loggingOut}>
      <div className={ONBOARD_CARD}>
        {(!isRefresh || refreshPays) && (
          <div className={ONBOARD_KICKER}>
            <CreditRewardBadge amount={PROFILE_COMPLETION_3_CREDITS} />
          </div>
        )}
              <h1 className={`onboard-title ${TITLE}`}>{isRefresh ? "Update your profile" : "Final few questions"}</h1>
        <p className={ONBOARD_COPY}>
          {refreshPays
            ? `${PROFILE_REFRESH_BODY} Your current answers are filled in. Confirm same or change each one, then submit to earn ${PROFILE_COMPLETION_3_CREDITS} Ruchi Credits.`
            : isRefresh
            ? "Your current answers are filled in. Confirm same or change each one, then submit."
            : `Earn ${PROFILE_COMPLETION_3_CREDITS} Ruchi Credits — ${PROFILE_COMPLETION_3_QUESTION_COUNT} quick questions about your daily life. Takes about 2 minutes.`}
        </p>
        <AdditionalProfileSurvey mode={mode} onComplete={handleComplete} />
      </div>
    </OnboardingShell>
  );
};

export default CompleteAdditionalProfile;
