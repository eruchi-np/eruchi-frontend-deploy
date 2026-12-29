import React from "react";
import { Link } from "react-router-dom";
import {
  daysLeftLabel,
  goalColor,
  goalUntilLabel,
  surveysForCredits,
} from "../../utils/voucherGoal";
import { HOME_PILL_SM, HOME_PILL_BLUE, HOME_PILL_WHITE } from "../homepage/homeShellStyles";

function defaultProgressSub(left) {
  const surveys = surveysForCredits(left);
  if (surveys <= 1) {
    return (
      <>
        Only <b>{left} more</b> Ruchi Credits. One survey does it.
      </>
    );
  }
  return (
    <>
      <b>{left} more</b> Ruchi Credits to go. About {surveys}{" "}
      {surveys === 1 ? "survey" : "surveys"}.
    </>
  );
}

export default function GoalPanel({
  goal,
  ended = null,
  invite = false,
  note = "",
  sub = "",
  action = null,
  compact = false,
  userCredits = null,
  user = null,
  pendingCredits = 0,
  onLogoClick = null,
  onBuy = null,
  onPickGoal = null,
  nextDiscountPercent = 15,
}) {
  if (goal) {
    const price = Number(goal.goalPrice) || 0;
    const full = Number(goal.fullPrice) || 0;
    const earned = Number(goal.earned) || 0;
    const left = Math.max(0, price - earned);
    const unlocked = goal.unlocked === true;
    const percent = price > 0 ? Math.min(100, (earned / price) * 100) : 0;
    const title = goal.title || "Your voucher";
    const name = goal.businessName ? `${goal.businessName}. ${title}` : title;
    const openBuy = onBuy || onLogoClick;
    const saved = Math.max(0, full - price);
    const until = goalUntilLabel(goal.endsAt);
    const balance = userCredits == null ? null : Math.max(0, Math.round(Number(userCredits) || 0));
    const short = balance == null ? null : Math.max(0, price - balance);
    const needsProfile = Boolean(user) && !user.isProfileComplete;
    const needsStep2 = Boolean(user) && user.isProfileComplete && !user.isRegistrationComplete;
    const gated = needsProfile || needsStep2;

    if (unlocked) {
      return (
        <article
          className={`goal-panel mb-[28px] mt-0 rounded-[22px] bg-[var(--goal,#007f5f)] p-[18px] text-white is-unlocked${compact ? " is-compact" : ""}`}
          style={{ "--goal": goalColor(goal.offerId) }}
        >
          <div className="goal-panel-unlocked-top flex items-start justify-between gap-[12px]">
            <h2 className="m-0 min-w-0 flex-1 line-clamp-2 text-[18px] leading-[1.3]">{name}</h2>
            <span className="goal-panel-unlocked-badge inline-flex min-h-[28px] flex-none items-center justify-center rounded-[999px] bg-white px-[12px] text-[11px] font-bold uppercase tracking-[0.06em] text-[#0c1520]">Unlocked</span>
          </div>
          <p className="goal-panel-unlocked-price mb-0 mt-[16px] text-[clamp(22px,4.5vw,28px)] font-bold leading-[1.2] tracking-[-0.03em] [&_b]:font-extrabold">
            <b>{price}</b> instead of {full || price} Ruchi Credits
          </p>
          {gated ? (
            <p className="goal-panel-unlocked-copy mb-0 mt-[10px] text-[14px] leading-[1.45] text-[rgba(255,255,255,0.92)]">
              {needsStep2 ? (
                <>
                  One quick step left before you buy. “A few more details” takes about a minute and is worth +5 Ruchi Credits.
                </>
              ) : (
                <>
                  One step before your first purchase: finish your profile. It is worth +
                  {(user?.isRegistrationComplete ? 10 : 15)} Ruchi Credits.
                </>
              )}
            </p>
          ) : short > 0 ? (
            <p className="goal-panel-unlocked-copy mb-0 mt-[10px] text-[14px] leading-[1.45] text-[rgba(255,255,255,0.92)]">
              Your balance is {balance} Ruchi Credits. Earn {short} more to buy.
            </p>
          ) : (
            <p className="goal-panel-unlocked-copy mb-0 mt-[10px] text-[14px] leading-[1.45] text-[rgba(255,255,255,0.92)]">
              {until ? `Yours until ${until}. ` : ""}
              {saved > 0
                ? `Buy it for ${saved} fewer Ruchi Credits.`
                : "Buy it at the goal price."}
            </p>
          )}
          {note ? <p className="goal-panel-note m-0 text-[14px] leading-[1.45] [&_a]:font-bold [&_a]:text-[#0c1520]">{note}</p> : null}
          {gated ? (
            <Link
              to={needsStep2 ? "/complete-basic-info" : "/complete-profile"}
              className="goal-panel-unlocked-buy mt-[18px] flex min-h-[48px] w-full cursor-pointer items-center justify-center rounded-[999px] border-0 bg-white px-[18px] text-[15px] font-bold text-[#0c1520] no-underline [font:inherit] [font-size:15px] [font-weight:700] [text-decoration:none!important] hover:bg-[#f3f5f7] disabled:cursor-not-allowed disabled:opacity-[0.55]"
            >
              {needsStep2 ? "Add the last details" : "Finish my profile"}
            </Link>
          ) : short > 0 ? (
            <div className="goal-panel-actions mt-[14px] flex flex-wrap items-center justify-between gap-[12px] [&_.home-pill]:mt-0 [&_.home-pill]:w-auto [&_.home-pill]:min-w-fit [&_.home-pill]:whitespace-nowrap [&_.home-pill]:[text-decoration:none!important] [&_.home-pill:first-child]:mr-auto [&_.home-pill-white]:bg-white [&_.home-pill-white]:text-[#0c1520]">
              <button type="button" className="goal-panel-unlocked-buy mt-[18px] flex min-h-[48px] w-full cursor-pointer items-center justify-center rounded-[999px] border-0 bg-white px-[18px] text-[15px] font-bold text-[#0c1520] no-underline [font:inherit] [font-size:15px] [font-weight:700] [text-decoration:none!important] hover:bg-[#f3f5f7] disabled:cursor-not-allowed disabled:opacity-[0.55]" disabled>
                Buy for {price} Ruchi Credits
              </button>
              {action || (
                <Link to="/standalone-surveys" state={{ scrollToCatalog: true }} className={`${HOME_PILL_SM} ${HOME_PILL_WHITE} mt-0 w-auto min-w-fit whitespace-nowrap`}>
                  Find a survey
                </Link>
              )}
            </div>
          ) : openBuy ? (
            <button type="button" className="goal-panel-unlocked-buy mt-[18px] flex min-h-[48px] w-full cursor-pointer items-center justify-center rounded-[999px] border-0 bg-white px-[18px] text-[15px] font-bold text-[#0c1520] no-underline [font:inherit] [font-size:15px] [font-weight:700] [text-decoration:none!important] hover:bg-[#f3f5f7] disabled:cursor-not-allowed disabled:opacity-[0.55]" onClick={openBuy}>
              Buy for {price} Ruchi Credits
            </button>
          ) : (
            <Link to="/shop" className="goal-panel-unlocked-buy mt-[18px] flex min-h-[48px] w-full cursor-pointer items-center justify-center rounded-[999px] border-0 bg-white px-[18px] text-[15px] font-bold text-[#0c1520] no-underline [font:inherit] [font-size:15px] [font-weight:700] [text-decoration:none!important] hover:bg-[#f3f5f7] disabled:cursor-not-allowed disabled:opacity-[0.55]">
              Buy for {price} Ruchi Credits
            </Link>
          )}
        </article>
      );
    }

    return (
      <article className={`goal-panel mb-[28px] mt-0 rounded-[22px] bg-[var(--goal,#007f5f)] p-[18px] text-white ${compact ? "is-compact" : ""}`} style={{ "--goal": goalColor(goal.offerId) }}>
        <div className="goal-panel-top flex items-start gap-[12px]">
          {onLogoClick ? (
            <button
              type="button"
              className="goal-panel-logo inline-flex h-[44px] w-[44px] flex-none items-center justify-center overflow-hidden rounded-[12px] border-0 bg-white p-0 font-bold text-[#0c1520] [&_img]:block [&_img]:h-full [&_img]:w-full [&_img]:object-contain is-button cursor-pointer"
              onClick={onLogoClick}
              aria-label="Open reward"
            >
              {goal.businessLogo ? (
                <img src={goal.businessLogo} alt="" />
              ) : (
                <span aria-hidden="true">{(goal.businessName || "R").charAt(0)}</span>
              )}
            </button>
          ) : goal.businessLogo ? (
            <span className="goal-panel-logo inline-flex h-[44px] w-[44px] flex-none items-center justify-center overflow-hidden rounded-[12px] border-0 bg-white p-0 font-bold text-[#0c1520] [&_img]:block [&_img]:h-full [&_img]:w-full [&_img]:object-contain">
              <img src={goal.businessLogo} alt="" />
            </span>
          ) : (
            <span className="goal-panel-logo inline-flex h-[44px] w-[44px] flex-none items-center justify-center overflow-hidden rounded-[12px] border-0 bg-white p-0 font-bold text-[#0c1520] [&_img]:block [&_img]:h-full [&_img]:w-full [&_img]:object-contain" aria-hidden="true">{(goal.businessName || "R").charAt(0)}</span>
          )}
          <div>
            <h2 className="mb-[4px] mt-0 line-clamp-2 text-[18px] leading-[1.3]">{name}</h2>
            <p className="m-0 text-[14px] leading-[1.45]">
              Buy for <b>{price}</b> instead of {full || price} Ruchi Credits
            </p>
          </div>
        </div>
      <div
        className="goal-panel-bar mt-[14px] flex h-[8px] overflow-hidden rounded-[999px] bg-[rgba(255,255,255,0.28)] [&_i]:block [&_i]:h-full [&_i]:flex-none [&_i]:bg-white [&_u]:block [&_u]:h-full [&_u]:flex-none [&_u]:bg-[rgba(255,255,255,0.42)] [&_u]:no-underline"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={price}
        aria-valuenow={Math.min(earned, price)}
      >
        <i style={{ width: `${percent}%` }} />
        {(() => {
          const pending = Math.max(0, Math.round(Number(pendingCredits) || 0));
          if (!(pending > 0) || !(price > 0)) return null;
          const pendingPct = Math.min(100 - percent, (pending / price) * 100);
          if (pendingPct <= 0) return null;
          return <u style={{ width: `${pendingPct}%` }} aria-hidden="true" />;
        })()}
      </div>
        <p className="goal-panel-meta mb-0 mt-[14px] flex justify-between gap-[12px] text-[14px] leading-[1.45]">
          <span>
            {earned} of {price} Ruchi Credits
          </span>
          <span>{daysLeftLabel(goal.endsAt)}</span>
        </p>
        {!compact && left > 0 ? (
          <p className="goal-panel-sub m-0 text-[14px] leading-[1.45]">{sub || defaultProgressSub(left)}</p>
        ) : null}
        {note ? <p className="goal-panel-note m-0 text-[14px] leading-[1.45] [&_a]:font-bold [&_a]:text-[#0c1520]">{note}</p> : null}
        {action ? <div className="goal-panel-actions mt-[14px] flex flex-wrap items-center justify-between gap-[12px] [&_.home-pill]:mt-0 [&_.home-pill]:w-auto [&_.home-pill]:min-w-fit [&_.home-pill]:whitespace-nowrap [&_.home-pill]:[text-decoration:none!important] [&_.home-pill:first-child]:mr-auto [&_.home-pill-white]:bg-white [&_.home-pill-white]:text-[#0c1520]">{action}</div> : null}
      </article>
    );
  }

  if (ended?.kind === "bought") {
    const until = goalUntilLabel(ended.endsAt);
    return (
      <article className="goal-panel goal-panel-ended mb-[28px] mt-0 flex flex-col items-start gap-[14px] rounded-[22px] border border-solid border-[#e4e8ee] bg-white px-[28px] pb-[26px] pt-[28px] text-[#0c1520]">
        <h2 className="m-0 block text-[clamp(20px,2.4vw,24px)] font-bold leading-[1.2] tracking-[-0.03em]">Bought. Enjoy it.</h2>
        <p className="m-0 max-w-[46ch] text-[15px] leading-[1.55] text-[#5b6168]">{until ? `Your next goal opens on ${until}.` : "Your next goal opens when this window ends."}</p>
      </article>
    );
  }

  if (ended?.kind === "ended_short") {
    const earned = Number(ended.earned) || 0;
    const price = Number(ended.goalPrice) || 0;
    return (
      <article className="goal-panel goal-panel-ended mb-[28px] mt-0 flex flex-col items-start gap-[14px] rounded-[22px] border border-solid border-[#e4e8ee] bg-white px-[28px] pb-[26px] pt-[28px] text-[#0c1520]">
        <h2 className="m-0 block text-[clamp(20px,2.4vw,24px)] font-bold leading-[1.2] tracking-[-0.03em]">
          Your goal ended at {earned} of {price}
        </h2>
        <p className="m-0 max-w-[46ch] text-[15px] leading-[1.55] text-[#5b6168]">
          Every Ruchi Credit you earned is still yours. Pick your next goal. The same voucher is fine, progress starts from zero.
        </p>
        {onPickGoal ? (
                    <button type="button" className={`${HOME_PILL_SM} ${HOME_PILL_BLUE} mt-[4px] w-auto min-w-fit whitespace-nowrap`} onClick={onPickGoal}>
            Pick my next goal
          </button>
        ) : (
                    <Link to="/goal" className={`${HOME_PILL_SM} ${HOME_PILL_BLUE} mt-[4px] w-auto min-w-fit whitespace-nowrap`}>
            Pick my next goal
          </Link>
        )}
      </article>
    );
  }

  if (ended?.kind === "ended_unlocked") {
    const discount = Number(ended.discountPercent) || 15;
    return (
      <article className="goal-panel goal-panel-ended mb-[28px] mt-0 flex flex-col items-start gap-[14px] rounded-[22px] border border-solid border-[#e4e8ee] bg-white px-[28px] pb-[26px] pt-[28px] text-[#0c1520]">
        <h2 className="m-0 block text-[clamp(20px,2.4vw,24px)] font-bold leading-[1.2] tracking-[-0.03em]">Your {discount}% off has ended</h2>
        <p className="m-0 max-w-[46ch] text-[15px] leading-[1.55] text-[#5b6168]">You reached your goal but the 14 days closed before you bought. Pick your next goal and get right back to it!</p>
        {onPickGoal ? (
                    <button type="button" className={`${HOME_PILL_SM} ${HOME_PILL_BLUE} mt-[4px] w-auto min-w-fit whitespace-nowrap`} onClick={onPickGoal}>
            Pick my next goal
          </button>
        ) : (
                    <Link to="/goal" className={`${HOME_PILL_SM} ${HOME_PILL_BLUE} mt-[4px] w-auto min-w-fit whitespace-nowrap`}>
            Pick my next goal
          </Link>
        )}
      </article>
    );
  }

  if (!goal && invite) {
    const discount = Number(nextDiscountPercent) || 15;
    return (
      <article className="goal-panel goal-panel-invite mb-[28px] mt-0 flex flex-col items-start gap-[14px] rounded-[22px] border border-solid border-[#e4e8ee] bg-white px-[28px] pb-[26px] pt-[28px] text-[#0c1520] [&_a]:font-bold [&_a]:text-[#0c1520]">
        <h2 className="m-0 block text-[clamp(20px,2.4vw,24px)] font-bold leading-[1.2] tracking-[-0.03em]">Set a goal, get {discount}% off</h2>
        <p className="m-0 max-w-[46ch] text-[15px] leading-[1.55] text-[#5b6168]">
          Pick one voucher. Earn its price in Ruchi Credits within 14 days and the discount is yours.
        </p>
        {action ? <div className="goal-panel-invite-action mt-[6px] [&_.home-pill]:mt-0 [&_.home-pill]:w-auto [&_.home-pill]:min-w-fit [&_.home-pill]:whitespace-nowrap [&_.home-pill]:[text-decoration:none!important]">{action}</div> : null}
      </article>
    );
  }

  return null;
}

export function GoalProfileNote({ user }) {
  if (!user) return null;
  const needsProfile = !user.isProfileComplete;
  const needsStep2 = !user.isRegistrationComplete;
  if (!needsProfile && !needsStep2) return null;
  if (needsProfile) {
    const worth = needsStep2 ? 15 : 10;
    return (
      <p className="goal-panel-note mt-[12px] [&_a]:font-bold [&_a]:text-[#0c1520]">
        <b>Before you buy, finish a short profile.</b> It takes a few minutes, is worth +{worth} Ruchi Credits and counts towards your goal.{" "}
        <Link to="/complete-profile">Finish my profile</Link>
      </p>
    );
  }
  return (
    <p className="goal-panel-note mt-[12px] [&_a]:font-bold [&_a]:text-[#0c1520]">
      <b>One quick step left before you buy.</b> “A few more details” takes about a minute and is worth +5 Ruchi Credits.{" "}
      <Link to="/complete-basic-info">Add the last details</Link>
    </p>
  );
}
