import React from "react";
import { ONBOARD_CARD, ONBOARD_KICKER, ONBOARD_COPY, ONBOARD_ERROR, ONBOARD_ACTIONS, ONBOARD_FORM, ONBOARD_LABEL, ONBOARD_INPUT, ONBOARD_INPUT_ERR, ONBOARD_PROGRESS, ONBOARD_PILLS, ONBOARD_PILL_OFF, ONBOARD_PILL_ON, TITLE, TAB_ON, TAB_OFF } from "../../components/onboarding/onboardingStyles";
import { useNavigate } from "react-router-dom";
import DemographicsWizard from "../../components/demographics/DemographicsWizard";
import OnboardingShell from "../../components/onboarding/OnboardingShell";
import CreditRewardBadge from "../../components/onboarding/CreditRewardBadge";
import { PROFILE_COMPLETION_1_CREDITS } from "../../utils/onboardingCredits";
import { PROFILE_REFRESH_BODY } from "../../utils/profileRefreshCopy";
import { goToSurveyComplete } from "../../utils/surveyComplete";
import { useAuth } from "../../context/AuthContext";

const CompleteProfile = ({ mode = "registration" }) => {
  const isRefresh = mode === "refresh";
  const navigate = useNavigate();
  const { user, refreshUser } = useAuth();
  const refreshPays = isRefresh && user?.profileOutdated;

  const handleProfileComplete = async (awarded = 0) => {
    const wasFirstSurvey = !user?.first_survey_completed;
    const priorCredits = Number(user?.credits) || 0;
    const priorStreak = Number(user?.streakCount) || 0;
    const earned = Number(awarded) > 0 ? Number(awarded) : PROFILE_COMPLETION_1_CREDITS;

    if (isRefresh) {
      window.dispatchEvent(new Event("profileComplete"));
      await refreshUser();
      navigate("/profile", { replace: true });
      return;
    }

    // Navigate before refreshUser. Refresh flips isProfileComplete and
    // ProfileCompletionGuard would otherwise yank us to Surveys first.
    if (wasFirstSurvey) {
      goToSurveyComplete(navigate, {
        creditsEarned: earned,
        credits: priorCredits + earned,
        streakCount: priorStreak,
        previousStreak: priorStreak,
        firstSurvey: true,
        source: "profile",
      });
      window.dispatchEvent(new Event("profileComplete"));
      refreshUser();
      return;
    }

    window.dispatchEvent(new Event("profileComplete"));
    await refreshUser();
    navigate("/standalone-surveys", {
      replace: true,
      state: { scrollToCatalog: true },
    });
  };

  return (
    <OnboardingShell footer={false}>
      <div className={ONBOARD_CARD}>
        {(!isRefresh || refreshPays) && (
          <div className={ONBOARD_KICKER}>
            <CreditRewardBadge amount={PROFILE_COMPLETION_1_CREDITS} />
          </div>
        )}
        {isRefresh && (
          <>
                        <h1 className={`onboard-title ${TITLE}`}>Update your profile</h1>
            <p className={ONBOARD_COPY}>
              {refreshPays
                ? `${PROFILE_REFRESH_BODY} Your current answers are filled in. Confirm same or change each one, then submit to earn ${PROFILE_COMPLETION_1_CREDITS} Ruchi Credits.`
                : "Your current answers are filled in. Confirm same or change each one, then submit."}
            </p>
          </>
        )}
        <DemographicsWizard mode={mode} onComplete={handleProfileComplete} />
      </div>
    </OnboardingShell>
  );
};

export default CompleteProfile;
