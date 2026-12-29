import React, { useState, useMemo, useEffect, useLayoutEffect, useRef, useCallback } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { ClipboardList, ChevronDown, Search, SearchX } from "lucide-react";
import { userAPI, voucherAPI } from "../../services/api";
import VoucherRedeemModal from "../../components/widgets/VoucherRedeemModal";
import RewardCard from "../../components/shop/RewardCard";
import CreditArc, { pageWindow } from "../../components/shop/CreditArc";
import { flipShopCatalog, initShopCinema, scrollShopToCatalog } from "../../components/shop/shopCinema";
import { useAuth } from "../../context/AuthContext";
import { rememberReturnPath } from "../../utils/auth";
import { toast } from "react-hot-toast";
import { isOfferAvailable, matchesOfferSearch } from "../../utils/pickSurveyOffers";
import { parsePage, writeSearchParams } from "../../utils/searchParams";
import { trackEvent } from "../../utils/visitorEvents";
import { healthSessionId, trackHealthEvent } from "../../utils/healthEvents";
import { getShopShuffleSeed, shuffleOffersForSession } from "../../utils/shopShuffle";
import {
  chargeForOffer,
  GOAL_SET_TOAST,
  markRewardsSeen,
  rewardsAttention,
  surveysForCredits,
} from "../../utils/voucherGoal";
import { isGoalFlow } from "../../utils/onboardingGate";
import GoalPanel from "../../components/goal/GoalPanel";
import skyBg from "../../assets/home/sky.jpg";

const SHOP_PAGE_SIZE = 12;

const PILL =
  "home-pill inline-flex cursor-pointer appearance-none items-center justify-center rounded-[999px] border-0 text-[12px] font-bold uppercase leading-none tracking-[0.12em] no-underline transition-[transform,box-shadow,background-color,color] duration-[250ms] [text-decoration:none!important] [transition-timing-function:ease] hover:-translate-y-px active:translate-y-0 active:scale-[0.98] disabled:translate-y-0 disabled:scale-100 disabled:cursor-default disabled:bg-[#e6e8eb] disabled:text-[#8b939c] disabled:shadow-none";
const PILL_SM = `${PILL} home-pill-sm h-[42px] px-[22px]`;
const PILL_LG = `${PILL} home-pill-lg h-[50px] px-[28px]`;
const PILL_WHITE = "home-pill-white bg-white text-[#0c1520] [box-shadow:0_8px_24px_rgba(12,21,32,0.12)]";
const PILL_BLUE =
  "home-pill-blue bg-[#3399ff] text-[#0c1520] hover:shadow-[0_10px_24px_rgba(51,153,255,0.28)]";
const PILL_NAVY = "home-pill-navy bg-[#0c1520] text-white";

const TITLE_ROW = "shop-title-row flex items-center gap-[14px]";
const DOTS = "shop-dots grid shrink-0 grid-cols-[repeat(4,6px)] gap-[4px]";
const DOT = "h-[6px] w-[6px] rounded-[50%] bg-[#16365c] [transform-origin:center]";
const HEADING =
  "m-0 text-[clamp(28px,4vw,42px)] font-bold tracking-[-0.035em] text-[#0c1520]";
const HEAD_COPY =
  "shop-head-copy mb-0 ml-[34px] mt-[8px] max-w-[420px] text-[15px] leading-[1.55] text-[#8a8f96] max-[1024px]:ml-0";
const GRID = "shop-grid grid grid-cols-[repeat(3,minmax(0,1fr))] gap-[22px] max-[1024px]:grid-cols-[repeat(2,minmax(0,1fr))] max-[640px]:grid-cols-1";
const STATUS = "shop-status px-[16px] py-[72px] text-center";
const STATUS_H3 = "mb-[8px] mt-0 text-[20px] font-semibold";
const STATUS_P = "mx-auto mb-[20px] mt-0 max-w-[360px] text-[14px] text-[#8a8f96]";
const PAGER_BTN =
  "cursor-pointer rounded-[8px] border-0 bg-transparent px-[12px] py-[8px] text-[13px] font-semibold text-[#0c1520] transition-[color,background-color,transform] duration-200 [font:inherit] [transition-timing-function:ease] hover:-translate-y-px disabled:cursor-not-allowed disabled:text-[#c5c9ce] disabled:hover:translate-y-0";

