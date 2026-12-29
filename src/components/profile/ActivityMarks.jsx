import { Flame } from "lucide-react";

function Triangle({ up }) {
  return (
    <svg className="activity-delta-mark h-[8px] w-[10px] shrink-0 fill-current" viewBox="0 0 10 8" aria-hidden="true">
      {up ? <polygon points="5,0 10,8 0,8" /> : <polygon points="0,0 10,0 5,8" />}
    </svg>
  );
}

export function CreditDelta({ amount, placeholder = true }) {
  const value = amount == null ? null : Number(amount);
  if (value == null || Number.isNaN(value) || value === 0) {
    return placeholder ? <span className="activity-dash font-semibold text-[#94a3b8]">—</span> : null;
  }

  const up = value > 0;
  const credits = Math.abs(value);
  return (
    <span className={up ? "activity-delta activity-delta-up inline-flex items-center gap-[6px] whitespace-nowrap text-[13px] font-semibold text-[#16a34a]" : "activity-delta activity-delta-down inline-flex items-center gap-[6px] whitespace-nowrap text-[13px] font-semibold text-[#dc2626]"}>
      <Triangle up={up} />
      {credits} credits
    </span>
  );
}

export function SurveyStreakMark({ type, streakAfter, placeholder = true }) {
  if (type === "survey_completed" && streakAfter != null) {
    return (
      <span className="activity-streak inline-flex items-center gap-[4px] whitespace-nowrap text-[13px] font-semibold text-[#ea580c]" title={`Streak ${streakAfter}`}>
        <Flame size={13} aria-hidden="true" />
        {streakAfter}
      </span>
    );
  }

  if (type === "streak_lost") {
    return <span className="activity-streak-lost whitespace-nowrap text-[13px] font-semibold text-[#dc2626]">Streak lost</span>;
  }

  if (type === "streak_reward" && streakAfter != null) {
    return <span className="activity-streak inline-flex items-center gap-[4px] whitespace-nowrap text-[13px] font-semibold text-[#ea580c]">Streak {streakAfter}</span>;
  }

  return placeholder ? <span className="activity-dash font-semibold text-[#94a3b8]">—</span> : null;
}
