/** Earn clause for the first-survey take hero. Omits Gold/Credits when 0. */
export function firstSurveyEarnHeading({ goldReward = 0, credits = 0 } = {}) {
  const gold = Number(goldReward) || 0;
  const cred = Number(credits) || 0;
  const parts = [];
  if (gold > 0) parts.push(`${gold} Ruchi Gold`);
  if (cred > 0) parts.push(`${cred} Ruchi Credits`);
  if (!parts.length) return "Complete your first survey";
  if (parts.length === 1) return `Complete your first survey and earn ${parts[0]}`;
  return `Complete your first survey and earn ${parts[0]} and ${parts[1]}`;
}

export function firstSurveyMinutesSubheading(estimatedMinutes) {
  const mins = Number(estimatedMinutes);
  if (!Number.isFinite(mins) || mins <= 0) return null;
  return `Takes ${mins} minute${mins === 1 ? "" : "s"}.`;
}
