import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { getOfferStock } from "../../utils/pickSurveyOffers";
import {
  canAffordOffer,
  surveysAwayLabel,
} from "../../utils/surveysAway";
import {
  activeGoal,
  goalCardLines,
  goalColor,
  isGoalOffer,
  VOUCHER_CARD_COLORS,
} from "../../utils/voucherGoal";

export const CARD_COLORS = VOUCHER_CARD_COLORS;

function daysLeftLabel(offer) {
  if (offer.validUntil) {
    const days = Math.ceil((new Date(offer.validUntil) - Date.now()) / 86400000);
    if (days <= 0) return "Ended";
    if (days === 1) return "Only 1 day left";
    return `Only ${days} days left`;
  }
  if (offer.expiryDays) {
    return `Valid ${offer.expiryDays} days once claimed`;
  }
  return "";
}

function cardMetaLabel(offer, userCredits, avgSurveyCredits) {
  if (userCredits != null && !canAffordOffer(userCredits, offer)) {
    return (
      surveysAwayLabel(userCredits, offer.creditsRequired, avgSurveyCredits) ||
      daysLeftLabel(offer)
    );
  }
  return daysLeftLabel(offer);
}

function discountLabel(offer) {
  if (offer.discountType === "percentage") return `${offer.discountValue}% off`;
  // Keep the back-face deal short like split-cost “50% OFF” — details live in the title/desc.
  if (offer.discountType === "free_item") return "Free";
  if (offer.discountType === "value_combo") return "Value combo";
  if (offer.discountValue != null && offer.discountValue !== "") {
    return `Rs. ${offer.discountValue} off`;
  }
  return "";
}

function offerBlurb(offer) {
  const desc = String(offer.description || "").trim();
  if (desc) return desc;
  const bits = [offer.title, discountLabel(offer)].filter(Boolean);
  return bits.join(" · ");
}

function GoalProgress({ goal, userCredits }) {
  const lines = goalCardLines(goal, userCredits);
  if (!lines) return null;
  const balanceLine = lines.balanceLabel ? (
    <span className="shop-card-goal-left m-0 text-[11px] font-bold uppercase tracking-[0.08em] text-[rgba(255,255,255,0.92)]">{lines.balanceLabel}</span>
  ) : null;

  if (lines.ready) {
    return (
      <div className="shop-card-goal mt-auto flex w-full flex-col items-center gap-[6px]">
        <span className="shop-card-goal-price text-[15px] font-bold uppercase leading-[1.3] tracking-[0.04em]">{lines.countLabel}</span>
        <span className="shop-card-goal-left m-0 text-[11px] font-bold uppercase tracking-[0.08em] text-[rgba(255,255,255,0.92)]">{lines.earnLabel}</span>
        {balanceLine}
      </div>
    );
  }

  return (
    <div
      className="shop-card-goal mt-auto flex w-full flex-col items-center gap-[6px]"
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={lines.price}
      aria-valuenow={Math.min(lines.earned, lines.price)}
      aria-label={lines.progressLabel}
    >
      <span className="shop-card-goal-count text-[15px] font-bold uppercase leading-[1.3] tracking-[0.04em]">{lines.countLabel}</span>
      <span className="shop-card-goal-track h-[6px] w-[min(100%,11rem)] overflow-hidden rounded-[999px] bg-[rgba(255,255,255,0.28)]" aria-hidden="true">
        <span className="shop-card-goal-fill block h-full rounded-[inherit] bg-white" style={{ width: `${lines.percent}%` }} />
      </span>
      <span className="shop-card-goal-left m-0 text-[11px] font-bold uppercase tracking-[0.08em] text-[rgba(255,255,255,0.92)]">{lines.earnLabel}</span>
      {balanceLine}
    </div>
  );
}

