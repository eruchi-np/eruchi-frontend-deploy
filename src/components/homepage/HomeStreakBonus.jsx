import React from "react";
import { getNextStreakBonus, streakBonusCopy } from "../../utils/streakBonus";

export default function HomeStreakBonus({ streak = 0, credits = 0 }) {
  const next = getNextStreakBonus(streak);
  const percent = Math.max(0, Math.min(100, next.progress * 100));
  const copy = streakBonusCopy(next, { includeAmount: true });

  return (
    <div className="home-streak-bonus relative z-[2] mx-auto mt-[28px] w-[min(420px,100%)] text-center text-white max-[640px]:ml-0 max-[640px]:mr-auto max-[640px]:w-[min(320px,calc(100%-24px))] max-[640px]:text-left">
      <p className="home-streak-bonus-credits mb-[8px] mt-0 text-[12px] font-bold uppercase tracking-[0.14em] text-[rgba(255,255,255,0.88)]">
        {(Number(credits) || 0).toLocaleString()} credits
      </p>
      <p className="home-streak-bonus-copy mb-[12px] mt-0 text-[14px] font-medium leading-[1.4] [text-shadow:0_1px_10px_rgba(8,30,60,0.35)]">
        {copy}
      </p>
      <div
        className="home-streak-bonus-track h-[8px] overflow-hidden rounded-[999px] bg-[rgba(255,255,255,0.28)]"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(percent)}
        aria-label={copy}
      >
        <span
          className="home-streak-bonus-fill block h-full rounded-[inherit] bg-[#2efdd4] transition-[width] duration-[450ms] [transition-timing-function:ease]"
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}
