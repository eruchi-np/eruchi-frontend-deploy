import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { fifteenDaySurveyAPI, sepSurveyAPI, secAPI, userAPI, voucherAPI } from "../../../services/api";
import { useAuth } from "../../../context/AuthContext";
import { isSurveyOpen } from "../../../components/survey/SurveyRow";
import {
  isOfferAvailable,
  matchesOfferSearch,
  pickSuggestedOffers,
} from "../../../utils/pickSurveyOffers";
import {
  activeGoal,
  chargeForOffer,
  GOAL_SET_TOAST,
  isGoalOffer,
} from "../../../utils/voucherGoal";
import { toast } from "react-hot-toast";
import { trackHealthEvent } from "../../../utils/healthEvents";
import { rememberReturnPath } from "../../../utils/auth";

const SEARCH_LIMIT = 8;

function profileSurveyAsRow(item) {
  return {
    _id: `profile-${item.code}`,
    title: item.title,
    description: item.description,
    credits: item.credits,
    estimatedMinutes: item.minutes,
    isProfileSurvey: true,
    profileCode: item.code,
    profileState: item.state,
    status: "published",
  };
}

async function lookupNextProfileSurvey() {
  try {
    const res = await secAPI.getProfileSurveys({ skipErrorToast: true });
    const items = res.data?.items || [];
    if (!items.length) return null;
    // Lowest n first — API already sorts; take the first actionable tile.
    return profileSurveyAsRow(items[0]);
  } catch {
    return null;
  }
}

async function lookupNextSurvey() {
  // Profile surveys sit above market surveys (pinned section / first in page order).
  const profileNext = await lookupNextProfileSurvey();
  if (profileNext) return profileNext;

  const [surveysResult, sprintResult] = await Promise.allSettled([
    sepSurveyAPI.getAvailable({ page: 1, limit: 200, skipErrorToast: true }),
    fifteenDaySurveyAPI.getMine({ skipErrorToast: true }),
  ]);

  const sprints =
    sprintResult.status === "fulfilled"
      ? sprintResult.value.data?.data || []
      : [];
  if (sprints.length > 0) {
    const ordered = [...sprints].sort(
      (a, b) =>
        (Number(a.daySlot) || 0) - (Number(b.daySlot) || 0) ||
        String(a.createdAt || "").localeCompare(String(b.createdAt || ""))
    );
    return ordered[0];
  }

  const surveys =
    surveysResult.status === "fulfilled"
      ? surveysResult.value.data?.data || []
      : [];
  const open = surveys.filter(isSurveyOpen);
  const regular = open
    .filter((s) => !s.isPoll && s.kind !== "daily")
    .sort(
      (a, b) =>
        Number(Boolean(b.pinnedToTop)) - Number(Boolean(a.pinnedToTop)) ||
        String(a.createdAt || "").localeCompare(String(b.createdAt || ""))
    );
  if (regular.length > 0) return regular[0];

  const daily = open
    .filter((s) => s.kind === "daily")
    .sort((a, b) =>
      String(a.createdAt || "").localeCompare(String(b.createdAt || ""))
    );
  return daily[0] || null;
}