function FitTitle({ text, onActivate }) {
  const ref = useRef(null);

  useLayoutEffect(() => {
    const el = ref.current;
    const parent = el?.parentElement;
    if (!el || !parent) return;

    const fit = () => {
      const style = getComputedStyle(parent);
      const pad = parseFloat(style.paddingTop) + parseFloat(style.paddingBottom);
      const gapSource = style.rowGap && style.rowGap !== "normal" ? style.rowGap : style.gap;
      const gap = parseFloat(gapSource) || 0;
      const others = [...parent.children].filter((node) => node !== el);
      const used = others.reduce((sum, node) => sum + node.offsetHeight, 0);
      const gaps = Math.max(0, parent.children.length - 1) * gap;
      const available = Math.max(0, parent.clientHeight - pad - used - gaps);
      const max = 30;
      const min = 15;
      let low = min;
      let high = max;
      let best = min;

      while (low <= high) {
        const mid = Math.floor((low + high) / 2);
        el.style.fontSize = `${mid}px`;
        if (el.scrollHeight <= available + 1) {
          best = mid;
          low = mid + 1;
        } else {
          high = mid - 1;
        }
      }

      el.style.fontSize = `${best}px`;
    };

    fit();
    let cancelled = false;
    document.fonts?.ready.then(() => {
      if (!cancelled) fit();
    });
    const observer = new ResizeObserver(fit);
    observer.observe(parent);
    return () => {
      cancelled = true;
      observer.disconnect();
    };
  }, [text, Boolean(onActivate)]);

  if (onActivate) {
    return (
      <button
        ref={ref}
        type="button"
        className="shop-card-title m-0 w-full max-w-full cursor-pointer [overflow-wrap:break-word] border-0 bg-transparent px-0 pb-0 pt-[4px] text-center text-[30px] font-extrabold leading-[1.15] text-inherit [font-family:inherit] [letter-spacing:inherit] [white-space:normal] [-webkit-tap-highlight-color:transparent]"
        data-card-action="redeem"
        onClick={onActivate}
      >
        {text}
      </button>
    );
  }

  return (
    <span ref={ref} className="shop-card-title m-0 w-full max-w-full [overflow-wrap:break-word] pt-[4px] text-[30px] font-extrabold leading-[1.15]">
      {text}
    </span>
  );
}

const FINE_HOVER_QUERY = "(hover: hover) and (pointer: fine)";

function canHoverReveal() {
  return (
    typeof window !== "undefined" &&
    window.matchMedia(FINE_HOVER_QUERY).matches
  );
}

