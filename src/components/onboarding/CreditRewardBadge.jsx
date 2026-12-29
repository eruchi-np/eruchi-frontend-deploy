import React from "react";
import { BASIC_DETAILS_CREDITS } from "../../utils/onboardingCredits";

export default function CreditRewardBadge({ amount = BASIC_DETAILS_CREDITS, className = "" }) {
  return (
    <span className={`credit-reward-badge inline-flex h-[28px] items-center justify-center whitespace-nowrap rounded-[999px] bg-[#3399ff] px-[12px] text-[11px] font-extrabold uppercase tracking-[0.08em] text-[#0c1520] ${className}`.trim()}>
      +{amount} Ruchi Credits
    </span>
  );
}
