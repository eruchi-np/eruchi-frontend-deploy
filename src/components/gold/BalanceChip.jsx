import React, { forwardRef, useEffect, useRef, useState } from "react";
import CurrencyIcon from "./CurrencyIcon";
import { formatAmount } from "./goldFormat";

const COUNT_MS = 600;
const SETTLE_MS = 1400;

function prefersReducedMotion() {
  return typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
}

/** Counts up to a higher value and reports how much was just earned. */
function useEarnedCount(value) {
  const [shown, setShown] = useState(value);
  const [earned, setEarned] = useState(0);
  const previous = useRef(value);

  useEffect(() => {
    const from = previous.current;
    previous.current = value;
    if (!(value > from) || prefersReducedMotion()) {
      setShown(value);
      if (value > from) setEarned(value - from);
      return undefined;
    }

    setEarned(value - from);
    const start = performance.now();
    let frame = requestAnimationFrame(function step(now) {
      const t = Math.min(1, (now - start) / COUNT_MS);
      setShown(Math.round(from + (value - from) * t));
      if (t < 1) frame = requestAnimationFrame(step);
    });
    return () => cancelAnimationFrame(frame);
  }, [value]);

  useEffect(() => {
    if (!earned) return undefined;
    const timer = setTimeout(() => setEarned(0), SETTLE_MS);
    return () => clearTimeout(timer);
  }, [earned]);

  return [shown, earned];
}

const BalanceChip = forwardRef(function BalanceChip({ credits = 0, gold = 0, light = false, open = false, onOpen }, ref) {
  const [shownCredits, earned] = useEarnedCount(Number(credits) || 0);
  const goldValue = Number(gold) || 0;

  const label = [
    `Your balances: ${formatAmount(credits)} Ruchi Credits`,
    earned ? `, up ${formatAmount(earned)},` : "",
    ` and ${formatAmount(goldValue)} Ruchi Gold. `,
    open ? "Details are open" : "Open details",
  ].join("");

  const seg =
    "inline-flex h-[34px] items-center gap-[5px] rounded-[17px] px-[8px] text-[14px] font-bold leading-none tabular-nums tracking-[-0.01em] transition-[background-color,color] duration-[400ms] [transition-timing-function:ease]";
  const icon = "h-[16px] w-[16px] flex-none";

  return (
    <button
      ref={ref}
      type="button"
      className={`m-0 box-border inline-flex h-[44px] flex-none cursor-pointer items-center rounded-[22px] border-[1.5px] border-solid px-[2px] [font-family:Inter,'Helvetica_Neue',Helvetica,sans-serif] transition-[background-color,border-color,color] duration-300 [transition-timing-function:ease] focus-visible:[outline:2px_solid_#2563eb] focus-visible:outline-offset-2 ${
        light
          ? "border-[rgba(255,255,255,0.92)] bg-[rgba(12,21,32,0.3)] text-white backdrop-blur-[10px]"
          : "border-[#d5deea] bg-[#f3f6fa] text-[#0c1520]"
      }`}
      aria-label={label}
      aria-haspopup="dialog"
      aria-expanded={open}
      onClick={onOpen}
    >
      <span className={`${seg} ${earned ? "bg-[rgba(46,253,212,0.95)] text-[#0c1520]" : ""}`}>
        <CurrencyIcon kind="credits" size={16} className={icon} />
        <span>{formatAmount(shownCredits)}</span>
      </span>
      <span
        className={`h-[18px] w-px flex-none ${light ? "bg-[rgba(255,255,255,0.32)]" : "bg-[#d9e1ec]"}`}
        aria-hidden="true"
      />
      <span className={seg}>
        <CurrencyIcon kind="gold" size={16} className={`${icon}${goldValue ? "" : " opacity-40"}`} />
        <span>{formatAmount(goldValue)}</span>
      </span>
    </button>
  );
});

export default BalanceChip;