function useTitleBuysOnTap() {
  const [buysOnTap, setBuysOnTap] = useState(() => !canHoverReveal());

  useEffect(() => {
    const media = window.matchMedia(FINE_HOVER_QUERY);
    const sync = () => setBuysOnTap(!media.matches);
    sync();
    media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, []);

  return buysOnTap;
}

export default function RewardCard({
  offer,
  index = 0,
  onRedeem,
  onViewStore,
  userCredits,
  avgSurveyCredits,
  goal,
}) {
  const [flipped, setFlipped] = useState(false);
  const titleBuysOnTap = useTitleBuysOnTap();
  const touchRef = useRef({ x: 0, y: 0, moved: false });
  const stockInfo = useMemo(() => getOfferStock(offer), [offer]);
  const isOut = stockInfo !== null && stockInfo.remaining === 0;
  const brandName = offer.business?.brandName || offer.business?.name || "Partner";
  const brandLogo = offer.business?.logo || offer.business?.logoUrl || null;
  const businessId = offer.business?._id;
  const openGoal = activeGoal(goal);
  const isGoal = isGoalOffer(offer, openGoal);
  const color = isGoal
    ? goalColor(offer._id)
    : CARD_COLORS[Math.abs(index) % CARD_COLORS.length];
  const meta = cardMetaLabel(offer, userCredits, avgSurveyCredits);
  const deal = discountLabel(offer);
  const blurb = offerBlurb(offer);
  const goalLines = isGoal ? goalCardLines(openGoal, userCredits) : null;

  const openStore = (event) => {
    event.stopPropagation();
    if (businessId) onViewStore?.(businessId);
  };

  const redeem = (event) => {
    event.stopPropagation();
    if (!isOut) onRedeem?.(offer, index);
  };

  const onTouchStart = (event) => {
    const touch = event.touches?.[0];
    if (!touch) return;
    touchRef.current = { x: touch.clientX, y: touch.clientY, moved: false };
  };

  const onTouchMove = (event) => {
    const touch = event.touches?.[0];
    if (!touch) return;
    const dx = Math.abs(touch.clientX - touchRef.current.x);
    const dy = Math.abs(touch.clientY - touchRef.current.y);
    if (dx > 8 || dy > 8) touchRef.current.moved = true;
  };

  const toggleFlip = (event) => {
    if (isOut) return;
    if (event.target.closest("[data-card-action]")) return;
    if (canHoverReveal()) return;
    // Ignore scroll gestures that end on the card
    if (touchRef.current.moved) return;
    setFlipped((open) => !open);
  };

  return (
    <article
      className={`shop-card group relative min-h-[340px] w-full cursor-pointer border-0 bg-transparent p-0 text-center text-white [font:inherit] [--arch-h:122px] [--panel-ease:cubic-bezier(0.22,1,0.36,1)] [--panel-stagger:0.14s] [--panel-time:0.28s] [transition:transform_var(--panel-time)_var(--panel-ease)] hover:not-[.is-out]:-translate-y-[3px] [&.is-flipped:not(.is-out)]:-translate-y-[3px] [&.is-out]:cursor-not-allowed [&.is-out]:opacity-[0.62] max-[640px]:min-h-[316px] max-[640px]:[--arch-h:130px] [@media(hover:none),_(pointer:coarse)]:[--arch-h:130px] [@media(hover:none),_(pointer:coarse)]:hover:not-[.is-flipped]:translate-y-0 motion-reduce:![transition:none] motion-reduce:[&_*]:![transition:none] motion-reduce:[&_*]:![animation:none] motion-reduce:hover:translate-y-0 ${isOut ? "is-out" : ""} ${flipped ? "is-flipped" : ""}`}
      style={{ "--card": color }}
      onClick={toggleFlip}
      onTouchStart={onTouchStart}
      onTouchMove={onTouchMove}
      onMouseLeave={() => setFlipped(false)}
    >
      <div className="shop-card-shell relative h-full min-h-[340px] overflow-hidden rounded-[6px] bg-[var(--card,#003049)] max-[640px]:min-h-[316px]">
        <button
          type="button"
          className="shop-card-arch absolute left-1/2 top-0 z-[4] flex h-[var(--arch-h)] w-[56%] -translate-x-1/2 cursor-pointer flex-col items-center justify-start rounded-b-[999px] border-0 bg-white px-[12px] pb-[12px] pt-[14px] text-[#0c1520] [font:inherit] disabled:cursor-default"
          data-card-action="store"
          onClick={openStore}
          disabled={!businessId}
          aria-label={businessId ? `View ${brandName} store` : brandName}
        >
          {brandLogo ? (
            <img className="shop-card-logo h-[48px] w-[48px] shrink-0 rounded-[50%] bg-white object-contain [filter:drop-shadow(0_0_0_transparent)] [transition:transform_0.5s_cubic-bezier(0.22,1,0.36,1),box-shadow_0.5s_cubic-bezier(0.22,1,0.36,1),filter_0.5s_cubic-bezier(0.22,1,0.36,1)] [will-change:transform,box-shadow,filter]" src={brandLogo} alt="" />
          ) : (
            <span className="shop-card-initial flex h-[48px] w-[48px] shrink-0 items-center justify-center rounded-[50%] bg-[#f4f6f8] text-[22px] font-bold text-[var(--card,#003049)] [box-shadow:0_0_0_0_transparent] [filter:drop-shadow(0_0_0_transparent)] [transition:transform_0.5s_cubic-bezier(0.22,1,0.36,1),box-shadow_0.5s_cubic-bezier(0.22,1,0.36,1),filter_0.5s_cubic-bezier(0.22,1,0.36,1)] [will-change:transform,box-shadow,filter]">
              {brandName.charAt(0).toUpperCase()}
            </span>
          )}
          <span className="shop-card-brand mt-[6px] line-clamp-2 text-[11px] font-bold leading-[1.2] tracking-[-0.01em] text-[#0c1520] [transition:color_0.5s_cubic-bezier(0.22,1,0.36,1)]">{brandName}</span>
          {businessId ? (
            <span className="shop-card-view-merchant mt-[4px] hidden text-[9px] font-bold uppercase leading-[1.2] tracking-[0.12em] text-[#3399ff] max-[640px]:block [@media(hover:none),_(pointer:coarse)]:block">View Merchant</span>
          ) : null}
        </button>

        <div className="shop-card-body relative min-h-[340px] max-[640px]:min-h-[316px]">
          <div className="shop-card-panel shop-card-front absolute bottom-0 left-0 right-0 top-[var(--arch-h)] z-[1] flex translate-y-0 flex-col items-center gap-[10px] px-[24px] pb-[18px] pt-[16px] opacity-100 visible [transition:opacity_var(--panel-time)_var(--panel-ease),transform_var(--panel-time)_var(--panel-ease),visibility_0s_linear_0s] group-hover:pointer-events-none group-hover:invisible group-hover:-translate-y-[8px] group-hover:opacity-0 group-hover:[transition:opacity_var(--panel-stagger)_var(--panel-ease),transform_var(--panel-stagger)_var(--panel-ease),visibility_0s_linear_var(--panel-stagger)] group-[.is-flipped]:pointer-events-none group-[.is-flipped]:invisible group-[.is-flipped]:-translate-y-[8px] group-[.is-flipped]:opacity-0 group-[.is-out]:pointer-events-auto group-[.is-out]:visible group-[.is-out]:translate-y-0 group-[.is-out]:opacity-100 max-[640px]:px-[20px] max-[640px]:pb-[16px] max-[640px]:pt-[14px] [@media(hover:none),_(pointer:coarse)]:group-hover:pointer-events-auto [@media(hover:none),_(pointer:coarse)]:group-hover:visible [@media(hover:none),_(pointer:coarse)]:group-hover:translate-y-0 [@media(hover:none),_(pointer:coarse)]:group-hover:opacity-100 [@media(hover:none),_(pointer:coarse)]:group-[.is-flipped]:pointer-events-none [@media(hover:none),_(pointer:coarse)]:group-[.is-flipped]:invisible [@media(hover:none),_(pointer:coarse)]:group-[.is-flipped]:-translate-y-[8px] [@media(hover:none),_(pointer:coarse)]:group-[.is-flipped]:opacity-0 motion-reduce:![transition:none]">
            <FitTitle
              text={offer.title}
              onActivate={titleBuysOnTap ? redeem : undefined}
            />
            {isGoal ? <span className="shop-goal-tag inline-flex self-center rounded-[999px] bg-white px-[8px] py-[2px] text-[12px] font-bold text-[#0c1520]">Your goal</span> : null}
            {isGoal ? (
              <GoalProgress goal={openGoal} userCredits={userCredits} />
            ) : (
              <span className="shop-card-credits m-0 block max-w-[17rem] pt-[18px] text-[14px] font-medium uppercase leading-[1.4] tracking-[0.05em]">{offer.creditsRequired || 0} Ruchi Credits</span>
            )}
            {!isGoal && userCredits != null && Number(offer.creditsRequired) > Number(userCredits) ? (
              <span className="shop-card-goal-track h-[6px] w-[min(100%,11rem)] overflow-hidden rounded-[999px] bg-[rgba(255,255,255,0.28)]" aria-hidden="true">
                <span
                  className="shop-card-goal-fill block h-full rounded-[inherit] bg-white"
                  style={{ width: `${Math.min(100, (Number(userCredits) / Number(offer.creditsRequired)) * 100)}%` }}
                />
              </span>
            ) : null}
            {meta && !isGoal ? <span className="shop-card-meta mt-auto pt-[8px] text-[10px] tracking-[0.04em] text-[rgba(255,255,255,0.78)]">{meta}</span> : null}
          </div>

          <div className="shop-card-panel shop-card-back pointer-events-none absolute bottom-0 left-0 right-0 top-[var(--arch-h)] z-[2] flex translate-y-[10px] flex-col items-center gap-[10px] px-[24px] pb-[18px] pt-[16px] opacity-0 invisible [transition:opacity_var(--panel-time)_var(--panel-ease),transform_var(--panel-time)_var(--panel-ease),visibility_0s_linear_0s] group-hover:pointer-events-auto group-hover:visible group-hover:translate-y-0 group-hover:opacity-100 group-hover:[transition:opacity_var(--panel-time)_var(--panel-ease)_var(--panel-stagger),transform_var(--panel-time)_var(--panel-ease)_var(--panel-stagger),visibility_0s_linear_var(--panel-stagger)] group-[.is-flipped]:pointer-events-auto group-[.is-flipped]:visible group-[.is-flipped]:translate-y-0 group-[.is-flipped]:opacity-100 group-[.is-out]:pointer-events-none group-[.is-out]:invisible group-[.is-out]:translate-y-[10px] group-[.is-out]:opacity-0 max-[640px]:px-[20px] max-[640px]:pb-[16px] max-[640px]:pt-[14px] [@media(hover:none),_(pointer:coarse)]:group-hover:pointer-events-none [@media(hover:none),_(pointer:coarse)]:group-hover:invisible [@media(hover:none),_(pointer:coarse)]:group-hover:translate-y-[10px] [@media(hover:none),_(pointer:coarse)]:group-hover:opacity-0 [@media(hover:none),_(pointer:coarse)]:group-[.is-flipped]:pointer-events-auto [@media(hover:none),_(pointer:coarse)]:group-[.is-flipped]:visible [@media(hover:none),_(pointer:coarse)]:group-[.is-flipped]:translate-y-0 [@media(hover:none),_(pointer:coarse)]:group-[.is-flipped]:opacity-100 motion-reduce:![transition:none]">
            <div
              className="shop-card-back-scroll flex min-h-0 w-full [flex:1_1_auto] flex-col items-center gap-[10px] overflow-x-hidden overflow-y-auto overscroll-contain [-ms-overflow-style:none] [scrollbar-width:none] [-webkit-overflow-scrolling:touch] [&::-webkit-scrollbar]:hidden"
              data-card-action="scroll"
              onClick={(event) => event.stopPropagation()}
              onWheel={(event) => event.stopPropagation()}
            >
              {titleBuysOnTap ? (
                <button
                  type="button"
                  className="shop-card-back-title m-0 w-full flex-none cursor-pointer border-0 bg-transparent p-0 text-center text-[15px] font-bold leading-[1.3] text-inherit [font-family:inherit] [letter-spacing:inherit] [white-space:normal] [-webkit-tap-highlight-color:transparent]"
                  data-card-action="redeem"
                  onClick={redeem}
                >
                  {offer.title}
                </button>
              ) : (
                <p className="shop-card-back-title m-0 w-full flex-none text-[15px] font-bold leading-[1.3]">{offer.title}</p>
              )}
              <p className="shop-card-back-desc m-0 w-full flex-none text-[15px] font-normal leading-[1.5] text-[rgba(255,255,255,0.92)]">{blurb}</p>
            </div>
            {deal ? <p className="shop-card-back-deal m-0 flex-none text-[11px] font-bold uppercase tracking-[0.08em]">{deal}</p> : null}
            {isGoal ? (
              <p className="shop-card-goal-note m-0 text-[11px] font-bold uppercase tracking-[0.08em] text-[rgba(255,255,255,0.92)]">{goalLines?.backLabel}</p>
            ) : null}
            <div className="shop-card-back-actions mb-0 mt-[2px] flex w-full flex-none flex-col flex-nowrap items-center justify-center gap-[8px]">
              {stockInfo?.isMonthly && stockInfo.remaining > 0 ? (
                <p className="shop-card-stock-left mb-[4px] mt-0 w-full text-center text-[11px] font-medium tracking-[0.02em] text-[rgba(255,255,255,0.78)]">
                  {stockInfo.remaining} left this month
                </p>
              ) : null}
              <button
                type="button"
                className="shop-card-redeem h-[38px] min-w-[118px] cursor-pointer rounded-[999px] border-0 bg-white px-[22px] text-[11px] font-bold uppercase tracking-[0.12em] text-[var(--card,#003049)] [font-family:inherit] [line-height:inherit] [transition:transform_0.45s_var(--panel-ease,cubic-bezier(0.22,1,0.36,1)),background-color_0.35s_ease] hover:not-disabled:-translate-y-px disabled:cursor-not-allowed disabled:opacity-60 motion-reduce:![transition:none] motion-reduce:hover:translate-y-0"
                data-card-action="redeem"
                onClick={redeem}
                disabled={isOut}
              >
                Buy
              </button>
            </div>
          </div>
        </div>
      </div>

      {isOut && (
        <span className="shop-card-sold absolute inset-0 z-[6] flex items-center justify-center bg-[rgba(12,21,32,0.48)] text-[12px] font-bold uppercase tracking-[0.16em] text-white">
          {stockInfo?.isMonthly ? 'Sold out this month' : 'Sold Out'}
        </span>
      )}
    </article>
  );
}
