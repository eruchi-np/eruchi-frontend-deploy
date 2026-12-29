import React, { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ChevronLeft, ChevronRight, Copy } from "lucide-react";
import toast from "react-hot-toast";
import HomeStreakBadge from "../../components/homepage/HomeStreakBadge";
import HomeStreakBonus from "../../components/homepage/HomeStreakBonus";
import HomeBlob from "../../components/homepage/HomeBlob";
import HomeDots from "../../components/homepage/HomeDots";
import HomeFooter from "../../components/homepage/HomeFooter";
import { initHomeCinema } from "../../components/homepage/homeCinema";
import { useAuth } from "../../context/AuthContext";
import { discoverAPI, sepSurveyAPI, voucherAPI } from "../../services/api";
import { isGoalFlow } from "../../utils/onboardingGate";
import { trackEvent } from "../../utils/visitorEvents";
import SurveyRow from "../../components/survey/SurveyRow";
import GoalPanel from "../../components/goal/GoalPanel";
import VoucherRedeemModal from "../../components/widgets/VoucherRedeemModal";
import { fetchOfferById, refreshGoalState } from "../../utils/openGoalOffer";
import skyBg from "../../assets/home/sky.jpg";
import opinionsLogo from "../../assets/home/features/opinions.png";
import creditsLogo from "../../assets/home/features/credits.png";
import rewardsLogo from "../../assets/home/features/rewards.png";
import trustedLogo from "../../assets/home/features/trusted.png";

const PILL =
  "home-pill inline-flex cursor-pointer appearance-none items-center justify-center rounded-[999px] border-0 text-[12px] font-bold uppercase leading-none tracking-[0.12em] no-underline transition-[transform,box-shadow,background-color,color] duration-[250ms] [text-decoration:none!important] [transition-timing-function:ease] hover:-translate-y-px active:translate-y-0 active:scale-[0.98] disabled:translate-y-0 disabled:scale-100 disabled:cursor-default disabled:bg-[#e6e8eb] disabled:text-[#8b939c] disabled:shadow-none";
const PILL_SM = `${PILL} home-pill-sm h-[42px] px-[22px]`;
const PILL_LG = `${PILL} home-pill-lg h-[50px] px-[28px]`;
const PILL_WHITE = "home-pill-white bg-white text-[#0c1520] [box-shadow:0_8px_24px_rgba(12,21,32,0.12)]";
const PILL_BLUE =
  "home-pill-blue bg-[#3399ff] text-[#0c1520] hover:shadow-[0_10px_24px_rgba(51,153,255,0.28)]";
const PILL_TURQUOISE =
  "home-pill-turquoise bg-[#2efdd4] text-[#0c1520] hover:shadow-[0_10px_24px_rgba(46,253,212,0.28)]";

const SECTION = "home-section mx-auto max-w-[1180px]";
const HEADING =
  "m-0 text-[clamp(32px,4vw,52px)] font-bold leading-[1.12] tracking-[-0.038em] text-[#0c1520]";

function mapDiscoverCard(card) {
  return {
    id: card.id || card.offerId,
    featured: Boolean(card.featured),
    image: card.imageUrl,
    title: card.title,
    venue: card.venue,
    creditsRequired: Number(card.creditsRequired) || 0,
    businessId: card.businessId,
    offerId: card.offerId,
  };
}

