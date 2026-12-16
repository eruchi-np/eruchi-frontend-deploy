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

  return (
    <button
      ref={ref}
      type="button"
      className={`gold-bal ${light ? "gold-bal-light" : "gold-bal-solid"}`}
      aria-label={label}
      aria-haspopup="dialog"
      aria-expanded={open}
      onClick={onOpen}
    >
      <span className={`gold-bal-seg ${earned ? "is-earning" : ""}`}>
        <CurrencyIcon kind="credits" size={16} />
        <span>{formatAmount(shownCredits)}</span>
      </span>
      <span className="gold-bal-dv" aria-hidden="true" />
      <span className={`gold-bal-seg ${goldValue ? "" : "is-empty"}`}>
        <CurrencyIcon kind="gold" size={16} />
        <span>{formatAmount(goldValue)}</span>
      </span>
    </button>
  );
});

export default BalanceChip;
