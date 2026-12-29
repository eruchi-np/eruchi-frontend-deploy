import React, { useEffect, useRef } from "react";
import { gsap } from "gsap";

const RING_R = 96;
const RING_C = 2 * Math.PI * RING_R;
const RING_GAP = RING_C * 0.24;
const RING_TRACK = RING_C - RING_GAP;

// Ring, value and unit sizes per place the ring is used.
const SIZES = {
  default: {
    ring: "h-[min(280px,64vw)] w-[min(280px,64vw)] max-[640px]:h-[210px] max-[640px]:w-[210px]",
    value: "text-[clamp(52px,8vw,72px)] max-[640px]:text-[48px]",
    unit: "text-[11px]",
  },
  hero: {
    ring: "h-[min(200px,48vw)] w-[min(200px,48vw)] shrink-0 max-[1024px]:h-[min(168px,46vw)] max-[1024px]:w-[min(168px,46vw)]",
    value: "text-[clamp(52px,8vw,72px)] max-[1024px]:text-[36px]",
    unit: "text-[11px] max-[1024px]:text-[10px]",
  },
  standard: {
    ring: "h-[min(168px,40vw)] w-[min(168px,40vw)] shrink-0 max-[1024px]:h-[112px] max-[1024px]:w-[112px]",
    value: "text-[clamp(36px,6vw,48px)] max-[1024px]:text-[30px]",
    unit: "text-[10px] max-[1024px]:text-[9px]",
  },
};

function prefersReducedMotion() {
  return (
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

export default function CreditArc({
  amount,
  compactLabel = false,
  variant = "balance",
  size = "default",
}) {
  const end = Math.max(0, Number(amount) || 0);
  const isEarned = variant === "earned";
  const arcRef = useRef(null);
  const valueRef = useRef(null);
  const look = SIZES[size] || SIZES.default;

  useEffect(() => {
    const arc = arcRef.current;
    const label = valueRef.current;
    if (!arc || !label) return undefined;

    const apply = (t) => {
      const eased = Math.max(0, Math.min(1, t));
      const filled = RING_TRACK * eased;
      arc.setAttribute("stroke-dasharray", `${filled} ${RING_C}`);
      const value = Math.round(end * eased);
      label.textContent = isEarned
        ? `+${value}`
        : value.toLocaleString();
    };

    if (prefersReducedMotion()) {
      apply(1);
      return undefined;
    }

    apply(0);
    const state = { t: 0 };
    const tween = gsap.to(state, {
      t: 1,
      duration: 1.5,
      delay: 0.35,
      ease: "power3.out",
      overwrite: true,
      onUpdate: () => apply(state.t),
      onComplete: () => apply(1),
    });

    return () => {
      tween.kill();
    };
  }, [end, isEarned]);

  const labelBase = "m-0 font-semibold tracking-[0.04em]";

  return (
    <div
      className={`relative ${look.ring}`}
      aria-label={
        isEarned
          ? `${end} Ruchi Credits earned`
          : `${end} Ruchi Credits in your balance`
      }
    >
      <svg className="block h-full w-full" viewBox="0 0 240 240" fill="none">
        <circle
          cx="120"
          cy="120"
          r={RING_R}
          stroke="rgba(255,255,255,0.28)"
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={`${RING_TRACK} ${RING_GAP}`}
          transform="rotate(133 120 120)"
        />
        <circle
          ref={arcRef}
          cx="120"
          cy="120"
          r={RING_R}
          stroke="#fff"
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={`0 ${RING_C}`}
          transform="rotate(133 120 120)"
        />
      </svg>
      <div
        className={`absolute inset-[18%] flex flex-col items-center justify-center text-center text-white${
          isEarned ? " gap-[6px]" : ""
        }`}
      >
        {compactLabel || isEarned ? null : (
          <p className={`${labelBase} ${look.unit} text-[rgba(255,255,255,0.72)]`}>Your balance</p>
        )}
        <p
          className={`${
            isEarned ? "m-0" : "mx-0 mb-[2px] mt-[4px]"
          } font-bold leading-[0.9] tracking-[-0.05em] ${look.value}`}
          ref={valueRef}
        >
          {isEarned ? "+0" : "0"}
        </p>
        <p
          className={`${labelBase} ${look.unit} ${
            isEarned ? "text-[rgba(255,255,255,0.88)]" : "text-[rgba(255,255,255,0.72)]"
          }`}
        >
          Ruchi Credits
        </p>
      </div>
    </div>
  );
}
