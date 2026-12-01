export const SURVEY_CREDITS = 21;
export const GOAL_MAX_CREDITS = 500;

/** Discount rounded up. Matches the server. Later goals are 15%. */
export function goalPriceFromCredits(creditsRequired, discountPercent = 15) {
  const full = Math.max(0, Math.round(Number(creditsRequired) || 0));
  const off = Number(discountPercent);
  const keep = Number.isFinite(off) ? 100 - off : 85;
  if (full === 0) return 0;
  return Math.ceil((full * keep) / 100 - 1e-9);
}

export function surveysForCredits(credits) {
  const amount = Math.max(0, Math.round(Number(credits) || 0));
  if (amount <= 0) return 0;
  return Math.ceil(amount / SURVEY_CREDITS);
}

export function daysLeftLabel(endsAt, now = Date.now()) {
  const ms = new Date(endsAt).getTime() - now;
  if (!Number.isFinite(ms)) return "";
  const days = Math.max(0, Math.ceil(ms / 86400000));
  return days === 1 ? "1 day left" : `${days} days left`;
}

export function goalColor(offerId) {
  const colors = ["#007F5F", "#3399ff", "#7251B5", "#F77F00", "#003049"];
  const text = String(offerId || "");
  let total = 0;
  for (let i = 0; i < text.length; i += 1) total = (total + text.charCodeAt(i)) % colors.length;
  return colors[total];
}

export function activeGoal(goal, now = Date.now()) {
  if (!goal?.offerId || !goal.endsAt) return null;
  if (new Date(goal.endsAt).getTime() <= now) return null;
  return goal;
}

export function isGoalOffer(offer, goal) {
  const current = activeGoal(goal);
  if (!current || !offer?._id) return false;
  return String(current.offerId) === String(offer._id);
}

export function goalUnlocked(goal) {
  const current = activeGoal(goal);
  if (!current) return false;
  return Number(current.earned) >= Number(current.goalPrice);
}

/** Credits still short of the goal price in the balance. Null when the balance already covers it, or the balance is unknown. */
export function creditsStillRemaining(price, userCredits) {
  if (userCredits == null || !Number.isFinite(Number(userCredits))) return null;
  const short = Math.max(0, Math.round(Number(price) || 0) - Math.max(0, Math.round(Number(userCredits) || 0)));
  return short > 0 ? short : null;
}

/** Lines the goal card shows. Earn progress ignores spending. The balance line is the credits still left to hold. */
export function goalCardLines(goal, userCredits) {
  const current = activeGoal(goal);
  if (!current) return null;
  const price = Math.max(0, Math.round(Number(current.goalPrice) || 0));
  const full = Math.max(0, Math.round(Number(current.fullPrice) || 0));
  const earned = Math.max(0, Math.round(Number(current.earned) || 0));
  const earnLeft = Math.max(0, price - earned);
  const ready = earned >= price;
  const balanceShort = creditsStillRemaining(price, userCredits);
  const balanceLabel = balanceShort == null ? null : `${balanceShort} Ruchi Credits still in your balance`;
  const priceLine = full > 0 ? `${price} instead of ${full} Ruchi Credits` : `${price} Ruchi Credits`;
  return {
    ready,
    price,
    full,
    earned,
    earnLeft,
    percent: price > 0 ? Math.min(100, (earned / price) * 100) : 100,
    countLabel: priceLine,
    earnLabel: ready ? "Unlocked" : `${earned} of ${price} Ruchi Credits`,
    balanceLabel,
    progressLabel: balanceLabel
      ? `${earned} of ${price}, ${earnLeft} more to earn, ${balanceLabel}`
      : `${earned} of ${price}, ${earnLeft} more`,
    backLabel: `${ready ? `Buy for ${priceLine}` : `${earned} of ${price} Ruchi Credits · ${earnLeft} more`}${
      balanceLabel ? ` · ${balanceLabel}` : ""
    }`,
  };
}

const REWARDS_DOT_KEY = "eruchi_rewards_dot";

export function rewardsAttention(goal, slotOpen, slotAt) {
  if (goal?.unlocked) return `unlocked:${goal.offerId}`;
  if (slotOpen && slotAt) return `slot:${slotAt}`;
  return "";
}

export function rewardsDotVisible(reason) {
  if (!reason) return false;
  try {
    return localStorage.getItem(REWARDS_DOT_KEY) !== reason;
  } catch {
    return false;
  }
}

export function markRewardsSeen(reason) {
  try {
    localStorage.setItem(REWARDS_DOT_KEY, reason || "clear");
  } catch {
    // ignore
  }
}

/** What this purchase costs right now. Full price until the goal counter reaches the discounted price. */
export function chargeForOffer(offer, goal) {
  const full = Math.max(0, Math.round(Number(offer?.creditsRequired) || 0));
  if (isGoalOffer(offer, goal) && goalUnlocked(goal)) {
    return Math.max(0, Math.round(Number(activeGoal(goal).goalPrice) || 0));
  }
  return full;
}
