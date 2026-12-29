import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AlertCircle, Check, ChevronDown, ChevronRight, Loader2, Shield, ShieldCheck } from "lucide-react";
import toast from "react-hot-toast";
import { userAPI, voucherAPI } from "../../services/api";
import { getNextStreakBonus } from "../../utils/streakBonus";
import { useAuth } from "../../context/AuthContext";
import StreakGuardModal from "../../components/profile/StreakGuardModal";
import { CreditDelta, SurveyStreakMark } from "../../components/profile/ActivityMarks";
import { initProfileCinema } from "../../components/profile/profileCinema";
import sectionIcon from "../../assets/home/features/opinions.png";
import skyBg from "../../assets/home/sky.jpg";
import mks1kBadge from "../../assets/mks-1k-badge.jpg";
import profileNoteIcon from "../../assets/goal-icons/profile-note-person.svg";
import { HOME_PAGE } from "../../components/homepage/homeShellStyles";
import { adminHomePath, isStaffAdmin } from "../../utils/adminRoles";
import { isGoalFlow } from "../../utils/onboardingGate";
import { BASIC_DETAILS_CREDITS, PROFILE_COMPLETION_1_CREDITS } from "../../utils/onboardingCredits";
import { PROFILE_REFRESH_BLOCKED, PROFILE_REFRESH_BODY, PROFILE_REFRESH_TITLE } from "../../utils/profileRefreshCopy";
import { ProfileSurveyPrompt } from "../../components/sec/ProfileSurveySection";
import PushSettings from "../../components/notifications/PushSettings";
import GoalPanel from "../../components/goal/GoalPanel";
import VoucherRedeemModal from "../../components/widgets/VoucherRedeemModal";
import { chargeForOffer, GOAL_SET_TOAST, surveysForCredits } from "../../utils/voucherGoal";

const WEEK_LABELS = ["S", "M", "T", "W", "T", "F", "S"];
const VOUCHER_COLORS = ["#16365c", "#e91e63", "#f5a623", "#16365c"];

const PILL =
  "home-pill inline-flex cursor-pointer appearance-none items-center justify-center rounded-[999px] border-0 text-[12px] font-bold uppercase leading-none tracking-[0.12em] no-underline transition-[transform,box-shadow,background-color,color] duration-[250ms] [transition-timing-function:ease] hover:-translate-y-px active:translate-y-0 active:scale-[0.98]";
const PILL_SM = `${PILL} home-pill-sm h-[42px] px-[22px]`;
const PILL_LG = `${PILL} home-pill-lg h-[50px] px-[28px]`;
const PILL_WHITE = "home-pill-white bg-white text-[#0c1520] [box-shadow:0_8px_24px_rgba(12,21,32,0.12)]";
const PILL_BLUE =
  "home-pill-blue bg-[#3399ff] text-[#0c1520] hover:shadow-[0_10px_24px_rgba(51,153,255,0.28)]";
const PILL_NAVY = "home-pill-navy bg-[#0c1520] text-white";
const PROFILE_BTN =
  "profile-btn inline-flex h-[44px] cursor-pointer items-center justify-center rounded-[999px] px-[22px] text-[12px] font-bold uppercase tracking-[0.12em] transition-[transform,box-shadow,background-color] duration-200 [transition-timing-function:ease] hover:-translate-y-px";
const PROFILE_BTN_OUTLINE = `${PROFILE_BTN} profile-btn-outline border-[1.5px] border-solid border-[#d8dde3] bg-white text-[#0c1520]`;
const PROFILE_BTN_LOGOUT = `${PROFILE_BTN} profile-btn-logout border-0 bg-[#5ba8e8] text-white`;

function nepalParts(date = new Date()) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Kathmandu",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    weekday: "short",
  }).formatToParts(date);
  const get = (type) => parts.find((part) => part.type === type)?.value;
  const weekday = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(get("weekday"));
  const year = Number(get("year"));
  const month = Number(get("month"));
  const day = Number(get("day"));
  return {
    year,
    month,
    day,
    weekday: weekday < 0 ? 0 : weekday,
    key: `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`,
  };
}

function shiftCivilDate(parts, delta) {
  const shifted = new Date(Date.UTC(parts.year, parts.month - 1, parts.day + delta));
  const year = shifted.getUTCFullYear();
  const month = shifted.getUTCMonth() + 1;
  const day = shifted.getUTCDate();
  return {
    year,
    month,
    day,
    weekday: (((parts.weekday + delta) % 7) + 7) % 7,
    key: `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`,
  };
}

function nepalWeekDays(now = new Date()) {
  const today = nepalParts(now);
  const sunday = shiftCivilDate(today, -today.weekday);
  return Array.from({ length: 7 }, (_, i) => shiftCivilDate(sunday, i));
}

function Credits1kBadge() {
  return (
    <span className="profile-1k-badge inline-flex h-[52px] w-[52px] shrink-0 translate-y-[2px] items-center justify-center" title="Reached 1,000 credits">
      <img className="block h-full w-full object-contain" src={mks1kBadge} alt="Reached 1,000 credits" />
    </span>
  );
}

