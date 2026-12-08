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
  isGoalOffer,
  markRewardsSeen,
  rewardsAttention,
  surveysForCredits,
} from "../../utils/voucherGoal";
import { isGoalFlow } from "../../utils/onboardingGate";
import GoalPanel from "../../components/goal/GoalPanel";
import skyBg from "../../assets/home/sky.jpg";
import "../../components/homepage/homepage.css";
import "../../components/shop/shop.css";

const SHOP_PAGE_SIZE = 12;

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
  const [settingGoal, setSettingGoal] = useState(false);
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

  const handleSetGoal = async (offer) => {
    if (!user || user.limitedSession) {
      toast.error("Please log in to set a goal.");
      rememberReturnPath(
        `${window.location.pathname}${window.location.search}${window.location.hash}`
      );
      navigate("/login");
      return;
    }
    if (!user?.isProfileComplete) {
      toast.error("Complete your profile to set a goal.");
      return;
    }
    setSettingGoal(true);
    try {
      const res = await voucherAPI.setGoal(offer._id, { skipErrorToast: true });
      setGoal(res.data?.goal || null);
      setEnded(null);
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
    <div className="home-page shop-page" ref={pageRef}>
      <div className="home-stage">
        <div className="home-hero-pin">
          <section className="home-hero shop-hero" style={{ "--sky": `url(${skyBg})` }}>
            <div className="home-hero-sky" aria-hidden="true" />
            <div className="home-hero-motion shop-hero-motion">
              <div className="shop-hero-inner">
                <div className="shop-hero-copy">
                  <h1>
                    <span className="shop-hero-line-wrap">
                      <span className="shop-hero-line">Your next favourite.</span>
                    </span>
                    <span className="shop-hero-line-wrap">
                      <span className="shop-hero-line">Already earned.</span>
                    </span>
                  </h1>
                  <p>
                    A coffee on your way. A climb after work. Turn your everyday opinions into a
                    little more of what you love.
                  </p>
                  <button type="button" className="home-pill home-pill-lg home-pill-white" onClick={goRewards}>
                    Rewards
                  </button>
                </div>
                <CreditArc credits={userCredits} />
              </div>
            </div>
          </section>
        </div>

        <div className="home-sheet shop-sheet">
        <div className="shop-catalog">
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
                  className="home-pill home-pill-sm home-pill-white"
                  onClick={() => navigate("/standalone-surveys", { state: { scrollToCatalog: true } })}
                >
                  {surveysForCredits(Math.max(0, (Number(goal.goalPrice) || 0) - (Number(goal.earned) || 0))) <= 1
                    ? "Take a survey"
                    : "Find a survey"}
                </button>
              ) : !goal && !ended ? (
                <button type="button" className="home-pill home-pill-sm home-pill-blue" onClick={() => navigate("/goal")}>
                  Pick my goal
                </button>
              ) : null}
            />
          ) : null}
          {recommendedOffers.length > 0 && (
            <section className="shop-recommended" aria-label="Recommended for you">
              <div className="shop-title-row">
                <span className="shop-dots" aria-hidden="true">
                  {Array.from({ length: 16 }, (_, i) => (
                    <i key={i} style={{ "--i": i }} />
                  ))}
                </span>
                <h2>Recommended for you</h2>
              </div>
              <p className="shop-head-copy shop-recommended-copy">A few rewards picked for you.</p>
              <div className="shop-grid shop-recommended-grid">
                {recommendedOffers.map((offer, idx) => (
                  <div key={offer._id} className="shop-grid-item">
                    <RewardCard
                      offer={offer}
                      index={idx}
                      userCredits={isLoggedIn ? userCredits : undefined}
                      avgSurveyCredits={avgSurveyCredits}
                      goal={goal}
                      settingGoal={settingGoal}
                      onRedeem={(offer, index) => handleSelectOffer(offer, index, "shop_recommended")}
                      onViewStore={(businessId) => navigate(`/shop/merchant/${businessId}`)}
                    />
                  </div>
                ))}
              </div>
            </section>
          )}
          <div className="shop-head" id="shop-rewards-list">
            <div>
              <div className="shop-title-row">
                <span className="shop-dots" aria-hidden="true">
                  {Array.from({ length: 16 }, (_, i) => (
                    <i key={i} style={{ "--i": i }} />
                  ))}
                </span>
                <h2>Rewards Shop</h2>
              </div>
              <p className="shop-head-copy">
                Made for your lunch breaks, weekends, and just because days.
              </p>
            </div>
            <label className="shop-search">
              <span className="sr-only">Search rewards</span>
              <input
                value={searchDraft}
                onChange={(event) => setSearchDraft(event.target.value)}
                placeholder="Upark, restaurant, cafe..."
              />
              <Search size={16} />
            </label>
          </div>

          <div className="shop-toolbar">
            <p className="shop-showing">
              {loadingOffers
                ? "Loading rewards"
                : catalogTotal === 0
                ? sortOrder === "affordable"
                  ? "Showing 0 affordable rewards"
                  : "Showing 0 rewards"
                : `Showing ${rangeStart + 1}-${rangeEnd} of ${catalogTotal} rewards`}
            </p>
            <label className="shop-sort">
              <span>Sort by:</span>
              <select
                value={sortOrder}
                onChange={(event) => setShopParams({ sort: event.target.value, page: 1 })}
              >
                <option value="mixed">Mixed order</option>
                <option value="latest">Latest Rewards</option>
                <option value="affordable">Affordable</option>
                <option value="asc">Credits: Low to High</option>
                <option value="desc">Credits: High to Low</option>
              </select>
              <ChevronDown size={14} />
            </label>
          </div>

          {fetchError ? (
            <div className="shop-status">
              <SearchX className="h-16 w-16 text-gray-300 mx-auto mb-4" />
              <h3>Couldn’t load rewards</h3>
              <p>{fetchError}</p>
              <button
                type="button"
                className="home-pill home-pill-sm home-pill-navy"
                onClick={() => setRetryTick((n) => n + 1)}
              >
                Retry
              </button>
            </div>
          ) : loadingOffers ? (
            <div className="shop-spinner" aria-label="Loading rewards" />
          ) : affordableEmpty ? (
            <div className="shop-status">
              <ClipboardList className="h-16 w-16 text-gray-300 mx-auto mb-4" />
              <h3>Nothing you can afford yet</h3>
              <p>
                You don’t have enough credits for these rewards right now.{" "}
                <button type="button" className="shop-status-link" onClick={goSurveys}>
                  Complete a survey
                </button>{" "}
                to earn more, then they’ll show up here.
              </p>
              <button type="button" className="home-pill home-pill-sm home-pill-navy" onClick={goSurveys}>
                Take a survey
              </button>
            </div>
          ) : filteredCatalog.length > 0 ? (
            <>
              <div className="shop-grid" ref={gridRef}>
                {pagedCatalog.map((offer, idx) => (
                  <div key={offer._id} className="shop-grid-item" data-offer-id={offer._id}>
                    <RewardCard
                      offer={offer}
                      index={rangeStart + idx}
                      userCredits={isLoggedIn ? userCredits : undefined}
                      avgSurveyCredits={avgSurveyCredits}
                      goal={goal}
                      settingGoal={settingGoal}
                      onRedeem={handleSelectOffer}
                      onViewStore={(businessId) => navigate(`/shop/merchant/${businessId}`)}
                    />
                  </div>
                ))}
              </div>
              <div className="shop-foot">
                <p className="shop-soon">More rewards coming soon</p>
                {catalogPages > 1 && (
                  <nav className="shop-pager" aria-label="rewards pagination">
                    <button
                      type="button"
                      className="shop-page-prev"
                      onClick={() => setShopParams({ page: safePage - 1 })}
                      disabled={safePage === 1}
                    >
                      Previous
                    </button>
                    {pageWindow(safePage, catalogPages).map((pageNum) => (
                      <button
                        key={pageNum}
                        type="button"
                        className={`shop-page-num ${safePage === pageNum ? "is-active" : ""}`}
                        onClick={() => setShopParams({ page: pageNum })}
                      >
                        {pageNum}
                      </button>
                    ))}
                    <button
                      type="button"
                      className="shop-page-next"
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
            <div className="shop-status">
              <SearchX className="h-16 w-16 text-gray-300 mx-auto mb-4" />
              <h3>No matching vouchers found</h3>
              <p>
                Nothing matches your search or filters right now. Try clearing them to see all
                rewards.
              </p>
              <button
                type="button"
                className="home-pill home-pill-sm home-pill-navy"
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
