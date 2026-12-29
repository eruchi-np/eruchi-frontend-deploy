import { merchantFeedbackAPI } from '../services/api';
import { goToSurveyComplete, completionFromSubmitResponse } from './surveyComplete';
import { goalFunnelPath } from './onboardingGate';

const STORAGE_KEY = 'eruchi_mf_claim';

/** Remember a guest submit so login / signup can claim credits. */
export const stashMerchantFeedbackClaim = (claimToken, creditsPending = 0) => {
  if (!claimToken || typeof claimToken !== 'string') return null;
  const payload = {
    claimToken: claimToken.trim(),
    creditsPending: Number(creditsPending) || 0,
    savedAt: Date.now(),
  };
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // ignore
  }
  return payload;
};

export const peekMerchantFeedbackClaim = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed?.claimToken) return null;
    if (Date.now() - (parsed.savedAt || 0) > 7 * 24 * 60 * 60 * 1000) {
      localStorage.removeItem(STORAGE_KEY);
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
};

export const clearMerchantFeedbackClaim = () => {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore
  }
};

/**
 * If a guest claim token is stashed, apply credits to the logged-in account.
 * Returns claim API data or null when nothing to claim.
 */
export const claimMerchantFeedbackIfNeeded = async () => {
  const pending = peekMerchantFeedbackClaim();
  if (!pending?.claimToken) return null;
  try {
    const res = await merchantFeedbackAPI.claim(pending.claimToken, { skipErrorToast: true });
    clearMerchantFeedbackClaim();
    return res?.data?.data || null;
  } catch (err) {
    if (err.response?.status === 400 || err.response?.status === 404) {
      clearMerchantFeedbackClaim();
    }
    return null;
  }
};

const userReadyForSurveyComplete = (user) => {
  if (!user) return false;
  if (goalFunnelPath(user)) return false;
  if (!user.isRegistrationComplete) return false;
  if (!user.isProfileComplete) return false;
  return true;
};

/**
 * After login/signup: claim rewards, then survey-complete when the account is ready.
 * Incomplete accounts keep onboarding (credits already applied).
 * Returns true when it navigated to survey-complete.
 */
export const finishMerchantFeedbackClaim = async (navigate, user) => {
  const data = await claimMerchantFeedbackIfNeeded();
  if (!data) return false;
  if (!userReadyForSurveyComplete(user)) return false;

  goToSurveyComplete(
    navigate,
    completionFromSubmitResponse(
      { data: { data } },
      { kind: 'merchant_feedback', firstSurvey: Boolean(data.firstSurvey) }
    )
  );
  return true;
};
