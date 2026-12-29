import { isStaffAdmin } from "./adminRoles";

const ALLOWED_PREFIXES = [
  "/login",
  "/signup",
  "/complete-basic-info",
  "/complete-profile",
  "/email-verification",
  "/verify-email",
  "/reset-password",
  "/unsubscribe",
  "/terms",
  "/privacy-policy",
  "/mf",
  "/test-survey",
  "/ds",
];

const FUNNEL_PUBLIC = [
  "/login",
  "/signup",
  "/email-verification",
  "/verify-email",
  "/reset-password",
  "/unsubscribe",
  "/terms",
  "/privacy-policy",
  "/mf",
  "/test-survey",
  "/ds",
];

const registrationDone = (user) =>
  user?.isRegistrationComplete === true
  || !!(user?.phone && user?.dateOfBirth && user?.gender);

/**
 * Sprint 13 funnel for anyone who has not finished Step 2 + PC1.
 * Explicit classic only sticks once registration or profile is already done.
 */
export const resolveOnboardingFlow = (user) => {
  if (!user) return "classic";
  if (!registrationDone(user) && !user.isProfileComplete) return "goal";
  return user.onboardingFlow === "goal" ? "goal" : "classic";
};

export const isGoalFlow = (user) => resolveOnboardingFlow(user) === "goal";

export const goalFunnelPath = (user) => {
  if (!isGoalFlow(user)) return null;
  if (!user.dateOfBirth) return "/onboarding/birthday";
  // OnboardingCategories sends goal-set users away, so the funnel must not send them back.
  if (user.firstGoalSet) return null;
  if (!Array.isArray(user.goalCategories) || user.goalCategories.length === 0) {
    return "/onboarding/categories";
  }
  return "/onboarding/goal";
};

export const isGoalFunnelStep = (pathname = "", user) => {
  const funnel = goalFunnelPath(user);
  if (!funnel) return false;
  if (pathname === funnel) return true;
  return funnel === "/onboarding/goal" && pathname === "/onboarding/categories";
};

export const isOnboardingEscapePath = (pathname = "") =>
  ALLOWED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );

export const isProfileOnboardingLocked = (user) =>
  Boolean(user) &&
  !isStaffAdmin(user.role) &&
  !isGoalFlow(user) &&
  !user.isProfileComplete;

export const getOnboardingRedirectPath = (user, pathname = "") => {
  if (!user || isStaffAdmin(user.role)) return null;
  if (pathname.startsWith("/business")) return null;

  const funnel = goalFunnelPath(user);
  if (funnel) {
    if (pathname === funnel) return null;
    if (funnel === "/onboarding/goal" && pathname === "/onboarding/categories") return null;
    if (FUNNEL_PUBLIC.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`))) {
      return null;
    }
    return funnel;
  }

  if (isGoalFlow(user)) return null;

  if (isOnboardingEscapePath(pathname)) return null;
  if (!user.isRegistrationComplete) return "/complete-basic-info";
  if (!user.isProfileComplete) return "/complete-profile";
  return null;
};
