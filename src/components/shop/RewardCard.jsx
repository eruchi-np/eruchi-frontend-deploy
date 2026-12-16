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
    <span className="shop-card-goal-left">{lines.balanceLabel}</span>
  ) : null;

  if (lines.ready) {
    return (
      <div className="shop-card-goal">
        <span className="shop-card-goal-price">{lines.countLabel}</span>
        <span className="shop-card-goal-left">{lines.earnLabel}</span>
        {balanceLine}
      </div>
    );
  }

  return (
    <div
      className="shop-card-goal"
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={lines.price}
      aria-valuenow={Math.min(lines.earned, lines.price)}
      aria-label={lines.progressLabel}
    >
      <span className="shop-card-goal-count">{lines.countLabel}</span>
      <span className="shop-card-goal-track" aria-hidden="true">
        <span className="shop-card-goal-fill" style={{ width: `${lines.percent}%` }} />
      </span>
      <span className="shop-card-goal-left">{lines.earnLabel}</span>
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
        className="shop-card-title"
        data-card-action="redeem"
        onClick={onActivate}
      >
        {text}
      </button>
    );
  }

  return (
    <span ref={ref} className="shop-card-title">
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
      className={`shop-card ${isOut ? "is-out" : ""} ${flipped ? "is-flipped" : ""}`}
      style={{ "--card": color }}
      onClick={toggleFlip}
      onTouchStart={onTouchStart}
      onTouchMove={onTouchMove}
      onMouseLeave={() => setFlipped(false)}
    >
      <div className="shop-card-shell">
        <button
          type="button"
          className="shop-card-arch"
          data-card-action="store"
          onClick={openStore}
          disabled={!businessId}
          aria-label={businessId ? `View ${brandName} store` : brandName}
        >
          {brandLogo ? (
            <img className="shop-card-logo" src={brandLogo} alt="" />
          ) : (
            <span className="shop-card-initial">{brandName.charAt(0).toUpperCase()}</span>
          )}
          <span className="shop-card-brand">{brandName}</span>
          {businessId ? (
            <span className="shop-card-view-merchant">View Merchant</span>
          ) : null}
        </button>

        <div className="shop-card-body">
          <div className="shop-card-panel shop-card-front">
            <FitTitle
              text={offer.title}
              onActivate={titleBuysOnTap ? redeem : undefined}
            />
            {isGoal ? <span className="shop-goal-tag">Your goal</span> : null}
            {isGoal ? (
              <GoalProgress goal={openGoal} userCredits={userCredits} />
            ) : (
              <span className="shop-card-credits">{offer.creditsRequired || 0} Ruchi Credits</span>
            )}
            {!isGoal && userCredits != null && Number(offer.creditsRequired) > Number(userCredits) ? (
              <span className="shop-card-goal-track" aria-hidden="true">
                <span
                  className="shop-card-goal-fill"
                  style={{ width: `${Math.min(100, (Number(userCredits) / Number(offer.creditsRequired)) * 100)}%` }}
                />
              </span>
            ) : null}
            {meta && !isGoal ? <span className="shop-card-meta">{meta}</span> : null}
          </div>

          <div className="shop-card-panel shop-card-back">
            <div
              className="shop-card-back-scroll"
              data-card-action="scroll"
              onClick={(event) => event.stopPropagation()}
              onWheel={(event) => event.stopPropagation()}
            >
              {titleBuysOnTap ? (
                <button
                  type="button"
                  className="shop-card-back-title"
                  data-card-action="redeem"
                  onClick={redeem}
                >
                  {offer.title}
                </button>
              ) : (
                <p className="shop-card-back-title">{offer.title}</p>
              )}
              <p className="shop-card-back-desc">{blurb}</p>
            </div>
            {deal ? <p className="shop-card-back-deal">{deal}</p> : null}
            {isGoal ? (
              <p className="shop-card-goal-note">{goalLines?.backLabel}</p>
            ) : null}
            <div className="shop-card-back-actions">
              {stockInfo?.isMonthly && stockInfo.remaining > 0 ? (
                <p className="shop-card-stock-left">
                  {stockInfo.remaining} left this month
                </p>
              ) : null}
              <button
                type="button"
                className="shop-card-redeem"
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
        <span className="shop-card-sold">
          {stockInfo?.isMonthly ? 'Sold out this month' : 'Sold Out'}
        </span>
      )}
    </article>
  );
}
