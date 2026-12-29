import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { voucherAPI } from "../../services/api";
import { isGoalFlow } from "../../utils/onboardingGate";
import { isStaffAdmin } from "../../utils/adminRoles";
import { trackHealthEvent } from "../../utils/healthEvents";
import { HOME_PILL_SM, HOME_PILL_GHOST, HOME_PILL_BLUE } from "../homepage/homeShellStyles";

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
    <div className="goal-prompt fixed inset-0 z-[80] flex items-end justify-center bg-[rgba(12,21,32,0.45)] p-[16px]" role="dialog" aria-modal="true" aria-labelledby="goal-prompt-title">
      <article className="mb-[12px] w-[min(420px,100%)] rounded-[24px] bg-white p-[22px] text-[#0c1520]">
        <h2 id="goal-prompt-title" className="mb-[8px] mt-0 text-[22px]">Set a goal, get {discountPercent}% off</h2>
        <p className="m-0 leading-[1.5] text-[#454c53]">
          Pick one voucher you want. Earn its price in Ruchi Credits within 14 days and the discount unlocks.
          Everything you earn counts: surveys, your profile and streak bonuses. Spending Ruchi Credits elsewhere never takes away from your progress.
        </p>
        <div className="goal-prompt-actions mt-[18px] flex justify-end gap-[8px]">
          <button type="button" className={`${HOME_PILL_SM} ${HOME_PILL_GHOST} !border-0`} onClick={snooze}>Not now</button>
          <button
            type="button"
            className={`${HOME_PILL_SM} ${HOME_PILL_BLUE}`}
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
