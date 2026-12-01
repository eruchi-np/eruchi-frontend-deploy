import React from "react";
import { Link } from "react-router-dom";
import {
  daysLeftLabel,
  goalColor,
  surveysForCredits,
} from "../../utils/voucherGoal";
import "../onboarding/onboarding.css";

export default function GoalPanel({
  goal,
  invite = false,
  note = "",
  sub = "",
  action = null,
  compact = false,
}) {
  if (!goal && invite) {
    return (
      <article className="goal-panel goal-panel-invite">
        <h2>Set a goal, get 15% off</h2>
        <p>
          Pick one voucher you want. Earn its price in Ruchi Credits within 14 days and the discount unlocks.
          Everything you earn counts: surveys, your profile and streak bonuses. Spending Ruchi Credits elsewhere never takes away from your progress.
        </p>
        {action}
      </article>
    );
  }

  if (!goal) return null;

  const price = Number(goal.goalPrice) || 0;
  const full = Number(goal.fullPrice) || 0;
  const earned = Number(goal.earned) || 0;
  const left = Math.max(0, price - earned);
  const percent = price > 0 ? Math.min(100, (earned / price) * 100) : 0;
  const title = goal.title || "Your voucher";
  const name = goal.businessName ? `${goal.businessName}. ${title}` : title;

  return (
    <article className={`goal-panel ${compact ? "is-compact" : ""}`} style={{ "--goal": goalColor(goal.offerId) }}>
      <div className="goal-panel-top">
        {goal.businessLogo ? (
          <img className="goal-panel-logo" src={goal.businessLogo} alt="" />
        ) : (
          <span className="goal-panel-logo" aria-hidden="true">{(goal.businessName || "R").charAt(0)}</span>
        )}
        <div>
          <h2>{name}</h2>
          <p>Buy for <b>{price}</b> instead of {full || price} Ruchi Credits</p>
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
      </div>
      <p className="goal-panel-meta">
        <span>{earned} of {price} Ruchi Credits</span>
        <span>{daysLeftLabel(goal.endsAt)}</span>
      </p>
      {!compact && left > 0 ? (
        <p className="goal-panel-sub">
          {sub || (
            <>
              <b>{left} more</b> Ruchi Credits to go. About {surveysForCredits(left)} {surveysForCredits(left) === 1 ? "survey" : "surveys"}.
            </>
          )}
        </p>
      ) : null}
      {note ? <p className="goal-panel-note">{note}</p> : null}
      {action}
    </article>
  );
}

export function GoalProfileNote({ user }) {
  if (!user) return null;
  const needsProfile = !user.isProfileComplete;
  const needsStep2 = !user.isRegistrationComplete;
  if (!needsProfile && !needsStep2) return null;
  if (!needsProfile && needsStep2) {
    return (
      <p className="goal-panel-note">
        <b>One quick step left before you buy.</b> “A few more details” takes about a minute and is worth +5 Ruchi Credits.{" "}
        <Link to="/complete-basic-info">Add the last details</Link>
      </p>
    );
  }
  return (
    <p className="goal-panel-note">
      <b>Before you buy, finish a short profile.</b> It takes a few minutes, is worth +15 Ruchi Credits and counts towards your goal.{" "}
      <Link to="/complete-profile">Finish my profile</Link>
    </p>
  );
}