export default function Homepage() {
  const navigate = useNavigate();
  const { user, refreshUser } = useAuth();
  const [scrollPct, setScrollPct] = useState(0);
  const [thumbW, setThumbW] = useState(32);
  const [rewards, setRewards] = useState([]);
  const [activeReward, setActiveReward] = useState(null);
  const [discoverState, setDiscoverState] = useState("loading");
  const [goal, setGoal] = useState(null);
  const [ended, setEnded] = useState(null);
  const [nextDiscountPercent, setNextDiscountPercent] = useState(15);
  const [nextSurvey, setNextSurvey] = useState(null);
  const [goalOffer, setGoalOffer] = useState(null);
  const [openingGoalOffer, setOpeningGoalOffer] = useState(false);
  const scrollerRef = useRef(null);
  const pageRef = useRef(null);

  const isLoggedIn = Boolean(user);
  const streak = Number(user?.streakCount) || 0;
  const credits = Number(user?.credits) || 0;

  useEffect(() => {
    let cancelled = false;

    const loadDiscover = async () => {
      try {
        const res = await discoverAPI.getRewards();
        const rows = res?.data?.data;
        if (cancelled) return;
        const next = Array.isArray(rows)
          ? rows.map(mapDiscoverCard).filter((card) => card.image && card.businessId)
          : [];
        setRewards(next);
        setActiveReward(next[0]?.id ?? null);
        setDiscoverState("ready");
      } catch {
        if (!cancelled) {
          setRewards([]);
          setActiveReward(null);
          setDiscoverState("error");
        }
      }
    };

    loadDiscover();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!isLoggedIn) {
      setGoal(null);
      setEnded(null);
      setNextSurvey(null);
      return undefined;
    }
    let cancel = false;
    voucherAPI.getGoal({ skipErrorToast: true, skipAuthRedirect: true })
      .then((res) => {
        if (cancel) return;
        setGoal(res.data?.goal || null);
        setEnded(res.data?.ended || null);
        setNextDiscountPercent(Number(res.data?.nextDiscountPercent) || 15);
      })
      .catch(() => {
        if (!cancel) {
          setGoal(null);
          setEnded(null);
          setNextDiscountPercent(15);
        }
      });
    sepSurveyAPI.getAvailable({ page: 1, limit: 20, skipErrorToast: true })
      .then((res) => {
        const rows = Array.isArray(res.data?.data) ? res.data.data : [];
        const next = rows.find((survey) => !survey.isPoll);
        if (!cancel) setNextSurvey(next || null);
      })
      .catch(() => {});
    return () => {
      cancel = true;
    };
  }, [isLoggedIn]);

  useEffect(() => {
    trackEvent("page_view", "/");
    const html = document.documentElement;
    const prevHtmlOverflow = html.style.overflowX;
    const prevBodyOverflow = document.body.style.overflowX;
    const rootEl = document.getElementById("root");
    const prevRootOverflow = rootEl ? rootEl.style.overflowX : "";
    html.style.overflowX = "clip";
    document.body.style.overflowX = "clip";
    if (rootEl) rootEl.style.overflowX = "clip";

    const root = pageRef.current;
    const revert = initHomeCinema(root);

    return () => {
      revert();
      html.style.overflowX = prevHtmlOverflow;
      document.body.style.overflowX = prevBodyOverflow;
      if (rootEl) rootEl.style.overflowX = prevRootOverflow;
    };
  }, [isLoggedIn]);

  const syncCarousel = () => {
    const el = scrollerRef.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    setScrollPct(max > 0 ? el.scrollLeft / max : 0);
    setThumbW(Math.max(22, (el.clientWidth / el.scrollWidth) * 100));
  };

  useEffect(() => {
    const el = scrollerRef.current;
    if (!el) return;
    syncCarousel();
    el.addEventListener("scroll", syncCarousel, { passive: true });
    window.addEventListener("resize", syncCarousel);
    return () => {
      el.removeEventListener("scroll", syncCarousel);
      window.removeEventListener("resize", syncCarousel);
    };
  }, [rewards]);

  useEffect(() => {
    const timer = setTimeout(syncCarousel, 560);
    return () => clearTimeout(timer);
  }, [activeReward, rewards]);

  const goRewards = () => {
    trackEvent("cta_click", "/rewards");
    navigate("/shop");
  };

  const openPoster = (card) => {
    if (card.businessId) {
      trackEvent("cta_click", `/shop/merchant/${card.businessId}`);
      navigate(`/shop/merchant/${card.businessId}`);
      return;
    }
    goRewards();
  };

  const goSurveys = () => {
    trackEvent("cta_click", "/surveys");
    navigate("/standalone-surveys");
  };

  const goStarted = () => {
    trackEvent("cta_click", "/get_started");
    navigate("/signup");
  };

  const copyReferral = async () => {
    const code = user?.referralCode;
    if (!code) return;
    const link = `${window.location.origin}/signup?ref=${code}`;
    try {
      await navigator.clipboard.writeText(link);
      toast.success("Invite link copied");
    } catch {
      toast.error("Could not copy the invite link");
    }
  };

  const scrollCarousel = (dir) => {
    const el = scrollerRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * Math.min(420, el.clientWidth * 0.7), behavior: "smooth" });
  };

  return (
    <div
      className="home-page bg-white text-[#0c1520] [--icon:#c9cdd1] [--lime:#c8f53a] [--muted:#8a8f96] [--navy:#0c1520] [font-family:Inter,'Helvetica_Neue',Helvetica,sans-serif] [-moz-osx-font-smoothing:grayscale] [-webkit-font-smoothing:antialiased]"
      ref={pageRef}
    >
      <div className="home-stage relative">
        <div className="home-hero-pin sticky top-0 z-0 h-[calc(100dvh-var(--home-sheet-peek))] [--home-sheet-peek:0px] max-[1024px]:[--home-sheet-peek:calc(5.25rem_+_env(safe-area-inset-bottom,_0px)_+_56px)]">
          <section
            className="home-hero relative isolate flex h-full max-h-none min-h-full flex-col items-center justify-center overflow-hidden bg-[#16365c] px-[24px] pb-[80px] pt-[108px] after:pointer-events-none after:absolute after:inset-0 after:z-0 after:content-[''] after:[background:linear-gradient(180deg,rgba(8,30,60,0.18)_0%,rgba(8,30,60,0.08)_40%,rgba(8,30,60,0.28)_100%)] max-[640px]:px-[20px] max-[640px]:pb-[72px] max-[640px]:pt-[96px]"
            style={{ "--sky": `url(${skyBg})` }}
          >
            <div
              className="home-hero-sky absolute inset-[-8%] z-0 origin-center bg-cover [background-image:var(--sky)] [background-position:center_18%] motion-reduce:[transform:none!important]"
              aria-hidden="true"
            />
            <div className="home-hero-motion relative z-[1] motion-reduce:[transform:none!important]">
              <div className="home-hero-copy relative z-[1] max-w-[820px] text-center">
                <h1 className="m-0 mb-[18px] text-[clamp(34px,5.2vw,62px)] font-bold leading-[1.12] tracking-[-0.038em] text-white">
                  <span className="home-line block">You share the opinion.</span>
                  <span className="home-line block">
                    We spread the <em className="font-semibold italic text-[#2efdd4]">reward.</em>
                  </span>
                </h1>
                <p className="home-hero-sub mx-auto mb-[28px] mt-0 max-w-[560px] text-[clamp(13px,1.15vw,16px)] font-normal leading-[1.55] text-[rgba(255,255,255,0.92)]">
                  Fill short surveys or polls daily for Ruchi Credits that are directly redeemable for
                  exciting rewards!{" "}
                  <Link to="/faqs" className="text-inherit underline [text-underline-offset:3px]">
                    Learn More
                  </Link>
                </p>
                <div className="home-hero-ctas flex items-center justify-center gap-[12px]">
                  <button type="button" className={`${PILL_LG} ${PILL_TURQUOISE}`} onClick={goRewards}>
                    Rewards
                  </button>
                  {isLoggedIn ? (
                    <button type="button" className={`${PILL_LG} ${PILL_WHITE}`} onClick={goSurveys}>
                      Surveys
                    </button>
                  ) : (
                    <button type="button" className={`${PILL_LG} ${PILL_WHITE}`} onClick={goStarted}>
                      Get Started
                    </button>
                  )}
                </div>
                {isLoggedIn && (
                  <HomeStreakBonus streak={streak} credits={credits} />
                )}
              </div>
            </div>
            {isLoggedIn && (
              <HomeStreakBadge streak={streak} onClick={goSurveys} />
            )}
          </section>
        </div>

        <div className="home-sheet relative z-[2] mt-0 rounded-t-[88px] bg-white pt-[56px] max-[1024px]:rounded-t-[56px]">
        {isLoggedIn ? (
          <section className={`${SECTION} home-logged-block flex flex-col gap-[28px] px-[28px] pt-[8px]`}>
            <GoalPanel
              goal={goal}
              ended={ended}
              invite={!goal && !ended && !(isGoalFlow(user) && !user?.firstGoalSet)}
              nextDiscountPercent={nextDiscountPercent}
              userCredits={credits}
              user={user}
              onPickGoal={() => navigate("/goal")}
              onBuy={goal?.offerId ? async () => {
                if (openingGoalOffer) return;
                setOpeningGoalOffer(true);
                try {
                  const offer = await fetchOfferById(goal.offerId);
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
                  Find a survey
                </button>
              ) : !goal && !ended && !(isGoalFlow(user) && !user?.firstGoalSet) ? (
                <button type="button" className={`${PILL_SM} ${PILL_BLUE}`} onClick={() => navigate("/goal")}>
                  Pick my goal
                </button>
              ) : null}
            />
            {nextSurvey ? (
              <div className="home-next-survey flex w-full flex-col items-stretch gap-[14px]">
                <div className="shop-title-row flex items-center gap-[14px]">
                  <span className="shop-dots grid shrink-0 grid-cols-[repeat(4,6px)] gap-[4px]" aria-hidden="true">
                    {Array.from({ length: 16 }, (_, i) => (
                      <i key={i} className="h-[6px] w-[6px] rounded-[50%] bg-[#16365c] [transform-origin:center]" style={{ "--i": i }} />
                    ))}
                  </span>
                  <h2 className="m-0 text-[28px] font-bold tracking-[-0.03em] text-[#0c1520]">Your next survey</h2>
                </div>
                <div className="surveys-list flex w-full flex-col gap-[4px]">
                  <SurveyRow
                    survey={nextSurvey}
                    actionLabel="Start"
                    onView={(survey) => navigate(`/standalone-survey/${survey._id}`)}
                  />
                </div>
              </div>
            ) : null}
          </section>
        ) : null}
        {isLoggedIn && user?.referralCode && (
          <section className={`${SECTION} home-referral-slot relative z-[3] px-[28px] pb-[4px]`}>
            <div className="home-referral relative z-[3] flex items-center justify-between gap-[16px] rounded-[20px] border-[1.5px] border-[#e4e8ee] bg-white px-[20px] py-[18px] max-[640px]:flex-col max-[640px]:items-start">
              <div>
                <p className="home-referral-kicker m-0 text-[11px] font-bold uppercase tracking-[0.14em] text-[#8a8f96]">Refer your friends and earn more <b>Ruchi Credits</b></p>
                <p className="home-referral-code mb-0 mt-[4px] text-[28px] font-bold tracking-[0.18em] text-[#0c1520]">{user.referralCode}</p>
                <p className="home-referral-note mb-0 mt-[6px] max-w-[520px] text-[13px] leading-[1.45] text-[#8a8f96]">
                  {`${user.referralsCompleted || 0} of ${user.referralsMax || 5} people referred.`}
                  {user.nextReferralCredits
                    ? ` Next referral pays ${user.nextReferralCredits} credits. Each refers earns you more credits`
                    : " You've used all 5 referrals."}
                  {user.referralsReserved > 0
                    ? ` ${user.referralsReserved} waiting to verify their email.`
                    : ""}
                  {user.acceptingReferrals === false && user.nextReferralCredits
                    ? " This code is full until one of those signups verifies or expires."
                    : ""}
                </p>
              </div>
              <button
                type="button"
                className="home-referral-btn inline-flex h-[44px] shrink-0 cursor-pointer items-center justify-center gap-[8px] rounded-[999px] border-[1.5px] border-[#d8dde3] bg-white px-[22px] text-[12px] font-bold uppercase tracking-[0.12em] text-[#0c1520] hover:-translate-y-px"
                onClick={copyReferral}
              >
                <Copy size={14} />
                Copy invite link
              </button>
            </div>
          </section>
        )}
        {!isLoggedIn ? <section className={`${SECTION} home-meet grid grid-cols-[minmax(240px,0.9fr)_1.1fr] items-center gap-[64px] overflow-visible px-[28px] pb-[40px] pt-[72px] max-[1024px]:grid-cols-1 max-[1024px]:gap-[36px]`} id="meet">
          <HomeDots />

          <div className="home-meet-copy">
            <p className="mb-[22px] mt-0 max-w-[460px] text-[15px] font-normal leading-[1.7] text-[#8a8f96]">
              eRuchi is a community of everyday people sharing honest feedback with the brands
              around them. Short surveys. Real rewards. A better way to spend your opinions.
            </p>
            <h2 className={HEADING}>Meet your new favourite rewards platform</h2>
          </div>
        </section> : null}

        {!isLoggedIn ? <section className={`${SECTION} home-features grid grid-cols-[1fr_auto_1fr] items-center gap-[36px] pb-[96px] pt-[36px] max-[1024px]:grid-cols-1 max-[1024px]:gap-[36px]`}>
          <div className="home-feature-col flex flex-col gap-[72px]">
            <Feature
              icon={opinionsLogo}
              title="Share Your Opinions"
              body="Take short surveys and polls that help local businesses understand what people like you actually want."
            />
            <Feature
              icon={rewardsLogo}
              title="Unlock Real Rewards"
              body="Redeem credits for discounts at cafés, gyms, shops and experiences right around you."
            />
          </div>

          <HomeBlob />

          <div className="home-feature-col flex flex-col gap-[72px]">
            <Feature
              icon={creditsLogo}
              title="Earn Ruchi Credits"
              body="Every completed survey adds credits to your wallet — ready to spend on rewards you actually use."
            />
            <Feature
              icon={trustedLogo}
              title="Safe & Trusted"
              body="Your data stays private. We only share aggregated insights, never your personal answers."
            />
          </div>
        </section> : null}

        <section className={`${SECTION} home-discover pb-[88px] pt-[24px]`}>
          <div className="home-discover-head relative mb-[36px] text-center">
            <h2 className={HEADING}>
              Discover what everyone is <em className="font-semibold italic">redeeming</em>
            </h2>
            <p className="mx-auto mb-0 mt-[12px] max-w-[420px] text-[14px] leading-[1.6] text-[#8a8f96]">
              Don&apos;t let those credits sit idle. See what the community is redeeming and grab it
              before it&apos;s gone.
            </p>
            {rewards.length > 0 && (
              <div className="home-arrows flex gap-[8px] max-[1024px]:mt-[16px] max-[1024px]:justify-center min-[1025px]:absolute min-[1025px]:right-0 min-[1025px]:top-[8px]">
                <button
                  type="button"
                  className="home-arrow inline-flex h-[36px] w-[36px] cursor-pointer items-center justify-center rounded-[8px] border-0 bg-[#eceff2] text-[#9aa1a8] transition-[background-color,color,transform] duration-200 [transition-timing-function:ease] hover:bg-[#e2e6ea] hover:text-[#0c1520]"
                  aria-label="Previous rewards"
                  onClick={() => scrollCarousel(-1)}
                >
                  <ChevronLeft size={18} />
                </button>
                <button
                  type="button"
                  className="home-arrow inline-flex h-[36px] w-[36px] cursor-pointer items-center justify-center rounded-[8px] border-0 bg-[#eceff2] text-[#9aa1a8] transition-[background-color,color,transform] duration-200 [transition-timing-function:ease] hover:bg-[#e2e6ea] hover:text-[#0c1520]"
                  aria-label="Next rewards"
                  onClick={() => scrollCarousel(1)}
                >
                  <ChevronRight size={18} />
                </button>
              </div>
            )}
          </div>

          {rewards.length > 0 ? (
          <div
            className="home-carousel flex snap-x snap-mandatory gap-[16px] overflow-x-auto scroll-smooth pb-[8px] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            ref={scrollerRef}
          >
            {rewards.map((card) => {
              const expanded = activeReward === card.id;
              const needed = Number(card.creditsRequired) || 0;
              const showRing = needed > 0;
              return (
                <article
                  key={card.id}
                  className={
                    expanded
                      ? "home-card is-wide group relative isolate h-[320px] w-[min(620px,52vw)] min-w-[380px] shrink-0 cursor-pointer snap-start overflow-hidden rounded-[22px] bg-[#ddd] transition-[width,min-width] duration-[550ms] [transition-timing-function:cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none max-[1024px]:w-[78vw] max-[1024px]:min-w-[240px] max-[640px]:h-[280px]"
                      : "home-card group relative isolate h-[320px] w-[168px] min-w-[168px] shrink-0 cursor-pointer snap-start overflow-hidden rounded-[22px] bg-[#ddd] transition-[width,min-width] duration-[550ms] [transition-timing-function:cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none max-[640px]:h-[280px] max-[640px]:w-[140px] max-[640px]:min-w-[140px]"
                  }
                  onClick={() => openPoster(card)}
                  onMouseEnter={() => setActiveReward(card.id)}
                  onFocus={() => setActiveReward(card.id)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      openPoster(card);
                    }
                  }}
                  role="button"
                  tabIndex={0}
                >
                  <img
                    src={card.image}
                    alt={card.title}
                    className={
                      expanded
                        ? "block h-full w-full object-cover object-[50%_28%] scale-[1.02] transition-transform duration-[600ms] [transition-timing-function:ease]"
                        : "block h-full w-full object-cover transition-transform duration-[600ms] [transition-timing-function:ease]"
                    }
                  />
                  <div
                    className={
                      expanded
                        ? "home-card-overlay pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(0,0,0,0.05)_30%,rgba(0,0,0,0.55)_100%)] opacity-100 transition-opacity duration-[350ms] [transition-timing-function:ease]"
                        : "home-card-overlay pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(0,0,0,0.05)_30%,rgba(0,0,0,0.55)_100%)] opacity-0 transition-opacity duration-[350ms] [transition-timing-function:ease]"
                    }
                  />
                  <div
                    className={
                      expanded
                        ? "home-card-foot pointer-events-none absolute bottom-[16px] left-[16px] right-[16px] z-[1] flex items-end justify-between gap-[12px] opacity-100 transition-opacity duration-[350ms] [transition-timing-function:ease] max-[1024px]:flex-col max-[1024px]:items-stretch"
                        : "home-card-foot pointer-events-none absolute bottom-[16px] left-[16px] right-[16px] z-[1] flex items-end justify-between gap-[12px] opacity-0 transition-opacity duration-[350ms] [transition-timing-function:ease]"
                    }
                  >
                    <div className="home-card-copy relative z-[1] min-w-0 flex-1 text-white">
                      <strong className="mb-[4px] block text-[22px] font-bold tracking-[-0.03em]">{card.title}</strong>
                      <span className="text-[13px] opacity-90">{card.venue}</span>
                    </div>
                    {showRing && (
                      <div
                        className={
                          expanded
                            ? "home-credit-ring relative z-[1] ml-auto flex h-auto w-auto flex-row items-center gap-[10px] rounded-[22px] bg-[rgba(12,21,32,0.42)] py-[10px] pl-[10px] pr-[14px] backdrop-blur-[8px] max-[1024px]:max-w-none max-[1024px]:self-end"
                            : "home-credit-ring relative z-[1] ml-auto flex h-auto w-auto flex-row items-center gap-[10px] rounded-[22px] bg-[rgba(12,21,32,0.42)] py-[10px] pl-[10px] pr-[14px] backdrop-blur-[8px]"
                        }
                      >
                        <CreditRing earned={credits} needed={needed} />
                        <CreditRingLabel credits={credits} needed={needed} />
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
          ) : discoverState !== "loading" ? (
            <p className="home-discover-empty m-0 text-center text-[14px] leading-[1.6] text-[#8a8f96]">
              {discoverState === "error"
                ? "Rewards could not be loaded. Refresh the page to try again."
                : "Partner rewards show up here once a store has a poster and a live offer."}
            </p>
          ) : null}

          <div className="home-carousel-ui mt-[28px] flex flex-col items-center gap-[28px]">
            {rewards.length > 0 && (
              <div className="home-scroll-track relative h-[4px] w-[min(280px,50%)] overflow-hidden rounded-[999px] bg-[#e6e8eb]" aria-hidden="true">
                <span
                  className="home-scroll-thumb absolute top-0 h-full rounded-[999px] bg-[#0c1520] transition-[left] duration-[120ms] [transition-timing-function:linear]"
                  style={{
                    width: `${thumbW}%`,
                    left: `${scrollPct * (100 - thumbW)}%`,
                  }}
                />
              </div>
            )}
            <button type="button" className={`${PILL_LG} ${PILL_BLUE}`} onClick={goRewards}>
              View All Rewards
            </button>
          </div>
        </section>
        </div>
      </div>

      <HomeFooter />

      {goalOffer ? (
        <VoucherRedeemModal
          offer={goalOffer}
          receivedVia="home_goal"
          userCredits={credits}
          goal={goal}
          nextDiscountPercent={nextDiscountPercent}
          showGoalActions={isLoggedIn}
          onClose={() => setGoalOffer(null)}
          onRedeemed={async () => {
            try {
              await refreshGoalState({ setGoal, setEnded, setNextDiscountPercent });
              await refreshUser();
            } catch {
              // keep prior state
            }
          }}
          onSuccess={() => setGoalOffer(null)}
        />
      ) : null}
    </div>
  );
}

function Feature({ icon, title, body }) {
  return (
    <div className="home-feature flex flex-col items-center gap-[12px] text-center">
      <div className="home-feature-icon h-[56px] w-[56px] shrink-0">
        <img src={icon} alt="" className="block h-full w-full object-contain" />
      </div>
      <div>
        <h3 className="mb-[8px] mt-0 text-[18px] font-bold tracking-[-0.02em]">{title}</h3>
        <p className="mx-auto my-0 max-w-[240px] text-[13.5px] leading-[1.6] text-[#8a8f96]">{body}</p>
      </div>
    </div>
  );
}

function CreditRingLabel({ credits, needed }) {
  return (
    <div className="home-credit-label relative z-[1] max-w-none text-left leading-[1.15] text-white" aria-label={`${credits} out of ${needed} credits`}>
      <b className="block whitespace-nowrap text-[14px] font-bold tracking-[-0.02em]">
        {credits} out of {needed}
      </b>
      <small className="text-[11px] opacity-85">credits</small>
    </div>
  );
}

function CreditRing({ earned, needed }) {
  const r = 34;
  const c = 2 * Math.PI * r;
  const pct = needed > 0 ? Math.min(1, Math.max(0, earned) / needed) : 0;
  return (
    <svg viewBox="0 0 88 88" fill="none" className="relative h-[54px] w-[54px] flex-[0_0_54px]">
      <circle cx="44" cy="44" r={r} stroke="rgba(255,255,255,0.22)" strokeWidth="6" />
      <circle
        cx="44"
        cy="44"
        r={r}
        stroke="#3399ff"
        strokeWidth="6"
        strokeLinecap="round"
        strokeDasharray={c}
        strokeDashoffset={c * (1 - pct)}
        transform="rotate(-90 44 44)"
      />
    </svg>
  );
}