function showCredits1kBadge(user) {
  return Boolean(user?.credits1kBadge);
}

function creditGoal(credits) {
  const caps = [50, 100, 200, 300, 400, 500, 750, 1000, 1500, 2000, 5000];
  return caps.find((cap) => credits <= cap) || credits;
}

function mapActivity(entry) {
  return {
    id: entry._id,
    title: entry.title || "Activity",
    description: entry.description || "",
    creditsDelta: entry.creditsDelta,
    streakAfter: entry.streakAfter,
    createdAt: entry.createdAt,
    type: entry.type,
    meta: entry.meta || null,
  };
}

function easeOutCubic(t) {
  return 1 - (1 - t) ** 3;
}

function useCountUp(target, { duration = 2600, delay = 420 } = {}) {
  const end = Math.max(0, Number(target) || 0);
  const [amount, setAmount] = useState(0);

  useEffect(() => {
    if (typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setAmount(end);
      return undefined;
    }

    setAmount(0);
    let raf = 0;
    let start = null;
    const timeout = window.setTimeout(() => {
      const tick = (now) => {
        if (start == null) start = now;
        const t = Math.min(1, (now - start) / duration);
        setAmount(end * easeOutCubic(t));
        if (t < 1) raf = window.requestAnimationFrame(tick);
      };
      raf = window.requestAnimationFrame(tick);
    }, delay);

    return () => {
      window.clearTimeout(timeout);
      window.cancelAnimationFrame(raf);
    };
  }, [end, duration, delay]);

  return amount;
}

function StatRing({ value, max, color, label, unit, children, delay = 420 }) {
  const r = 62;
  const c = 2 * Math.PI * r;
  const end = Math.max(0, Number(value) || 0);
  const amount = useCountUp(end, { delay });
  const pct = Math.min(1, amount / Math.max(max, 1));
  return (
    <div className="profile-ring relative mx-auto mb-[14px] h-[168px] w-[168px] max-[720px]:h-[148px] max-[720px]:w-[148px]">
      <svg className="h-full w-full" viewBox="0 0 160 160" fill="none">
        <circle cx="80" cy="80" r={r} stroke="#eef1f4" strokeWidth="10" />
        <circle
          className="profile-ring-arc"
          cx="80"
          cy="80"
          r={r}
          stroke={color}
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - pct)}
          transform="rotate(-90 80 80)"
        />
      </svg>
      <div className="profile-ring-inner absolute inset-[18px] flex flex-col items-center justify-center text-center">
        <p className="profile-ring-label m-0 text-[11px] font-semibold text-[#8a8f96]">{label}</p>
        <p className="profile-ring-value mb-0 mt-[2px] text-[42px] font-bold leading-none tracking-[-0.04em] text-[#0c1520] max-[720px]:text-[34px]">{Math.round(amount).toLocaleString()}</p>
        {unit ? <p className="profile-ring-unit mb-0 mt-[6px] text-[11px] text-[#8a8f96]">{unit}</p> : children}
      </div>
    </div>
  );
}

function ProfileShell({ children, footer, shellRef }) {
  return (
    <div className={`${HOME_PAGE} profile-page min-h-screen`} ref={shellRef}>
      <div className="profile-sky relative h-[280px] overflow-hidden bg-[#16365c] after:pointer-events-none after:absolute after:inset-0 after:content-[''] after:[background:linear-gradient(180deg,rgba(8,30,60,0.22)_0%,rgba(8,30,60,0.08)_55%,rgba(8,30,60,0.04)_100%)] max-[720px]:h-[176px]" style={{ "--sky": `url(${skyBg})` }}>
        <div className="home-hero-sky absolute !inset-[-12%] z-0 bg-cover [background-image:var(--sky)] ![background-position:center_8%] ![transform-origin:center_20%] [will-change:transform] motion-reduce:[transform:none!important] motion-reduce:[transition:none]" aria-hidden="true" />
      </div>
      <div className="home-sheet profile-sheet relative z-[2] mt-[-72px] rounded-t-[88px] bg-white pb-0 pt-[48px] max-[1024px]:rounded-t-[56px] max-[720px]:mt-[-48px] max-[720px]:rounded-t-[48px] motion-reduce:[transform:none!important] motion-reduce:[transition:none]">{children}</div>
      {footer}
    </div>
  );
}

