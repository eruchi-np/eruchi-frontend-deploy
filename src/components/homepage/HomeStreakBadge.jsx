import React, { useRef } from "react";
import { createPortal } from "react-dom";
import { getStreakBadgeTier } from "../../utils/streakBonus";
import { StreakBadgeArt } from "./StreakBadge";

export default function HomeStreakBadge({ streak = 0, onClick }) {
  const badgeRef = useRef(null);
  const count = Math.max(0, Math.floor(Number(streak) || 0));
  const tier = getStreakBadgeTier(count) || "spark";

  const badge = (
    <button
      ref={badgeRef}
      type="button"
      className={`home-streak-badge home-streak-badge--${tier} fixed left-0 top-0 z-[45] h-[120px] w-[86px] cursor-pointer border-0 bg-transparent p-0 opacity-0 origin-bottom will-change-transform [filter:drop-shadow(0_10px_18px_rgba(51,153,255,0.32))] transition-[filter] duration-[250ms] [transition-timing-function:ease] hover:[filter:drop-shadow(0_16px_26px_rgba(51,153,255,0.5))] max-[640px]:h-[98px] max-[640px]:w-[70px]`}
      aria-label={`${count} day streak`}
      onClick={onClick}
    >
      <StreakBadgeArt count={count} />
    </button>
  );

  return (
    <>
      <span
        className="home-streak-anchor pointer-events-none absolute left-auto right-[36px] top-[58%] z-[2] h-px w-px max-[640px]:right-[16px] max-[640px]:top-[62%]"
        aria-hidden="true"
      />
      {createPortal(badge, document.body)}
    </>
  );
}