export default function useSurveyCompleteOffers(completion) {
  const navigate = useNavigate();
  const { user, refreshUser } = useAuth();

  const [credits, setCredits] = useState(
    completion?.credits ?? user?.credits ?? 0
  );
  const [offers, setOffers] = useState([]);
  const [recommended, setRecommended] = useState([]);
  const [avgSurveyCredits, setAvgSurveyCredits] = useState(null);
  const [goal, setGoal] = useState(null);
  const [ended, setEnded] = useState(null);
  const [slotOpen, setSlotOpen] = useState(true);
  const [slotAt, setSlotAt] = useState(null);
  const [nextDiscountPercent, setNextDiscountPercent] = useState(15);
  const [settingGoal, setSettingGoal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState("");
  const [search, setSearch] = useState("");
  const [selectedOffer, setSelectedOffer] = useState(null);
  const [retryTick, setRetryTick] = useState(0);
  const [nextSurvey, setNextSurvey] = useState(null);
  const searched = useRef(false);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      if (!completion) return;
      setLoading(true);
      setFetchError("");
      try {
        const blocked = user?.profileSurveyBlocked || user?.profileOutdated;
        const [profileRes, offersRes, recommendedRes, goalRes, next] =
          await Promise.all([
            userAPI.getProfile({ skipErrorToast: true }).catch(() => null),
            voucherAPI.getOffers({ all: 1, skipErrorToast: true }),
            voucherAPI.getRecommended({ skipErrorToast: true }).catch(() => null),
            voucherAPI.getGoal({ skipErrorToast: true }).catch(() => null),
            blocked ? Promise.resolve(null) : lookupNextSurvey(),
          ]);
        if (cancelled) return;

        const nextUser = profileRes?.data?.data?.user;
        setCredits(
          nextUser?.credits ?? completion?.credits ?? user?.credits ?? 0
        );
        refreshUser();

        const responseData = offersRes.data?.data || offersRes.data;
        setOffers(Array.isArray(responseData) ? responseData : []);
        const avg = Number(offersRes.data?.avgSurveyCredits);
        setAvgSurveyCredits(Number.isFinite(avg) && avg > 0 ? avg : null);
        const recommendedData = recommendedRes?.data?.data;
        setRecommended(Array.isArray(recommendedData) ? recommendedData : []);
        setGoal(goalRes?.data?.goal || null);
        setEnded(goalRes?.data?.ended || null);
        setSlotOpen(goalRes?.data?.slotOpen !== false);
        setSlotAt(goalRes?.data?.slotAt || null);
        setNextDiscountPercent(Number(goalRes?.data?.nextDiscountPercent) || 15);
        setNextSurvey(next);
      } catch (err) {
        if (cancelled) return;
        setFetchError(
          err.response?.data?.message ||
            "Couldn’t load rewards. Please try again."
        );
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    load();
    return () => {
      cancelled = true;
    };
  }, [retryTick]);

  const suggested = useMemo(() => {
    const fromRecommendations = recommended.slice(0, 4);
    if (fromRecommendations.length > 0) {
      return { mode: "recommended", offers: fromRecommendations };
    }
    return pickSuggestedOffers(offers, credits, 4);
  }, [recommended, offers, credits]);

  const searchResults = useMemo(() => {
    if (!search.trim()) return [];
    return offers
      .filter(isOfferAvailable)
      .filter((offer) => matchesOfferSearch(offer, search))
      .slice(0, SEARCH_LIMIT);
  }, [offers, search]);

  const showingSearch = Boolean(search.trim());
  const displayedOffers = useMemo(() => {
    const list = showingSearch ? searchResults : suggested.offers;
    const openGoal = activeGoal(goal);
    if (!openGoal?.offerId || showingSearch) return list;

    const goalOffer =
      offers.find((offer) => isGoalOffer(offer, openGoal)) ||
      recommended.find((offer) => isGoalOffer(offer, openGoal));
    if (!goalOffer) return list;

    const rest = list.filter((offer) => !isGoalOffer(offer, openGoal));
    return [goalOffer, ...rest].slice(0, Math.max(4, list.length || 1));
  }, [showingSearch, searchResults, suggested.offers, goal, offers, recommended]);
  const canClaimSuggested =
    !showingSearch &&
    displayedOffers.some((offer) => credits >= chargeForOffer(offer, goal));
  const almostThere =
    !showingSearch && displayedOffers.length > 0 && !canClaimSuggested;

  const trackAction = (action, refId) => {
    if (!completion?.promptId) return;
    trackHealthEvent("reward_prompt_action", {
      eventId: `${action}:${completion.promptId}${refId ? `:${refId}` : ""}`,
      refId,
      detail: { action },
    });
  };

  const handleSelectOffer = (offer) => {
    if (user?.limitedSession) {
      trackAction("voucher", offer?._id);
      rememberReturnPath("/shop");
      navigate("/login", { state: { from: { pathname: "/shop" } } });
      return;
    }
    trackAction("voucher", offer?._id);
    setSelectedOffer(offer);
  };

  const openNextSurvey = (survey) => {
    trackAction("next_survey", survey?._id);
    if (survey?.isProfileSurvey) {
      if (survey.profileCode === "PC2") {
        navigate(
          survey.profileState === "refresh" ? "/sec-profile/refresh" : "/sec-profile"
        );
      }
      return;
    }
    if (survey.isDailySprint) {
      const wave = Number(survey.wave) >= 1 ? Number(survey.wave) : 1;
      navigate(`/standalone-survey/${survey._id}?sprint=1&wave=${wave}`);
      return;
    }
    navigate(`/standalone-survey/${survey._id}`);
  };

  const handleSearchChange = (e) => {
    const next = e.target.value;
    setSearch(next);
    if (!searched.current && next.trim()) {
      searched.current = true;
      trackAction("search");
    }
  };

  const handleSetGoal = async (offer) => {
    if (user?.limitedSession) {
      rememberReturnPath("/shop");
      navigate("/login", { state: { from: { pathname: "/shop" } } });
      return;
    }
    if (user && !user.isProfileComplete) {
      toast.error("Complete your profile to set a goal.");
      return;
    }
    setSettingGoal(true);
    try {
      const res = await voucherAPI.setGoal(offer._id, { skipErrorToast: true });
      setGoal(res.data?.goal || null);
      setSlotOpen(false);
      setSlotAt(null);
      setNextDiscountPercent(Number(res.data?.nextDiscountPercent) || 15);
      toast.success(GOAL_SET_TOAST);
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not set that goal.");
    } finally {
      setSettingGoal(false);
    }
  };

  const handleGoalSetFromDialog = (nextGoal, meta) => {
    setGoal(nextGoal);
    setSlotOpen(meta?.slotOpen === true);
    setSlotAt(meta?.slotAt || null);
    setNextDiscountPercent(Number(meta?.nextDiscountPercent) || 15);
    toast.success(GOAL_SET_TOAST);
  };

  const handleRedeemed = () => {
    const spent = chargeForOffer(selectedOffer, goal);
    const redeemedId = selectedOffer._id;
    setCredits((current) => Math.max(0, current - spent));
    setOffers((current) =>
      current.map((offer) =>
        offer._id === redeemedId
          ? {
              ...offer,
              totalRedeemed: (offer.totalRedeemed || 0) + 1,
            }
          : offer
      )
    );
    voucherAPI
      .getRecommended({ skipErrorToast: true })
      .then((res) => {
        const data = res.data?.data;
        setRecommended(Array.isArray(data) ? data : []);
      })
      .catch(() => {});
    voucherAPI
      .getGoal({ skipErrorToast: true })
      .then((res) => {
        setGoal(res.data?.goal || null);
        setEnded(res.data?.ended || null);
        setSlotOpen(res.data?.slotOpen !== false);
        setSlotAt(res.data?.slotAt || null);
        setNextDiscountPercent(Number(res.data?.nextDiscountPercent) || 15);
      })
      .catch(() => {});
    refreshUser();
  };

  const openGoalBuy = async () => {
    if (!goal?.offerId) return;
    const fromList = offers.find((item) => String(item._id) === String(goal.offerId));
    const fromRecommended = recommended.find((item) => String(item._id) === String(goal.offerId));
    const offer = fromList || fromRecommended;
    if (offer) {
      setSelectedOffer(offer);
      return;
    }
    try {
      const offersRes = await voucherAPI.getOffers({ all: 1, skipErrorToast: true });
      const responseData = offersRes.data?.data || offersRes.data;
      const list = Array.isArray(responseData) ? responseData : [];
      const found = list.find((item) => String(item._id) === String(goal.offerId));
      if (!found) {
        toast.error("Could not open that reward.");
        return;
      }
      setSelectedOffer(found);
    } catch {
      toast.error("Could not open that reward.");
    }
  };

  const shopLink = search.trim()
    ? `/shop?q=${encodeURIComponent(search.trim())}`
    : "/shop";

  return {
    credits,
    avgSurveyCredits,
    loading,
    fetchError,
    search,
    selectedOffer,
    setSelectedOffer,
    nextSurvey,
    showingSearch,
    displayedOffers,
    almostThere,
    shopLink,
    trackAction,
    handleSelectOffer,
    handleSetGoal,
    handleGoalSetFromDialog,
    goal,
    slotOpen,
    slotAt,
    nextDiscountPercent,
    settingGoal,
    openNextSurvey,
    handleSearchChange,
    handleRedeemed,
    openGoalBuy,
    ended,
    retry: () => setRetryTick((n) => n + 1),
  };
}