export default function Shop() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const pageRef = useRef(null);
  const gridRef = useRef(null);
  const rectsRef = useRef(new Map());
  const lastCatalogPage = useRef(null);
  const shuffleSeedRef = useRef(getShopShuffleSeed());
  const [searchParams, setSearchParams] = useSearchParams();
  const search = searchParams.get("q") || "";
  const rawSort = searchParams.get("sort");
  const sortOrder = !rawSort || rawSort === "default" ? "mixed" : rawSort;
  const catalogPage = parsePage(searchParams.get("page"));
  const [searchDraft, setSearchDraft] = useState(search);
  const [selectedOffer, setSelectedOffer] = useState(null);
  const [selectedVia, setSelectedVia] = useState("shop");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [voucherOffers, setVoucherOffers] = useState([]);
  const [recommendedOffers, setRecommendedOffers] = useState([]);
  const [recommendedTick, setRecommendedTick] = useState(0);
  const [userCredits, setUserCredits] = useState(Number(user?.credits) || 0);
  const [avgSurveyCredits, setAvgSurveyCredits] = useState(null);
  const [goal, setGoal] = useState(null);
  const [ended, setEnded] = useState(null);
  const [slotOpen, setSlotOpen] = useState(true);
  const [slotAt, setSlotAt] = useState(null);
  const [nextDiscountPercent, setNextDiscountPercent] = useState(15);
  const [loadingGoal, setLoadingGoal] = useState(Boolean(user));
  const [loadingOffers, setLoadingOffers] = useState(true);
  const [fetchError, setFetchError] = useState(null);
  const [retryTick, setRetryTick] = useState(0);

  const isLoggedIn = Boolean(user);

  const setShopParams = useCallback(
    (patch) =>
      writeSearchParams(setSearchParams, patch, {
        q: "",
        sort: "mixed",
        page: 1,
      }),
    [setSearchParams]
  );

  useEffect(() => {
    setSearchDraft(search);
  }, [search]);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchDraft === search) return;
      setShopParams({ q: searchDraft, page: 1 });
    }, 300);
    return () => clearTimeout(timer);
  }, [searchDraft, search, setShopParams]);

  const trackedShopVisit = useRef(false);
  useEffect(() => {
    if (!user || trackedShopVisit.current) return;
    trackedShopVisit.current = true;
    trackHealthEvent("shop_viewed", { detail: { sessionId: healthSessionId() } });
  }, [user]);

  useEffect(() => {
    trackEvent("page_view", "/shop");
    const html = document.documentElement;
    const prevHtmlOverflow = html.style.overflowX;
    const prevBodyOverflow = document.body.style.overflowX;
    const rootEl = document.getElementById("root");
    const prevRootOverflow = rootEl ? rootEl.style.overflowX : "";
    html.style.overflowX = "clip";
    document.body.style.overflowX = "clip";
    if (rootEl) rootEl.style.overflowX = "clip";

    const revert = initShopCinema(pageRef.current);
    return () => {
      revert();
      html.style.overflowX = prevHtmlOverflow;
      document.body.style.overflowX = prevBodyOverflow;
      if (rootEl) rootEl.style.overflowX = prevRootOverflow;
    };
  }, []);

  useLayoutEffect(() => {
    if (window.location.hash) {
      window.history.replaceState(
        null,
        "",
        `${window.location.pathname}${window.location.search}`
      );
    }
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    let cancelled = false;

    if (!user) {
      setGoal(null);
      setEnded(null);
      setSlotOpen(true);
      setSlotAt(null);
      setNextDiscountPercent(15);
      setLoadingGoal(false);
      return undefined;
    }

    setLoadingGoal(true);
    voucherAPI.getGoal({ skipAuthRedirect: true, skipErrorToast: true })
      .then((res) => {
        if (cancelled) return;
        const payload = res.data || {};
        const nextGoal = payload.goal || null;
        setGoal(nextGoal);
        setEnded(payload.ended || null);
        setSlotOpen(payload.slotOpen !== false);
        setSlotAt(payload.slotAt || null);
        setNextDiscountPercent(Number(payload.nextDiscountPercent) || 15);
        markRewardsSeen(rewardsAttention(nextGoal, payload.slotOpen, payload.slotAt));
      })
      .catch(() => {
        if (!cancelled) {
          setGoal(null);
          setEnded(null);
          setSlotOpen(true);
          setSlotAt(null);
          setNextDiscountPercent(15);
        }
      })
      .finally(() => {
        if (!cancelled) setLoadingGoal(false);
      });

    return () => {
      cancelled = true;
    };
  }, [user, retryTick]);

  useEffect(() => {
    let cancelled = false;

    const fetchData = async () => {
      setLoadingOffers(true);
      setFetchError(null);
      try {
        const [offersResult, profileResult] = await Promise.allSettled([
          voucherAPI.getOffers({
            all: 1,
            skipErrorToast: true,
          }),
          userAPI.getProfile({ skipAuthRedirect: true, skipErrorToast: true }),
        ]);

        if (cancelled) return;

        if (offersResult.status !== "fulfilled") {
          console.error("Fetch Failure:", offersResult.reason);
          setVoucherOffers([]);
          setFetchError("Could not load rewards. Check your connection and try again.");
        } else {
          const offersRes = offersResult.value;
          const responseData = offersRes.data?.data || offersRes.data;
          setVoucherOffers(Array.isArray(responseData) ? responseData : []);
          const avg = Number(offersRes.data?.avgSurveyCredits);
          setAvgSurveyCredits(Number.isFinite(avg) && avg > 0 ? avg : null);
        }

        if (profileResult.status === "fulfilled" && profileResult.value) {
          const profileRes = profileResult.value;
          setUserCredits(
            profileRes.data?.data?.user?.credits ??
              profileRes.data?.user?.credits ??
              user?.credits ??
              0
          );
        } else if (profileResult.status === "rejected") {
          setUserCredits(user?.credits || 0);
        }
      } catch (err) {
        if (cancelled) return;
        console.error("Fetch Failure:", err);
        setVoucherOffers([]);
        setFetchError("Could not load rewards. Check your connection and try again.");
      } finally {
        if (!cancelled) setLoadingOffers(false);
      }
    };

    fetchData();
    return () => {
      cancelled = true;
    };
  }, [user, retryTick]);

  useEffect(() => {
    if (!user) {
      setUserCredits(0);
      return;
    }
    if (user.credits != null) {
      setUserCredits(Number(user.credits) || 0);
    }
  }, [user]);

  useEffect(() => {
    if (!user) {
      setRecommendedOffers([]);
      return undefined;
    }
    let cancelled = false;
    voucherAPI.getRecommended({ skipErrorToast: true, skipAuthRedirect: true })
      .then((res) => {
        if (cancelled) return;
        const data = res.data?.data;
        setRecommendedOffers(Array.isArray(data) ? data : []);
      })
      .catch(() => {
        if (!cancelled) setRecommendedOffers([]);
      });
    return () => {
      cancelled = true;
    };
  }, [user, recommendedTick]);

  const handleSelectOffer = (offer, index = 0, receivedVia = "shop") => {
    if (!user || user.limitedSession) {
      toast.error("Please log in to buy vouchers.");
      rememberReturnPath(
        `${window.location.pathname}${window.location.search}${window.location.hash}`
      );
      navigate("/login");
      return;
    }
    if (isGoalFlow(user) && (!user.isRegistrationComplete || !user.isProfileComplete)) {
      toast.error("Before you buy, finish a short profile.");
      return;
    }
    if (!user?.isProfileComplete && !isGoalFlow(user)) {
      toast.error("Complete your profile to buy vouchers.");
      return;
    }
    setSelectedIndex(index);
    setSelectedVia(receivedVia);
    setSelectedOffer(offer);
  };

  const goSurveys = () => {
    trackEvent("cta_click", "/surveys");
    navigate(isLoggedIn ? "/standalone-surveys" : "/signup");
  };

  const goRewards = () => {
    trackEvent("cta_click", "/rewards");
    scrollShopToCatalog(pageRef.current, { behavior: "smooth" });
  };

  const filteredCatalog = useMemo(() => {
    const q = searchDraft.toLowerCase().replace(/\s/g, "");
    let vouchers = voucherOffers.filter((offer) => {
      if (!offer.validUntil) return true;
      return new Date(offer.validUntil) >= new Date();
    });

    if (q) {
      vouchers = vouchers.filter((offer) => matchesOfferSearch(offer, searchDraft));
    }

    if (sortOrder === "asc") {
      vouchers = [...vouchers].sort(
        (a, b) => (a.creditsRequired || 0) - (b.creditsRequired || 0)
      );
    } else if (sortOrder === "desc") {
      vouchers = [...vouchers].sort(
        (a, b) => (b.creditsRequired || 0) - (a.creditsRequired || 0)
      );
    } else if (sortOrder === "affordable") {
      const credits = Number(userCredits) || 0;
      vouchers = vouchers
        .filter(
          (offer) =>
            isOfferAvailable(offer) && chargeForOffer(offer, goal) <= credits
        )
        .sort((a, b) => chargeForOffer(a, goal) - chargeForOffer(b, goal));
    } else if (sortOrder === "latest") {
      vouchers = [...vouchers].sort((a, b) =>
        String(b.createdAt || "").localeCompare(String(a.createdAt || ""))
      );
    } else {
      // Default "mixed": session-stable random order (recommended section is separate).
      vouchers = shuffleOffersForSession(vouchers, shuffleSeedRef.current);
    }

    return vouchers;
  }, [searchDraft, sortOrder, voucherOffers, userCredits, goal]);

  const listPage = searchDraft === search ? catalogPage : 1;
  const catalogTotal = filteredCatalog.length;
  const hasLiveOffers = voucherOffers.some(
    (offer) => !offer.validUntil || new Date(offer.validUntil) >= new Date()
  );
  const affordableEmpty =
    sortOrder === "affordable" &&
    !String(searchDraft).trim() &&
    catalogTotal === 0 &&
    hasLiveOffers;
  const catalogPages = Math.max(1, Math.ceil(catalogTotal / SHOP_PAGE_SIZE) || 1);
  const safePage = Math.min(listPage, catalogPages);
  const rangeStart = catalogTotal === 0 ? 0 : (safePage - 1) * SHOP_PAGE_SIZE;
  const pagedCatalog = filteredCatalog.slice(rangeStart, rangeStart + SHOP_PAGE_SIZE);
  const rangeEnd = rangeStart + pagedCatalog.length;

  useEffect(() => {
    if (lastCatalogPage.current == null) {
      lastCatalogPage.current = catalogPage;
      return;
    }
    if (lastCatalogPage.current === catalogPage) return;
    lastCatalogPage.current = catalogPage;
    scrollShopToCatalog(pageRef.current, {
      behavior: "smooth",
      selector: "#shop-rewards-list",
    });
  }, [catalogPage]);

  const pageIds = pagedCatalog.map((offer) => offer._id).join();
  useLayoutEffect(() => {
    if (loadingOffers) {
      rectsRef.current = new Map();
      return;
    }
    flipShopCatalog(gridRef.current, rectsRef);
  }, [loadingOffers, pageIds, fetchError]);

  return (
    <div className="home-page bg-white text-[#0c1520] [--icon:#c9cdd1] [--lime:#c8f53a] [--muted:#8a8f96] [--navy:#0c1520] [font-family:Inter,'Helvetica_Neue',Helvetica,sans-serif] [-moz-osx-font-smoothing:grayscale] [-webkit-font-smoothing:antialiased] shop-page min-h-screen [--qp-azure:#2ed6fd] [--qp-line:#d8dde3] [--qp-soft:#d7f3ff] [--qp-tint:#f5fbff]" ref={pageRef}>
      <div className="home-stage relative">
        <div className="home-hero-pin sticky top-0 z-0 h-[calc(100dvh-var(--home-sheet-peek))] [--home-sheet-peek:0px] max-[1024px]:[--home-sheet-peek:calc(5.25rem_+_env(safe-area-inset-bottom,_0px)_+_56px)]">
          <section className="home-hero relative isolate flex h-full max-h-none min-h-full flex-col items-center justify-center overflow-hidden bg-[#16365c] px-[24px] pb-[80px] pt-[108px] after:pointer-events-none after:absolute after:inset-0 after:z-0 after:content-[''] after:[background:linear-gradient(180deg,rgba(8,30,60,0.18)_0%,rgba(8,30,60,0.08)_40%,rgba(8,30,60,0.28)_100%)] max-[640px]:px-[20px] max-[640px]:pb-[72px] max-[640px]:pt-[96px] shop-hero max-[1024px]:justify-start max-[1024px]:!pt-[calc(88px+env(safe-area-inset-top,0px))]" style={{ "--sky": `url(${skyBg})` }}>
            <div className="home-hero-sky absolute inset-[-8%] z-0 origin-center bg-cover [background-image:var(--sky)] [background-position:center_18%] motion-reduce:[transform:none!important]" aria-hidden="true" />
            <div className="home-hero-motion shop-hero-motion relative z-[1] w-full max-w-[1180px] motion-reduce:[transform:none!important]">
              <div className="shop-hero-inner relative z-[1] grid w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-[48px] max-[1024px]:grid-cols-1 max-[1024px]:justify-items-center max-[1024px]:gap-[32px] max-[1024px]:text-center">
                <div className="shop-hero-copy max-w-[560px]">
                  <h1 className="mb-[18px] mt-0 text-[clamp(34px,5vw,62px)] font-bold leading-[1.08] tracking-[-0.038em] text-white">
                    <span className="shop-hero-line-wrap block overflow-hidden">
                      <span className="shop-hero-line block">Your next favourite.</span>
                    </span>
                    <span className="shop-hero-line-wrap block overflow-hidden">
                      <span className="shop-hero-line block">Already earned.</span>
                    </span>
                  </h1>
                  <p className="mb-[28px] mt-0 max-w-[420px] text-[clamp(14px,1.2vw,17px)] font-normal leading-[1.6] text-[rgba(255,255,255,0.92)] max-[1024px]:mx-auto">
                    A coffee on your way. A climb after work. Turn your everyday opinions into a
                    little more of what you love.
                  </p>
                  <button type="button" className={`${PILL_LG} ${PILL_WHITE}`} onClick={goRewards}>
                    Rewards
                  </button>
                </div>
                <CreditArc credits={userCredits} />
              </div>
            </div>
          </section>
        </div>

        <div className="home-sheet shop-sheet relative z-[2] mt-0 rounded-t-[88px] bg-white px-0 py-[8px] max-[1024px]:rounded-t-[56px]">
        <div className="shop-catalog mx-auto max-w-[1180px] px-[28px] pb-[56px] pt-[8px] max-[640px]:px-[16px] max-[640px]:pb-[40px] max-[640px]:pt-[4px]">
          {user && !loadingGoal ? (
            <GoalPanel
              goal={goal}
              ended={ended}
              invite={!goal && !ended}
              nextDiscountPercent={nextDiscountPercent}
              userCredits={userCredits}
              user={user}
              onPickGoal={() => navigate("/goal")}
              onLogoClick={goal?.offerId ? () => {
                const fromList = voucherOffers.find((item) => String(item._id) === String(goal.offerId));
                const fromRecommended = recommendedOffers.find((item) => String(item._id) === String(goal.offerId));
                const offer = fromList || fromRecommended;
                if (!offer) {
                  toast.error("Could not open that reward.");
                  return;
                }
                handleSelectOffer(offer, 0, "shop_goal");
              } : null}
              onBuy={goal?.offerId ? () => {
                const fromList = voucherOffers.find((item) => String(item._id) === String(goal.offerId));
                const fromRecommended = recommendedOffers.find((item) => String(item._id) === String(goal.offerId));
                const offer = fromList || fromRecommended;
                if (!offer) {
                  toast.error("Could not open that reward.");
                  return;
                }
                handleSelectOffer(offer, 0, "shop_goal");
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
          ) : null}
          {recommendedOffers.length > 0 && (
            <section className="shop-recommended mb-[36px] pb-[8px]" aria-label="Recommended for you">
              <div className={TITLE_ROW}>
                <span className={DOTS} aria-hidden="true">
                  {Array.from({ length: 16 }, (_, i) => (
                    <i key={i} className={DOT} style={{ "--i": i }} />
                  ))}
                </span>
                <h2 className={HEADING}>Recommended for you</h2>
              </div>
              <p className={`${HEAD_COPY} shop-recommended-copy mb-[22px]`}>A few rewards picked for you.</p>
              <div className="shop-grid shop-recommended-grid grid grid-cols-[repeat(4,minmax(0,1fr))] gap-[22px] max-[1024px]:grid-cols-[repeat(2,minmax(0,1fr))] max-[640px]:grid-cols-1">
                {recommendedOffers.map((offer, idx) => (
                  <div key={offer._id} className="shop-grid-item min-w-0">
                    <RewardCard
                      offer={offer}
                      index={idx}
                      userCredits={isLoggedIn ? userCredits : undefined}
                      avgSurveyCredits={avgSurveyCredits}
                      goal={goal}
                      settingGoal={false}
                      onRedeem={(offer, index) => handleSelectOffer(offer, index, "shop_recommended")}
                      onViewStore={(businessId) => navigate(`/shop/merchant/${businessId}`)}
                    />
                  </div>
                ))}
              </div>
            </section>
          )}
          <div className="shop-head mb-[28px] grid grid-cols-[minmax(0,1fr)_minmax(220px,300px)] items-start gap-x-[40px] gap-y-[12px] max-[1024px]:grid-cols-1" id="shop-rewards-list">
            <div className="col-start-2 row-start-1 max-[1024px]:col-start-1">
              <div className={TITLE_ROW}>
                <span className={DOTS} aria-hidden="true">
                  {Array.from({ length: 16 }, (_, i) => (
                    <i key={i} className={DOT} style={{ "--i": i }} />
                  ))}
                </span>
                <h2 className={HEADING}>Rewards Shop</h2>
              </div>
              <p className={HEAD_COPY}>
                Made for your lunch breaks, weekends, and just because days.
              </p>
            </div>
            <label className="shop-search col-start-1 row-span-2 row-start-1 flex items-center gap-[8px] self-center border-0 border-b-[1.5px] border-solid border-[#d8dde3] pb-[8px] pt-[6px] max-[1024px]:col-start-1 max-[1024px]:row-auto max-[1024px]:w-full">
              <span className="sr-only">Search rewards</span>
              <input
                className="min-w-0 flex-1 border-0 bg-transparent text-[14px] text-[#0c1520] [outline:none] [font-family:inherit] [line-height:inherit] placeholder:text-[#b0b4b8]"
                value={searchDraft}
                onChange={(event) => setSearchDraft(event.target.value)}
                placeholder="Upark, restaurant, cafe..."
              />
              <Search size={16} className="shrink-0 text-[#8a8f96]" />
            </label>
          </div>

          <div className="shop-toolbar mb-[22px] flex items-center justify-between gap-[16px] max-[640px]:flex-col max-[640px]:items-start">
            <p className="shop-showing m-0 text-[13px] text-[#8a8f96]">
              {loadingOffers
                ? "Loading rewards"
                : catalogTotal === 0
                ? sortOrder === "affordable"
                  ? "Showing 0 affordable rewards"
                  : "Showing 0 rewards"
                : `Showing ${rangeStart + 1}-${rangeEnd} of ${catalogTotal} rewards`}
            </p>
            <label className="shop-sort relative inline-flex items-center gap-[6px] text-[13px] font-semibold text-[#0c1520]">
              <span className="font-medium text-[#8a8f96]">Sort by:</span>
              <select
                className="cursor-pointer appearance-none border-0 bg-transparent pr-[18px] font-semibold text-[#0c1520] [outline:none] [font:inherit]"
                value={sortOrder}
                onChange={(event) => setShopParams({ sort: event.target.value, page: 1 })}
              >
                <option value="mixed">Mixed order</option>
                <option value="latest">Latest Rewards</option>
                <option value="affordable">Affordable</option>
                <option value="asc">Credits: Low to High</option>
                <option value="desc">Credits: High to Low</option>
              </select>
              <ChevronDown size={14} className="pointer-events-none absolute right-0 top-1/2 -translate-y-1/2 text-[#8a8f96]" />
            </label>
          </div>

          {fetchError ? (
            <div className={STATUS}>
              <SearchX className="h-16 w-16 text-gray-300 mx-auto mb-4" />
              <h3 className={STATUS_H3}>Couldn’t load rewards</h3>
              <p className={STATUS_P}>{fetchError}</p>
              <button
                type="button"
                className={`${PILL_SM} ${PILL_NAVY}`}
                onClick={() => setRetryTick((n) => n + 1)}
              >
                Retry
              </button>
            </div>
          ) : loadingOffers ? (
            <div className="shop-spinner mx-auto my-[72px] h-[32px] w-[32px] rounded-[50%] border-2 border-solid border-[#e8eaed] border-t-[#0c1520] [animation:shop-spin_0.7s_linear_infinite]" aria-label="Loading rewards" />
          ) : affordableEmpty ? (
            <div className={STATUS}>
              <ClipboardList className="h-16 w-16 text-gray-300 mx-auto mb-4" />
              <h3 className={STATUS_H3}>Nothing you can afford yet</h3>
              <p className={STATUS_P}>
                You don’t have enough credits for these rewards right now.{" "}
                <button type="button" className="shop-status-link cursor-pointer border-0 bg-transparent p-0 font-semibold text-[#0c1520] underline [font:inherit] [text-underline-offset:3px]" onClick={goSurveys}>
                  Complete a survey
                </button>{" "}
                to earn more, then they’ll show up here.
              </p>
              <button type="button" className={`${PILL_SM} ${PILL_NAVY}`} onClick={goSurveys}>
                Take a survey
              </button>
            </div>
          ) : filteredCatalog.length > 0 ? (
            <>
              <div className={GRID} ref={gridRef}>
                {pagedCatalog.map((offer, idx) => (
                  <div key={offer._id} className="shop-grid-item min-w-0" data-offer-id={offer._id}>
                    <RewardCard
                      offer={offer}
                      index={rangeStart + idx}
                      userCredits={isLoggedIn ? userCredits : undefined}
                      avgSurveyCredits={avgSurveyCredits}
                      goal={goal}
                      settingGoal={false}
                      onRedeem={handleSelectOffer}
                      onViewStore={(businessId) => navigate(`/shop/merchant/${businessId}`)}
                    />
                  </div>
                ))}
              </div>
              <div className="shop-foot mt-[36px] flex items-center justify-between gap-[16px] max-[640px]:flex-col max-[640px]:items-start">
                <p className="shop-soon m-0 text-[13px] text-[#8a8f96]">More rewards coming soon</p>
                {catalogPages > 1 && (
                  <nav className="shop-pager flex items-center gap-[8px] max-[640px]:w-full max-[640px]:flex-wrap max-[640px]:justify-start" aria-label="rewards pagination">
                    <button
                      type="button"
                      className={`${PAGER_BTN} shop-page-prev h-[38px] rounded-[10px] bg-[#eef1f4] px-[16px] py-0 text-[#0c1520] disabled:bg-transparent`}
                      onClick={() => setShopParams({ page: safePage - 1 })}
                      disabled={safePage === 1}
                    >
                      Previous
                    </button>
                    {pageWindow(safePage, catalogPages).map((pageNum) => (
                      <button
                        key={pageNum}
                        type="button"
                        className={`shop-page-num h-[36px] w-[36px] cursor-pointer rounded-[8px] border-0 p-0 text-[13px] font-semibold transition-[color,background-color,transform] duration-200 [font:inherit] [transition-timing-function:ease] hover:-translate-y-px ${
                          safePage === pageNum
                            ? "is-active bg-[#16365c] text-white"
                            : "bg-transparent text-[#5b6168]"
                        }`}
                        onClick={() => setShopParams({ page: pageNum })}
                      >
                        {pageNum}
                      </button>
                    ))}
                    <button
                      type="button"
                      className={`${PAGER_BTN} shop-page-next h-[38px] rounded-[10px] bg-[#16365c] px-[16px] py-0 text-white disabled:bg-[#eef1f4]`}
                      onClick={() => setShopParams({ page: safePage + 1 })}
                      disabled={safePage === catalogPages}
                    >
                      Next
                    </button>
                  </nav>
                )}
              </div>
            </>
          ) : (
            <div className={STATUS}>
              <SearchX className="h-16 w-16 text-gray-300 mx-auto mb-4" />
              <h3 className={STATUS_H3}>No matching vouchers found</h3>
              <p className={STATUS_P}>
                Nothing matches your search or filters right now. Try clearing them to see all
                rewards.
              </p>
              <button
                type="button"
                className={`${PILL_SM} ${PILL_NAVY}`}
                onClick={() => setShopParams({ q: "", sort: "mixed", page: 1 })}
              >
                Clear filters
              </button>
            </div>
          )}
        </div>
      </div>
      </div>

      {selectedOffer && (
        <VoucherRedeemModal
          offer={selectedOffer}
          index={selectedIndex}
          receivedVia={selectedVia}
          userCredits={userCredits}
          goal={goal}
          slotOpen={slotOpen}
          slotAt={slotAt}
          nextDiscountPercent={nextDiscountPercent}
          showGoalActions={isLoggedIn}
          onGoalSet={(nextGoal, meta) => {
            setGoal(nextGoal);
            setEnded(null);
            setSlotOpen(meta?.slotOpen === true);
            setSlotAt(meta?.slotAt || null);
            setNextDiscountPercent(Number(meta?.nextDiscountPercent) || 15);
            toast.success(GOAL_SET_TOAST);
          }}
          onRedeemed={async () => {
            const spent = chargeForOffer(selectedOffer, goal);
            setUserCredits((current) => Math.max(0, Number(current) - spent));
            try {
              const goalRes = await voucherAPI.getGoal({
                skipAuthRedirect: true,
                skipErrorToast: true,
              });
              const payload = goalRes.data || {};
              setGoal(payload.goal || null);
              setEnded(payload.ended || null);
              setSlotOpen(payload.slotOpen !== false);
              setSlotAt(payload.slotAt || null);
              setNextDiscountPercent(Number(payload.nextDiscountPercent) || 15);
            } catch {
              // Keep prior goal state if refresh fails.
            }
          }}
          onClose={() => setSelectedOffer(null)}
          onSuccess={() => {
            setSelectedOffer(null);
            setRecommendedTick((tick) => tick + 1);
            setRetryTick((tick) => tick + 1);
          }}
        />
      )}
    </div>
  );
}
