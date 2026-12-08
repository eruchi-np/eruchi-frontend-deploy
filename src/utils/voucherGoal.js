export const SURVEY_CREDITS = 21;
export const GOAL_MAX_CREDITS = 500;
export const FIRST_GOAL_DISCOUNT = 25;
export const LATER_GOAL_DISCOUNT = 15;
export const GOAL_SET_TOAST =
  "Goal set. Spending Ruchi Credits elsewhere never takes away from your progress.";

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

/** Short date for unlocked copy, e.g. "14 Dec". */
export function goalUntilLabel(endsAt) {
  const date = new Date(endsAt);
  if (!Number.isFinite(date.getTime())) return "";
  return date.toLocaleDateString("en-GB", { day: "numeric", month: "short" });
}

/** Same palette as Rewards cards — one colour per offer everywhere the goal shows. */
export const VOUCHER_CARD_COLORS = ["#003049", "#FF006E", "#F77F00", "#007F5F", "#E39B0E", "#7251B5"];

export function goalColor(offerId) {
  const text = String(offerId || "");
  let hash = 0;
  for (let i = 0; i < text.length; i += 1) {
    hash = (hash << 5) - hash + text.charCodeAt(i);
    hash |= 0;
  }
  return VOUCHER_CARD_COLORS[Math.abs(hash) % VOUCHER_CARD_COLORS.length];
}

export function activeGoal(goal, now = Date.now()) {
  if (!goal?.offerId || !goal.endsAt) return null;
  if (goal.purchasedAt) return null;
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
  if (typeof current.unlocked === "boolean") return current.unlocked;
  return Number(current.earned) >= Number(current.goalPrice);
}

/** Balance covers the price charged now (discount if unlocked, else full). */
export function goalCanBuy(goal) {
  const current = activeGoal(goal);
  if (!current) return false;
  if (typeof current.canBuy === "boolean") return current.canBuy;
  return false;
}

/** Credits still short of the goal price in the balance. Null when the balance already covers it, or the balance is unknown. */
export function creditsStillRemaining(price, userCredits) {
  if (userCredits == null || !Number.isFinite(Number(userCredits))) return null;
  const short = Math.max(0, Math.round(Number(price) || 0) - Math.max(0, Math.round(Number(userCredits) || 0)));
  return short > 0 ? short : null;
}

/** Lines the goal card shows. Earn progress ignores spending. Balance line is credits still needed to buy. */
export function goalCardLines(goal, userCredits) {
  const current = activeGoal(goal);
  if (!current) return null;
  const price = Math.max(0, Math.round(Number(current.goalPrice) || 0));
  const full = Math.max(0, Math.round(Number(current.fullPrice) || 0));
  const earned = Math.max(0, Math.round(Number(current.earned) || 0));
  const earnLeft = Math.max(0, price - earned);
  const ready = earned >= price;
  const balanceShort = creditsStillRemaining(price, userCredits);
  const balanceLabel = balanceShort == null
    ? null
    : `${balanceShort} Ruchi Credits to unlock discount`;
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
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event("eruchi-rewards-dot"));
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

function shortDate(value) {
  const at = new Date(value).getTime();
  if (!Number.isFinite(at)) return "";
  return new Date(at).toLocaleDateString(undefined, { day: "numeric", month: "short" });
}

/**
 * Voucher dialog goal block + actions (design board states 1–6).
 * kind: too_big | unlocked | active | slot_busy | slot_free | none
 */
export function dialogGoalView({
  offer,
  goal,
  slotOpen = true,
  slotAt = null,
  userCredits = 0,
  nextDiscountPercent = LATER_GOAL_DISCOUNT,
}) {
  const full = Math.max(0, Math.round(Number(offer?.creditsRequired) || 0));
  const balance = Math.max(0, Math.round(Number(userCredits) || 0));
  const current = activeGoal(goal);
  const isThis = isGoalOffer(offer, goal);
  const previewDiscount = Number(nextDiscountPercent);
  const discount = Number(current?.discountPercent)
    || (Number.isFinite(previewDiscount) ? previewDiscount : LATER_GOAL_DISCOUNT);

  if (full >= GOAL_MAX_CREDITS) {
    return {
      kind: "too_big",
      full,
      charge: full,
      canAfford: balance >= full,
      title: "",
      body: "This voucher can’t be set as a goal.",
      showProgress: false,
      showSetGoal: false,
      setGoalEnabled: false,
    };
  }

  if (isThis && current) {
    const price = Math.max(0, Math.round(Number(current.goalPrice) || 0));
    const earned = Math.max(0, Math.round(Number(current.earned) || 0));
    const unlocked = goalUnlocked(goal);
    const until = shortDate(current.endsAt);
    if (unlocked) {
      return {
        kind: "unlocked",
        full,
        charge: price,
        canAfford: balance >= price,
        discount,
        title: `${discount}% off unlocked`,
        body: until ? `Yours until ${until}, or until you buy it.` : "Yours until you buy it.",
        showProgress: false,
        showSetGoal: false,
        setGoalEnabled: false,
        priceInstead: true,
      };
    }
    const canAffordFull = balance >= full;
    return {
      kind: "active",
      full,
      charge: full,
      canAfford: canAffordFull,
      discount,
      price,
      earned,
      percent: price > 0 ? Math.min(100, (earned / price) * 100) : 0,
      daysLeft: daysLeftLabel(current.endsAt),
      title: "This is your goal",
      body: canAffordFull
        ? `You can buy now at full price, or keep earning to unlock ${discount}% off.`
        : `Earn ${price} Ruchi Credits to unlock ${discount}% off.`,
      showProgress: true,
      showSetGoal: false,
      setGoalEnabled: false,
      priceInstead: false,
    };
  }

  if (current) {
    const until = shortDate(current.endsAt);
    return {
      kind: "slot_busy",
      full,
      charge: full,
      canAfford: balance >= full,
      discount,
      title: "Goal slot is busy",
      body: until ? `You can set your next goal on ${until}.` : "You already have a goal running.",
      showProgress: false,
      showSetGoal: true,
      setGoalEnabled: false,
      priceInstead: false,
    };
  }

  if (slotOpen === false) {
    const until = shortDate(slotAt);
    return {
      kind: "slot_busy",
      full,
      charge: full,
      canAfford: balance >= full,
      discount,
      title: "Goal slot is busy",
      body: until ? `You can set your next goal on ${until}.` : "You can set your next goal when the slot opens.",
      showProgress: false,
      showSetGoal: true,
      setGoalEnabled: false,
      priceInstead: false,
    };
  }

  const price = goalPriceFromCredits(full, discount);
  return {
    kind: "slot_free",
    full,
    charge: full,
    canAfford: balance >= full,
    discount,
    price,
    title: "Make it your goal",
    body: `${discount}% off if you earn ${price} Ruchi Credits within 14 days. Everything you earn counts.`,
    showProgress: false,
    showSetGoal: true,
    setGoalEnabled: true,
    priceInstead: false,
  };
}
