import React from "react";
import { Link } from "react-router-dom";
import {
  daysLeftLabel,
  goalColor,
  goalUntilLabel,
  surveysForCredits,
} from "../../utils/voucherGoal";
import "../onboarding/onboarding.css";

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
          className={`goal-panel is-unlocked${compact ? " is-compact" : ""}`}
          style={{ "--goal": goalColor(goal.offerId) }}
        >
          <div className="goal-panel-unlocked-top">
            <h2>{name}</h2>
            <span className="goal-panel-unlocked-badge">Unlocked</span>
          </div>
          <p className="goal-panel-unlocked-price">
            <b>{price}</b> instead of {full || price} Ruchi Credits
          </p>
          {gated ? (
            <p className="goal-panel-unlocked-copy">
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
            <p className="goal-panel-unlocked-copy">
              Your balance is {balance} Ruchi Credits. Earn {short} more to buy.
            </p>
          ) : (
            <p className="goal-panel-unlocked-copy">
              {until ? `Yours until ${until}. ` : ""}
              {saved > 0
                ? `Buy it for ${saved} fewer Ruchi Credits.`
                : "Buy it at the goal price."}
            </p>
          )}
          {note ? <p className="goal-panel-note">{note}</p> : null}
          {gated ? (
            <Link
              to={needsStep2 ? "/complete-basic-info" : "/complete-profile"}
              className="goal-panel-unlocked-buy"
            >
              {needsStep2 ? "Add the last details" : "Finish my profile"}
            </Link>
          ) : short > 0 ? (
            <div className="goal-panel-actions">
              <button type="button" className="goal-panel-unlocked-buy" disabled>
                Buy for {price} Ruchi Credits
              </button>
              {action || (
                <Link to="/standalone-surveys" state={{ scrollToCatalog: true }} className="home-pill home-pill-sm home-pill-white">
                  Find a survey
                </Link>
              )}
            </div>
          ) : openBuy ? (
            <button type="button" className="goal-panel-unlocked-buy" onClick={openBuy}>
              Buy for {price} Ruchi Credits
            </button>
          ) : (
            <Link to="/shop" className="goal-panel-unlocked-buy">
              Buy for {price} Ruchi Credits
            </Link>
          )}
        </article>
      );
    }

    return (
      <article className={`goal-panel ${compact ? "is-compact" : ""}`} style={{ "--goal": goalColor(goal.offerId) }}>
        <div className="goal-panel-top">
          {onLogoClick ? (
            <button
              type="button"
              className="goal-panel-logo is-button"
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
            <span className="goal-panel-logo">
              <img src={goal.businessLogo} alt="" />
            </span>
          ) : (
            <span className="goal-panel-logo" aria-hidden="true">{(goal.businessName || "R").charAt(0)}</span>
          )}
          <div>
            <h2>{name}</h2>
            <p>
              Buy for <b>{price}</b> instead of {full || price} Ruchi Credits
            </p>
          </div>
        </div>
      <div
        className="goal-panel-bar"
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
        <p className="goal-panel-meta">
          <span>
            {earned} of {price} Ruchi Credits
          </span>
          <span>{daysLeftLabel(goal.endsAt)}</span>
        </p>
        {!compact && left > 0 ? (
          <p className="goal-panel-sub">{sub || defaultProgressSub(left)}</p>
        ) : null}
        {note ? <p className="goal-panel-note">{note}</p> : null}
        {action ? <div className="goal-panel-actions">{action}</div> : null}
      </article>
    );
  }

  if (ended?.kind === "bought") {
    const until = goalUntilLabel(ended.endsAt);
    return (
      <article className="goal-panel goal-panel-ended">
        <h2>Bought. Enjoy it.</h2>
        <p>{until ? `Your next goal opens on ${until}.` : "Your next goal opens when this window ends."}</p>
      </article>
    );
  }

  if (ended?.kind === "ended_short") {
    const earned = Number(ended.earned) || 0;
    const price = Number(ended.goalPrice) || 0;
    return (
      <article className="goal-panel goal-panel-ended">
        <h2>
          Your goal ended at {earned} of {price}
        </h2>
        <p>
          Every Ruchi Credit you earned is still yours. Pick your next goal. The same voucher is fine, progress starts from zero.
        </p>
        {onPickGoal ? (
          <button type="button" className="home-pill home-pill-sm home-pill-blue" onClick={onPickGoal}>
            Pick my next goal
          </button>
        ) : (
          <Link to="/goal" className="home-pill home-pill-sm home-pill-blue">
            Pick my next goal
          </Link>
        )}
      </article>
    );
  }

  if (ended?.kind === "ended_unlocked") {
    const discount = Number(ended.discountPercent) || 15;
    return (
      <article className="goal-panel goal-panel-ended">
        <h2>Your {discount}% off has ended</h2>
        <p>You reached your goal but the 14 days closed before you bought. Pick your next goal and get right back to it!</p>
        {onPickGoal ? (
          <button type="button" className="home-pill home-pill-sm home-pill-blue" onClick={onPickGoal}>
            Pick my next goal
          </button>
        ) : (
          <Link to="/goal" className="home-pill home-pill-sm home-pill-blue">
            Pick my next goal
          </Link>
        )}
      </article>
    );
  }

  if (!goal && invite) {
    const discount = Number(nextDiscountPercent) || 15;
    return (
      <article className="goal-panel goal-panel-invite">
        <h2>Set a goal, get {discount}% off</h2>
        <p>
          Pick one voucher. Earn its price in Ruchi Credits within 14 days and the discount is yours.
        </p>
        {action ? <div className="goal-panel-invite-action">{action}</div> : null}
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
      <p className="goal-panel-note">
        <b>Before you buy, finish a short profile.</b> It takes a few minutes, is worth +{worth} Ruchi Credits and counts towards your goal.{" "}
        <Link to="/complete-profile">Finish my profile</Link>
      </p>
    );
  }
  return (
    <p className="goal-panel-note">
      <b>One quick step left before you buy.</b> “A few more details” takes about a minute and is worth +5 Ruchi Credits.{" "}
      <Link to="/complete-basic-info">Add the last details</Link>
    </p>
  );
}