export default function Profile() {
  const navigate = useNavigate();
  const { refreshUser, logout, user: authUser } = useAuth();
  const scrollerRef = useRef(null);
  const pageRef = useRef(null);
  const [user, setUser] = useState(null);
  const [vouchers, setVouchers] = useState([]);
  const [activities, setActivities] = useState([]);
  const [weekDone, setWeekDone] = useState(() => WEEK_LABELS.map(() => false));
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [scrollPct, setScrollPct] = useState(0);
  const [thumbW, setThumbW] = useState(32);
  const [showStreakGuard, setShowStreakGuard] = useState(false);
  const [goal, setGoal] = useState(null);
  const [ended, setEnded] = useState(null);
  const [slotOpen, setSlotOpen] = useState(true);
  const [slotAt, setSlotAt] = useState(null);
  const [nextDiscountPercent, setNextDiscountPercent] = useState(15);
  const [goalOffer, setGoalOffer] = useState(null);
  const [openingGoalOffer, setOpeningGoalOffer] = useState(false);
  const [vouchersOpen, setVouchersOpen] = useState(false);
  const [activityOpen, setActivityOpen] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const [profileRes, voucherRes, activityRes] = await Promise.all([
          userAPI.getProfile(),
          voucherAPI.getMyVouchers({ status: "active", skipErrorToast: true }),
          userAPI.getActivity({ limit: 50, skipErrorToast: true }),
        ]);

        const userData = profileRes?.data?.data?.user;
        if (!userData) throw new Error("Invalid user data");

        if (!userData.isProfileComplete && !isGoalFlow(userData)) {
          navigate("/complete-profile", { replace: true });
          return;
        }

        setUser(userData);
        try {
          const goalRes = await voucherAPI.getGoal({ skipErrorToast: true });
          setGoal(goalRes.data?.goal || null);
          setEnded(goalRes.data?.ended || null);
          setSlotOpen(goalRes.data?.slotOpen !== false);
          setSlotAt(goalRes.data?.slotAt || null);
          setNextDiscountPercent(Number(goalRes.data?.nextDiscountPercent) || 15);
        } catch {
          setGoal(null);
          setEnded(null);
          setSlotOpen(true);
          setSlotAt(null);
          setNextDiscountPercent(15);
        }

        const nextVouchers = voucherRes?.data?.data || [];
        setVouchers(nextVouchers);

        const nextActivities = (activityRes?.data?.data || []).map(mapActivity);
        setActivities(nextActivities);

        const done = new Set(
          nextActivities
            .filter((row) => row.type === "survey_completed")
            .map((row) => nepalParts(new Date(row.createdAt)).key)
        );
        const streak = Number(userData.streakCount) || 0;
        if (userData.lastStreakDate && streak > 0) {
          const last = nepalParts(new Date(userData.lastStreakDate));
          for (let i = 0; i < Math.min(streak, 7); i += 1) {
            done.add(shiftCivilDate(last, -i).key);
          }
        }
        setWeekDone(nepalWeekDays().map((day) => done.has(day.key)));
      } catch (err) {
        if (err.response?.status === 401) {
          navigate("/login");
          return;
        }
        setError(err.response?.data?.message || "Failed to load profile.");
      } finally {
        setLoading(false);
      }
    })();
  }, [navigate]);

  const syncCarousel = () => {
    const el = scrollerRef.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    setScrollPct(max > 0 ? el.scrollLeft / max : 0);
    setThumbW(Math.max(22, (el.clientWidth / Math.max(el.scrollWidth, 1)) * 100));
  };

  useEffect(() => {
    const el = scrollerRef.current;
    if (!el) return undefined;
    syncCarousel();
    el.addEventListener("scroll", syncCarousel, { passive: true });
    window.addEventListener("resize", syncCarousel);
    return () => {
      el.removeEventListener("scroll", syncCarousel);
      window.removeEventListener("resize", syncCarousel);
    };
  }, [vouchers.length, vouchersOpen, loading]);

  useEffect(() => {
    if (loading || !user) return undefined;
    let revert = () => {};
    let inner = 0;
    const outer = window.requestAnimationFrame(() => {
      inner = window.requestAnimationFrame(() => {
        revert = initProfileCinema(pageRef.current);
      });
    });
    return () => {
      window.cancelAnimationFrame(outer);
      window.cancelAnimationFrame(inner);
      revert();
    };
  }, [loading, user?.id]);

  const handleLogout = async () => {
    await logout();
    navigate("/login", { replace: true });
  };

  const handleLoadRetry = () => {
    if (authUser && !authUser.isProfileComplete && !isGoalFlow(authUser)) {
      navigate("/complete-profile", { replace: true });
      return;
    }
    window.location.reload();
  };

  if (loading) {
    return (
      <ProfileShell shellRef={pageRef}>
        <div className="min-h-[50vh] flex items-center justify-center">
          <div className="text-center">
            <Loader2 className="w-8 h-8 mx-auto mb-4 text-blue-600 animate-spin" />
            <p className="text-gray-400 text-sm">Loading your account...</p>
          </div>
        </div>
      </ProfileShell>
    );
  }

  if (error) {
    return (
      <ProfileShell>
        <div className="min-h-[50vh] flex items-center justify-center p-4">
          <div className="text-center py-20 max-w-xl">
            <AlertCircle className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-medium mb-2">Failed to load your profile</h3>
            <p className="text-gray-500 text-sm mb-6">{error}</p>
            <button type="button" className={`${PILL_SM} ${PILL_NAVY}`} onClick={handleLoadRetry}>
              {authUser && !authUser.isProfileComplete ? "Complete profile" : "Retry"}
            </button>
          </div>
        </div>
      </ProfileShell>
    );
  }

  if (!user) return null;

  const firstName = user.firstName || user.username || "there";
  const streak = Number(user.streakCount) || 0;
  const credits = Number(user.credits) || 0;
  const nextBonus = getNextStreakBonus(streak);
  const streakGoal = nextBonus.rewardCounter + nextBonus.remaining;
  const previewActivities = activities.slice(0, 4);

  const handleGuardPurchased = (data) => {
    setUser((prev) => ({
      ...prev,
      credits: data.credits ?? prev.credits,
      streakCount: data.streakCount ?? prev.streakCount,
      lastStreakDate: data.lastStreakDate ?? prev.lastStreakDate,
      streakGuardDays: data.streakGuardDays ?? prev.streakGuardDays,
      canPurchaseStreakGuard: data.canPurchaseStreakGuard,
      streakGuardCooldownDays: data.streakGuardCooldownDays ?? 0,
    }));
    refreshUser();
  };

  return (
    <ProfileShell shellRef={pageRef}>
      <main className="profile-main mx-auto max-w-[1180px] px-[28px] pb-[72px] pt-[12px] max-[720px]:px-[20px] max-[720px]:pb-[56px] max-[720px]:pt-[8px]">
        {(user.profileSurveyBlocked || user.profileOutdated) && (
          <button
            type="button"
            className="profile-outdated-alert mb-[4px] mt-[8px] flex w-full cursor-pointer items-start gap-[12px] rounded-[16px] border border-solid border-[#f0d56a] bg-[#fff6d8] px-[16px] py-[14px] text-left text-[#6b4e00] [font:inherit] hover:bg-[#ffefb8]"
            onClick={() => navigate("/refresh-profile")}
          >
            <AlertCircle size={20} className="mt-px shrink-0 text-[#c8920a]" aria-hidden="true" />
            <span className="text-[14px] leading-[1.45]">
              <strong className="mb-[2px] block text-[14px] font-bold tracking-[-0.01em]">{PROFILE_REFRESH_TITLE}</strong>
              {PROFILE_REFRESH_BODY}
              {user.profileSurveyBlocked ? ` ${PROFILE_REFRESH_BLOCKED}` : ""}
            </span>
          </button>
        )}
        {!(user.profileSurveyBlocked || user.profileOutdated)
          && (!user.isRegistrationComplete || !user.isProfileComplete) ? (
          <button
            type="button"
            className="profile-add-prompt mb-[4px] mt-[8px] flex w-full cursor-pointer items-center gap-[14px] rounded-[18px] border border-solid border-[#d7e7ff] bg-[#f3f8ff] px-[16px] py-[14px] text-left text-[#0c1520] [font:inherit] hover:bg-[#eaf3ff]"
            onClick={() => navigate(!user.isRegistrationComplete ? "/complete-basic-info" : "/complete-profile")}
          >
            <span className="profile-add-prompt-icon inline-flex h-[40px] w-[40px] shrink-0 items-center justify-center rounded-[999px] bg-[#dcecff]" aria-hidden="true">
              <img className="block h-[22px] w-[22px]" src={profileNoteIcon} alt="" />
            </span>
            <span className="profile-add-prompt-copy min-w-0 flex-1">
              <strong className="mb-[2px] block text-[15px] font-bold tracking-[-0.01em]">
                {goal?.unlocked ? "Finish your profile to buy" : "Add to your profile"}
              </strong>
              <span className="block text-[14px] leading-[1.45] text-[#5b6168]">
                {`A few minutes, +${
                  (!user.isRegistrationComplete ? BASIC_DETAILS_CREDITS : 0)
                  + (!user.isProfileComplete ? PROFILE_COMPLETION_1_CREDITS : 0)
                } Ruchi Credits`}
              </span>
            </span>
            <span className="profile-add-prompt-chevron inline-flex h-[36px] w-[36px] shrink-0 items-center justify-center rounded-[999px] bg-[#0c1520] text-white" aria-hidden="true">
              <ChevronRight size={18} strokeWidth={2.5} />
            </span>
          </button>
        ) : null}
        {!(user.profileSurveyBlocked || user.profileOutdated)
          && user.isRegistrationComplete
          && user.isProfileComplete
          ? <ProfileSurveyPrompt />
          : null}
        <section className="profile-hero grid grid-cols-[minmax(0,1fr)_auto] items-center gap-[48px] pb-[56px] pt-[28px] max-[1024px]:grid-cols-1 max-[1024px]:gap-[32px]">
          <div>
            <div className="profile-hero-name mb-[14px] mt-0 flex flex-wrap items-center gap-x-[12px] gap-y-[8px]">
              <h1 className="m-0 text-[clamp(36px,5vw,58px)] font-bold leading-[1.08] tracking-[-0.038em] text-[#0c1520]">Hi, {firstName}.</h1>
              {showCredits1kBadge(user) ? <Credits1kBadge /> : null}
              <button
                type="button"
                className="profile-guard-btn inline-flex h-[36px] cursor-pointer items-center gap-[6px] rounded-[999px] border-[1.5px] border-solid border-[#d8dde3] bg-white py-0 pl-[10px] pr-[12px] text-[11px] font-bold uppercase tracking-[0.08em] text-[#0c1520]"
                onClick={() => setShowStreakGuard(true)}
              >
                <Shield size={15} />
                Streak Guard
                {Number(user.streakGuardDays) > 0 ? (
                  <span className="inline-flex h-[18px] min-w-[22px] items-center justify-center rounded-[999px] bg-[#16365c] px-[5px] text-[10px] tracking-normal text-white">{user.streakGuardDays}d</span>
                ) : null}
              </button>
            </div>
            <p className="profile-hero-copy mb-[28px] mt-0 max-w-[420px] text-[15px] font-normal leading-[1.65] text-[#8a8f96]">
              A few credits at a time, it adds up. Here&apos;s everything you&apos;ve earned and claimed so far.
            </p>
            <div className="profile-hero-actions flex flex-wrap gap-[10px]">
              <button type="button" className={PROFILE_BTN_OUTLINE} onClick={() => navigate("/edit-profiles")}>
                Edit Profile
              </button>
              <button type="button" className={PROFILE_BTN_LOGOUT} onClick={handleLogout}>
                Logout
              </button>
              {isStaffAdmin(user.role) && (
                <button type="button" className={PROFILE_BTN_OUTLINE} onClick={() => navigate(adminHomePath(user.role))}>
                  <ShieldCheck size={14} className="mr-2" />
                  Admin
                </button>
              )}
            </div>
          </div>

          <div className="profile-stats flex items-start gap-[36px] max-[1024px]:justify-start max-[1024px]:overflow-x-auto">
            <div className="profile-stat w-[188px] text-center max-[720px]:w-[160px]">
              <StatRing
                value={streak}
                max={streakGoal}
                color="#2ed6fd"
                label="Day Streak"
                unit={streak === 1 ? "Day in a row" : "Days in a row"}
                delay={480}
              />
              <div className="profile-week flex justify-center gap-[7px]" aria-label="Surveys completed this week">
                {WEEK_LABELS.map((label, i) => (
                  <div className="profile-week-day flex flex-col items-center gap-[4px]" key={`${label}-${i}`}>
                    <span className="text-[9px] font-semibold text-[#b0b4b8]">{label}</span>
                    <div className={`profile-week-dot grid h-[18px] w-[18px] place-items-center rounded-[50%] border-[1.5px] border-solid text-white [transform-origin:center] ${weekDone[i] ? "is-on border-[#2ed6fd] bg-[#2ed6fd]" : "border-[#dfe3e8] bg-white"}`}>
                      {weekDone[i] && <Check size={11} strokeWidth={3} />}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="profile-stat w-[188px] text-center max-[720px]:w-[160px]">
              <StatRing
                value={credits}
                max={creditGoal(credits)}
                color="#5ba8e8"
                label="Total Credits"
                unit="Credits"
                delay={640}
              />
              <p className="profile-stat-note m-0 text-[12px] leading-[1.45] text-[#8a8f96]">
                You&apos;ve earned {credits} total credits from all your activities.
              </p>
            </div>
          </div>
        </section>

        <GoalPanel
          goal={goal}
          ended={ended}
          invite={!goal && !ended}
          nextDiscountPercent={nextDiscountPercent}
          userCredits={Number(user?.credits) || 0}
          user={user}
          onPickGoal={() => navigate("/goal")}
          onLogoClick={goal?.offerId ? async () => {
            if (openingGoalOffer) return;
            setOpeningGoalOffer(true);
            try {
              const offersRes = await voucherAPI.getOffers({ all: 1, skipErrorToast: true });
              const responseData = offersRes.data?.data || offersRes.data;
              const list = Array.isArray(responseData) ? responseData : [];
              const offer = list.find((item) => String(item._id) === String(goal.offerId));
              if (!offer) {
                toast.error("Could not open that reward.");
                return;
              }
              setGoalOffer(offer);
            } catch {
              toast.error("Could not open that reward.");
            } finally {
              setOpeningGoalOffer(false);
            }
          } : null}
          onBuy={goal?.offerId ? async () => {
            if (openingGoalOffer) return;
            setOpeningGoalOffer(true);
            try {
              const offersRes = await voucherAPI.getOffers({ all: 1, skipErrorToast: true });
              const responseData = offersRes.data?.data || offersRes.data;
              const list = Array.isArray(responseData) ? responseData : [];
              const offer = list.find((item) => String(item._id) === String(goal.offerId));
              if (!offer) {
                toast.error("Could not open that reward.");
                return;
              }
              setGoalOffer(offer);
            } catch {
              toast.error("Could not open that reward.");
            } finally {
              setOpeningGoalOffer(false);
            }
          } : null}
          action={goal && !goal.unlocked ? (
            <button
              type="button"
              className={`${PILL_SM} ${PILL_WHITE}`}
              onClick={() => navigate("/standalone-surveys", { state: { scrollToCatalog: true } })}
            >
              {surveysForCredits(Math.max(0, (Number(goal.goalPrice) || 0) - (Number(goal.earned) || 0))) <= 1
                ? "Take a survey"
                : "Find a survey"}
            </button>
          ) : !goal && !ended ? (
            <button type="button" className={`${PILL_SM} ${PILL_BLUE}`} onClick={() => navigate("/goal")}>
              Pick my goal
            </button>
          ) : null}
        />

        <PushSettings />

        <div className="profile-acc mb-[48px] mt-[8px]">
          <section className="profile-acc-row border-t border-solid border-[#e7e7e7]">
            <h2 className="profile-acc-heading m-0">
              <button
                type="button"
                className="profile-acc-trigger box-border flex min-h-[64px] w-full cursor-pointer items-center gap-[12px] border-0 bg-transparent p-0 text-left text-[#0c1520] [font:inherit]"
                aria-expanded={vouchersOpen}
                aria-controls="profile-vouchers"
                onClick={() => setVouchersOpen((open) => !open)}
              >
                <img className="block h-[32px] w-[32px] shrink-0 object-contain" src={sectionIcon} alt="" />
                <span className="profile-acc-title min-w-0 flex-1 text-[clamp(18px,2.2vw,20px)] font-bold leading-[1.2] tracking-[-0.01em]">Your Vouchers</span>
                <ChevronDown
                  size={22}
                  strokeWidth={2}
                  className={`profile-acc-chevron shrink-0 text-[#0c1520] transition-transform duration-[280ms] [transition-timing-function:cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${vouchersOpen ? "is-open rotate-180" : ""}`}
                  aria-hidden="true"
                />
              </button>
            </h2>
            <div
              className={`profile-acc-collapse grid transition-[grid-template-rows] duration-[340ms] [transition-timing-function:cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${vouchersOpen ? "is-open grid-rows-[1fr]" : "grid-rows-[0fr]"}`}
              id="profile-vouchers"
              inert={!vouchersOpen || undefined}
              aria-hidden={!vouchersOpen}
            >
              <div className="profile-acc-collapse-inner min-h-0 overflow-hidden">
                <div className={`profile-acc-panel pb-[28px] transition-[opacity,transform] duration-[240ms] [transition-timing-function:cubic-bezier(0.22,1,0.36,1)] motion-reduce:translate-y-0 motion-reduce:transition-none ${vouchersOpen ? "translate-y-0 opacity-100" : "-translate-y-[6px] opacity-0"}`}>
                  <div className="profile-acc-sub mb-[20px] mt-0 flex items-center justify-between gap-[16px] max-[720px]:flex-col max-[720px]:items-start">
                    <p className="m-0 min-w-0 flex-1 text-[14px] leading-[1.5] text-[#8a8f96]">Every reward you&apos;ve picked up, all in one place.</p>
                    <button
                      type="button"
                      className={`${PILL} ${PILL_BLUE} profile-view-all !h-[36px] !px-[16px] !text-[12px]`}
                      onClick={() => navigate("/vouchers")}
                    >
                      View All
                    </button>
                  </div>

                  {vouchers.length === 0 ? (
                    <div className="profile-empty w-full px-[16px] py-[36px] text-center text-[14px] text-[#8a8f96]">No vouchers yet. Buy one in Rewards to see it here.</div>
                  ) : (
                    <>
                      <div className="profile-voucher-row flex gap-[16px] overflow-x-auto pb-[8px] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" ref={scrollerRef}>
                        {vouchers.map((voucher, i) => {
                          const snap = voucher.offerSnapshot || {};
                          const logo = snap.imageUrl || snap.brandLogo;
                          const brand = snap.brandName || snap.businessName || "Reward";
                          return (
                            <button
                              key={voucher._id}
                              type="button"
                              className="profile-voucher flex w-[196px] min-h-[268px] shrink-0 grow-0 basis-[196px] cursor-pointer flex-col items-center overflow-hidden rounded-[22px] border-0 px-[14px] pb-[22px] pt-0 text-center text-white transition-[transform,box-shadow] duration-[280ms] [transition-timing-function:ease] hover:-translate-y-[4px] hover:shadow-[0_14px_28px_rgba(12,21,32,0.16)] motion-reduce:transition-none motion-reduce:hover:translate-y-0"
                              style={{ background: VOUCHER_COLORS[i % VOUCHER_COLORS.length] }}
                              onClick={() => navigate(`/vouchers/${voucher._id}`)}
                            >
                              <div className="profile-voucher-cap mb-[18px] flex h-[92px] w-[148px] items-center justify-center rounded-b-[74px] bg-white">
                                {logo ? (
                                  <img className="max-h-[52px] max-w-[72px] object-contain" src={logo} alt={brand} />
                                ) : (
                                  <span className="profile-voucher-initial text-[28px] font-bold text-[#1a2b4a]">{brand.charAt(0).toUpperCase()}</span>
                                )}
                              </div>
                              <p className="profile-voucher-credits mb-[8px] mt-0 text-[22px] font-extrabold tracking-[0.04em]">
                                {voucher.giftedBy ? "GIFT" : `${voucher.creditsSpent ?? 0} CREDITS`}
                              </p>
                              <p className="profile-voucher-title m-0 line-clamp-3 text-[13px] font-medium leading-[1.4] opacity-95">{snap.title || brand}</p>
                            </button>
                          );
                        })}
                      </div>
                      <div className="profile-voucher-scroll mt-[18px] flex justify-center" aria-hidden="true">
                        <div className="home-scroll-track relative h-[4px] w-[min(280px,50%)] overflow-hidden rounded-[999px] bg-[#e6e8eb]">
                          <span
                            className="home-scroll-thumb absolute top-0 h-full rounded-[999px] bg-[#0c1520] [transition:left_0.12s_linear]"
                            style={{
                              width: `${thumbW}%`,
                              left: `${scrollPct * (100 - thumbW)}%`,
                            }}
                          />
                        </div>
                      </div>
                    </>
                  )}

                  <div className="profile-section-cta mt-[22px] flex justify-center">
                    <button type="button" className={`${PILL_LG} ${PILL_NAVY}`} onClick={() => navigate("/shop")}>
                      Buy vouchers
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </section>

          <section className="profile-acc-row border-t border-solid border-[#e7e7e7]">
            <h2 className="profile-acc-heading m-0">
              <button
                type="button"
                className="profile-acc-trigger box-border flex min-h-[64px] w-full cursor-pointer items-center gap-[12px] border-0 bg-transparent p-0 text-left text-[#0c1520] [font:inherit]"
                aria-expanded={activityOpen}
                aria-controls="profile-activity"
                onClick={() => setActivityOpen((open) => !open)}
              >
                <img className="block h-[32px] w-[32px] shrink-0 object-contain" src={sectionIcon} alt="" />
                <span className="profile-acc-title min-w-0 flex-1 text-[clamp(18px,2.2vw,20px)] font-bold leading-[1.2] tracking-[-0.01em]">Activity</span>
                <ChevronDown
                  size={22}
                  strokeWidth={2}
                  className={`profile-acc-chevron shrink-0 text-[#0c1520] transition-transform duration-[280ms] [transition-timing-function:cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${activityOpen ? "is-open rotate-180" : ""}`}
                  aria-hidden="true"
                />
              </button>
            </h2>
            <div
              className={`profile-acc-collapse grid transition-[grid-template-rows] duration-[340ms] [transition-timing-function:cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${activityOpen ? "is-open grid-rows-[1fr]" : "grid-rows-[0fr]"}`}
              id="profile-activity"
              inert={!activityOpen || undefined}
              aria-hidden={!activityOpen}
            >
              <div className="profile-acc-collapse-inner min-h-0 overflow-hidden">
                <div className={`profile-acc-panel pb-[28px] transition-[opacity,transform] duration-[240ms] [transition-timing-function:cubic-bezier(0.22,1,0.36,1)] motion-reduce:translate-y-0 motion-reduce:transition-none ${activityOpen ? "translate-y-0 opacity-100" : "-translate-y-[6px] opacity-0"}`}>
                  <div className="profile-acc-sub mb-[20px] mt-0 flex items-center justify-between gap-[16px] max-[720px]:flex-col max-[720px]:items-start">
                    <p className="m-0 min-w-0 flex-1 text-[14px] leading-[1.5] text-[#8a8f96]">Surveys, vouchers, streaks, and more — all in one place.</p>
                    <button
                      type="button"
                      className={`${PILL} ${PILL_BLUE} profile-view-all !h-[36px] !px-[16px] !text-[12px]`}
                      onClick={() => navigate("/survey-history")}
                    >
                      View All
                    </button>
                  </div>

                  {previewActivities.length === 0 ? (
                    <div className="profile-empty w-full px-[16px] py-[36px] text-center text-[14px] text-[#8a8f96]">No activity yet. Take a survey or claim a voucher to see it here.</div>
                  ) : (
                    <div className="profile-surveys flex flex-col">
                      {previewActivities.map((item) => (
                        <div className="profile-survey grid grid-cols-[48px_minmax(0,1.4fr)_minmax(160px,auto)_auto] items-center gap-[16px] border-b border-solid border-[#eef1f4] py-[18px] last:border-b-0 max-[720px]:grid-cols-[44px_minmax(0,1fr)_auto] max-[720px]:items-start max-[720px]:gap-x-[12px] max-[720px]:gap-y-[8px] max-[720px]:[grid-template-areas:'icon_copy_view'_'icon_meta_view']" key={item.id}>
                          <div className="profile-survey-icon h-[48px] w-[48px] shrink-0 rounded-[10px] bg-[#d7ebff] max-[720px]:h-[44px] max-[720px]:w-[44px] max-[720px]:[grid-area:icon]" aria-hidden="true" />
                          <div className="profile-survey-copy max-[720px]:[grid-area:copy]">
                            <h3 className="mb-[4px] mt-0 overflow-hidden text-ellipsis whitespace-nowrap text-[15px] font-bold text-[#0c1520]">{item.title}</h3>
                            <p className="m-0 line-clamp-2 text-[12.5px] leading-[1.45] text-[#8a8f96]">{item.description || " "}</p>
                          </div>
                          <div className="profile-survey-meta flex items-center justify-end gap-[28px] whitespace-nowrap text-[13px] font-semibold text-[#0c1520] max-[720px]:justify-start max-[720px]:gap-[16px] max-[720px]:text-[12px] max-[720px]:[grid-area:meta]">
                            {item.type === "goal_set" ? (
                              <span className="text-xs font-bold text-gray-800">14 days</span>
                            ) : item.type === "goal_unlocked" && Number(item.meta?.goalPrice) > 0 ? (
                              <span className="text-xs font-bold text-gray-800">{item.meta.goalPrice}</span>
                            ) : (
                              <>
                                <SurveyStreakMark type={item.type} streakAfter={item.streakAfter} />
                                <CreditDelta amount={item.creditsDelta} />
                              </>
                            )}
                          </div>
                          <button
                            type="button"
                            className={`${PROFILE_BTN_OUTLINE} profile-survey-view !h-[34px] bg-white !px-[16px] max-[720px]:self-center max-[720px]:[grid-area:view]`}
                            onClick={() => navigate("/survey-history")}
                          >
                            View
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </section>

          <section className="profile-acc-row border-y border-solid border-[#e7e7e7]">
            <h2 className="profile-acc-heading m-0">
              <button
                type="button"
                className="profile-acc-trigger box-border flex min-h-[64px] w-full cursor-pointer items-center gap-[12px] border-0 bg-transparent p-0 text-left text-[#0c1520] [font:inherit]"
                onClick={() => navigate("/faqs")}
              >
                <img className="block h-[32px] w-[32px] shrink-0 object-contain" src={sectionIcon} alt="" />
                <span className="profile-acc-title min-w-0 flex-1 text-[clamp(18px,2.2vw,20px)] font-bold leading-[1.2] tracking-[-0.01em]">FAQ</span>
                <ChevronRight size={22} strokeWidth={2} className="profile-acc-chevron shrink-0 text-[#0c1520]" aria-hidden="true" />
              </button>
            </h2>
          </section>
        </div>
      </main>
      {showStreakGuard && (
        <StreakGuardModal
          credits={credits}
          streakGuardDays={Number(user.streakGuardDays) || 0}
          canPurchase={user.canPurchaseStreakGuard !== false}
          cooldownDays={Number(user.streakGuardCooldownDays) || 0}
          onClose={() => setShowStreakGuard(false)}
          onPurchased={handleGuardPurchased}
        />
      )}
      {goalOffer ? (
        <VoucherRedeemModal
          offer={goalOffer}
          index={0}
          receivedVia="profile_goal"
          userCredits={Number(user?.credits) || 0}
          goal={goal}
          slotOpen={slotOpen}
          slotAt={slotAt}
          nextDiscountPercent={nextDiscountPercent}
          showGoalActions
          onGoalSet={(nextGoal, meta) => {
            setGoal(nextGoal);
            setEnded(null);
            setSlotOpen(meta?.slotOpen === true);
            setSlotAt(meta?.slotAt || null);
            setNextDiscountPercent(Number(meta?.nextDiscountPercent) || 15);
            toast.success(GOAL_SET_TOAST);
          }}
          onRedeemed={async () => {
            const spent = chargeForOffer(goalOffer, goal);
            setUser((current) => (
              current
                ? { ...current, credits: Math.max(0, Number(current.credits || 0) - spent) }
                : current
            ));
            try {
              const goalRes = await voucherAPI.getGoal({ skipErrorToast: true });
              setGoal(goalRes.data?.goal || null);
              setEnded(goalRes.data?.ended || null);
              setSlotOpen(goalRes.data?.slotOpen !== false);
              setSlotAt(goalRes.data?.slotAt || null);
              setNextDiscountPercent(Number(goalRes.data?.nextDiscountPercent) || 15);
            } catch {
              setGoal(null);
              setEnded(null);
              setSlotOpen(true);
              setSlotAt(null);
              setNextDiscountPercent(15);
            }
            await refreshUser();
          }}
          onClose={() => setGoalOffer(null)}
          onSuccess={() => setGoalOffer(null)}
        />
      ) : null}
    </ProfileShell>
  );
}
