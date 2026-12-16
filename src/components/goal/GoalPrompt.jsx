import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { voucherAPI } from "../../services/api";
import { isGoalFlow } from "../../utils/onboardingGate";
import { isStaffAdmin } from "../../utils/adminRoles";
import { trackHealthEvent } from "../../utils/healthEvents";
import "../../components/onboarding/onboarding.css";

const SNOOZE_KEY = "eruchi_goal_prompt_until";

export default function GoalPrompt() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [discountPercent, setDiscountPercent] = useState(15);
  const promptIdRef = useRef("");

  useEffect(() => {
    if (!user || isStaffAdmin(user.role) || isGoalFlow(user)) return undefined;
    let cancel = false;
    let until = 0;
    try {
      until = Number(localStorage.getItem(SNOOZE_KEY)) || 0;
    } catch {
      until = 0;
    }
    if (until > Date.now()) return undefined;
    voucherAPI.getGoal({ skipErrorToast: true, skipAuthRedirect: true })
      .then((res) => {
        if (cancel || res.data?.goal) return;
        setDiscountPercent(Number(res.data?.nextDiscountPercent) || 15);
        const promptId = crypto.randomUUID();
        promptIdRef.current = promptId;
        trackHealthEvent("goal_prompt_shown", { eventId: `goal_prompt_shown:${promptId}` });
        setOpen(true);
      })
      .catch(() => {});
    return () => {
      cancel = true;
    };
  }, [user]);

  if (!open) return null;

  const promptId = promptIdRef.current;

  const snooze = () => {
    try {
      localStorage.setItem(SNOOZE_KEY, String(Date.now() + 7 * 24 * 60 * 60 * 1000));
    } catch {
      // ignore
    }
    if (promptId) {
      trackHealthEvent("goal_prompt_snoozed", {
        eventId: `goal_prompt_snoozed:${promptId}`,
        detail: { action: "snooze" },
      });
    }
    setOpen(false);
  };

  return (
    <div className="goal-prompt" role="dialog" aria-modal="true" aria-labelledby="goal-prompt-title">
      <article>
        <h2 id="goal-prompt-title">Set a goal, get {discountPercent}% off</h2>
        <p>
          Pick one voucher you want. Earn its price in Ruchi Credits within 14 days and the discount unlocks.
          Everything you earn counts: surveys, your profile and streak bonuses. Spending Ruchi Credits elsewhere never takes away from your progress.
        </p>
        <div className="goal-prompt-actions">
          <button type="button" className="home-pill home-pill-sm home-pill-ghost" onClick={snooze}>Not now</button>
          <button
            type="button"
            className="home-pill home-pill-sm home-pill-blue"
            onClick={() => {
              if (promptId) {
                trackHealthEvent("goal_prompt_accepted", {
                  eventId: `goal_prompt_accepted:${promptId}`,
                  detail: { action: "accept" },
                });
              }
              setOpen(false);
              const hasCats = Array.isArray(user?.goalCategories) && user.goalCategories.length > 0;
              navigate(hasCats ? "/goal" : "/onboarding/categories");
            }}
          >
            Pick my goal
          </button>
        </div>
      </article>
    </div>
  );
}
