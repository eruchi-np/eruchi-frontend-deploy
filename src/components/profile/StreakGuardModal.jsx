import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Shield, X } from "lucide-react";
import toast from "react-hot-toast";
import { userAPI } from "../../services/api";
import { STREAK_GUARD_OPTIONS } from "../../utils/streakGuard";

export default function StreakGuardModal({
  credits = 0,
  streakGuardDays = 0,
  canPurchase = true,
  cooldownDays = 0,
  onClose,
  onPurchased,
}) {
  const [buying, setBuying] = useState(null);
  const [pending, setPending] = useState(null);

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e) => {
      if (e.key !== "Escape") return;
      if (pending && buying == null) {
        setPending(null);
        return;
      }
      onClose?.();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose, pending, buying]);

  const handleBuy = async (days) => {
    setBuying(days);
    try {
      const res = await userAPI.purchaseStreakGuard(days, { skipErrorToast: true });
      toast.success(res.data?.message || "Streak Guard purchased");
      onPurchased?.(res.data?.data || {});
      onClose?.();
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not buy Streak Guard");
      setPending(null);
    } finally {
      setBuying(null);
    }
  };

  return createPortal(
    <div
      className="profile-guard-overlay fixed inset-0 z-[200] flex items-center justify-center bg-[rgba(8,18,32,0.45)] p-[20px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="streak-guard-title"
      onClick={onClose}
    >
      <div className="profile-guard-modal relative w-[min(420px,100%)] rounded-[24px] bg-white px-[24px] pb-[24px] pt-[28px] shadow-[0_24px_60px_rgba(12,21,32,0.18)]" onClick={(e) => e.stopPropagation()}>
        <div className="profile-guard-head mb-[14px] flex items-center justify-between">
          <div className="profile-guard-icon flex h-[44px] w-[44px] items-center justify-center rounded-[14px] bg-[#e8f2fb] text-[#5ba8e8]">
            <Shield size={22} />
          </div>
          <button type="button" className="profile-guard-close inline-flex h-[34px] w-[34px] cursor-pointer items-center justify-center rounded-[999px] border-0 bg-[#f3f5f7] text-[#5b6470]" onClick={onClose} aria-label="Close">
            <X size={18} />
          </button>
        </div>

        {pending ? (
          <>
            <h2 id="streak-guard-title" className="mb-[8px] mt-0 text-[24px] font-bold tracking-[-0.03em] text-[#0c1520]">Are you sure?</h2>
            <p className="mb-[12px] mt-0 text-[14px] leading-[1.5] text-[#8a8f96]">
              Buy {pending.label} for {pending.credits} Ruchi Credits? You can only buy one Guard
              every 15 days.
            </p>
            <div className="profile-guard-confirm-actions mt-[20px] grid grid-cols-[1fr_1.4fr] gap-[10px]">
              <button
                type="button"
                className="profile-guard-confirm-cancel h-[44px] cursor-pointer rounded-[999px] border-0 bg-[#f3f5f7] text-[13px] font-bold text-[#5b6470] disabled:cursor-not-allowed disabled:opacity-70"
                disabled={buying != null}
                onClick={() => setPending(null)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="profile-guard-confirm-buy h-[44px] cursor-pointer rounded-[999px] border-0 bg-[#3399ff] text-[13px] font-bold text-[#0c1520] disabled:cursor-not-allowed disabled:opacity-70"
                disabled={buying != null}
                onClick={() => handleBuy(pending.days)}
              >
                {buying === pending.days ? "Buying..." : `Buy · ${pending.credits} Credits`}
              </button>
            </div>
          </>
        ) : (
          <>
            <h2 id="streak-guard-title" className="mb-[8px] mt-0 text-[24px] font-bold tracking-[-0.03em] text-[#0c1520]">Streak Guard</h2>
            <p className="mb-[12px] mt-0 text-[14px] leading-[1.5] text-[#8a8f96]">
              Miss a day and your streak stays intact. A 1 day guard covers one missed day; a 2 day
              guard covers two. You can buy one Guard every 15 days.
            </p>
            {streakGuardDays > 0 && (
              <p className="profile-guard-active mb-[12px] mt-0 text-[14px] font-semibold leading-[1.5] !text-[#16365c]">
                You have {streakGuardDays} day{streakGuardDays === 1 ? "" : "s"} of Guard Active.
              </p>
            )}
            {!canPurchase && (
              <p className="profile-guard-wait mb-[12px] mt-0 text-[14px] font-semibold leading-[1.5] !text-[#c2410c]">
                Available in {cooldownDays} day{cooldownDays === 1 ? "" : "s"}.
              </p>
            )}
            <div className="profile-guard-options mt-[16px] grid gap-[10px]">
              {STREAK_GUARD_OPTIONS.map((option) => {
                const tooPoor = credits < option.credits;
                const disabled = !canPurchase || tooPoor || buying != null;
                return (
                  <button
                    key={option.days}
                    type="button"
                    className="profile-guard-option grid cursor-pointer grid-cols-[minmax(0,1fr)_7.5rem] items-center gap-x-[16px] rounded-[16px] border-[1.5px] border-solid border-[#e6eaee] bg-white px-[16px] py-[14px] text-left disabled:cursor-not-allowed disabled:opacity-100"
                    disabled={disabled}
                    onClick={() => setPending(option)}
                  >
                    <span className="profile-guard-option-copy flex min-w-0 flex-col items-start justify-center gap-[3px]">
                      <strong className="text-[15px] font-bold leading-[1.2] text-[#0c1520]">{option.label}</strong>
                      <span className="text-[12px] font-medium normal-case leading-[1.2] tracking-normal text-[#8a8f96]">{option.credits} Ruchi Credits</span>
                    </span>
                    <span className={`profile-guard-option-cta flex h-[36px] items-center justify-center whitespace-nowrap rounded-[999px] px-[12px] text-[11px] font-bold uppercase tracking-[0.08em] ${disabled ? "bg-[#e8eef5] text-[#5ba8e8]" : "bg-[#3399ff] text-[#0c1520]"}`}>
                      {tooPoor ? "Need credits" : `${option.credits} Credits`}
                    </span>
                  </button>
                );
              })}
            </div>
          </>
        )}
      </div>
    </div>,
    document.body
  );
}
