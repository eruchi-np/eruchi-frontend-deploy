import React from "react";
import streakFlame from "../../assets/home/streak/Vector.svg";
import streakTwelve from "../../assets/home/streak/12.svg";
import { getStreakBadgeTier } from "../../utils/streakBonus";

const COUNT_BASE =
  "home-streak-count pointer-events-none absolute left-1/2 top-[58%] -translate-x-1/2 -translate-y-1/2 select-none font-extrabold leading-none tracking-[-0.07em] text-[#fdffff] [font-family:Inter,'Helvetica_Neue',Helvetica,sans-serif] [paint-order:stroke_fill]";

function countClass(size, digits) {
  if (size === "sm") {
    if (digits >= 4) return `${COUNT_BASE} text-[10px] tracking-[-0.1em] [-webkit-text-stroke:2px_#54afff]`;
    if (digits === 3) return `${COUNT_BASE} text-[12px] [-webkit-text-stroke:2px_#54afff]`;
    return `${COUNT_BASE} text-[15px] [-webkit-text-stroke:2px_#54afff]`;
  }
  if (size === "md") {
    if (digits >= 4) return `${COUNT_BASE} text-[12px] tracking-[-0.1em] [-webkit-text-stroke:2px_#54afff]`;
    if (digits === 3) return `${COUNT_BASE} text-[14px] [-webkit-text-stroke:2.5px_#54afff]`;
    return `${COUNT_BASE} text-[18px] [-webkit-text-stroke:2.5px_#54afff]`;
  }
  if (digits >= 4) {
    return `${COUNT_BASE} text-[16px] tracking-[-0.1em] [-webkit-text-stroke:2px_#54afff] max-[640px]:text-[13px]`;
  }
  if (digits === 3) {
    return `${COUNT_BASE} text-[20px] [-webkit-text-stroke:2.5px_#54afff] max-[640px]:text-[16px]`;
  }
  return `${COUNT_BASE} text-[26px] [-webkit-text-stroke:3px_#54afff] max-[640px]:text-[22px]`;
}

function twelveClass(size) {
  if (size === "sm") {
    return "home-streak-twelve pointer-events-none absolute left-1/2 top-[58%] h-auto w-[24px] max-w-none -translate-x-1/2 -translate-y-1/2 select-none [animation:home-streak-num_2.35s_ease-in-out_infinite] motion-reduce:animate-none";
  }
  if (size === "md") {
    return "home-streak-twelve pointer-events-none absolute left-1/2 top-[58%] h-auto w-[32px] max-w-none -translate-x-1/2 -translate-y-1/2 select-none [animation:home-streak-num_2.35s_ease-in-out_infinite] motion-reduce:animate-none";
  }
  return "home-streak-twelve pointer-events-none absolute left-1/2 top-[58%] h-auto w-[46px] max-w-none -translate-x-1/2 -translate-y-1/2 select-none [animation:home-streak-num_2.35s_ease-in-out_infinite] motion-reduce:animate-none max-[640px]:w-[36px]";
}

function StreakBadgeArt({ count, size = "lg" }) {
  const showTwelveArt = count === 12;
  const digits = String(count).length;

  return (
    <>
      <span
        className="home-streak-glow pointer-events-none absolute bottom-[4%] left-[8%] right-[8%] top-[22%] rounded-full [animation:home-streak-glow_2.2s_ease-in-out_infinite] [background:radial-gradient(circle,rgba(90,176,255,0.55)_0%,transparent_72%)] motion-reduce:animate-none"
        aria-hidden="true"
      />
      <span className="home-streak-inner absolute inset-0 origin-[50%_88%] [animation:home-streak-flicker_2.35s_ease-in-out_infinite] motion-reduce:animate-none [.home-streak-badge:hover_&]:[animation-duration:1.15s]">
        <img
          src={streakFlame}
          alt=""
          className="home-streak-flame pointer-events-none absolute inset-0 h-full w-full max-w-none select-none object-contain"
          draggable="false"
        />
        {showTwelveArt ? (
          <img src={streakTwelve} alt="" className={twelveClass(size)} draggable="false" />
        ) : (
          <span className={countClass(size, digits)} data-digits={digits}>
            {count}
          </span>
        )}
      </span>
    </>
  );
}

export default function StreakBadge({
  streak = 0,
  size = "md",
  onClick,
  className = "",
}) {
  const count = Math.max(0, Math.floor(Number(streak) || 0));
  const tier = getStreakBadgeTier(count);
  if (!tier) return null;

  const sizeClass =
    size === "sm"
      ? "h-[58px] w-[42px]"
      : size === "lg"
        ? "h-[120px] w-[86px]"
        : "h-[80px] w-[58px]";

  const classes = [
    "streak-badge",
    `streak-badge--${tier}`,
    `streak-badge--${size}`,
    "relative inline-block shrink-0 border-0 bg-transparent p-0 leading-[0] opacity-100 [filter:drop-shadow(0_8px_14px_rgba(51,153,255,0.28))]",
    sizeClass,
    onClick ? "cursor-pointer" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  if (onClick) {
    return (
      <button
        type="button"
        className={classes}
        aria-label={`${count} day streak`}
        onClick={onClick}
      >
        <StreakBadgeArt count={count} size={size} />
      </button>
    );
  }

  return (
    <span className={classes} aria-label={`${count} day streak`} role="img">
      <StreakBadgeArt count={count} size={size} />
    </span>
  );
}

export { StreakBadgeArt };
