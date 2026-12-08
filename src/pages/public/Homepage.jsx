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
import "../../components/homepage/homepage.css";
import "../../components/shop/shop.css";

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
    <div className="home-page" ref={pageRef}>
      <div className="home-stage">
        <div className="home-hero-pin">
          <section className="home-hero" style={{ "--sky": `url(${skyBg})` }}>
            <div className="home-hero-sky" aria-hidden="true" />
            <div className="home-hero-motion">
              <div className="home-hero-copy">
                <h1>
                  <span className="home-line">You share the opinion.</span>
                  <span className="home-line">
                    We spread the <em>reward.</em>
                  </span>
                </h1>
                <p className="home-hero-sub">
                  Fill short surveys or polls daily for Ruchi Credits that are directly redeemable for
                  exciting rewards!{" "}
                  <Link to="/faqs">Learn More</Link>
                </p>
                <div className="home-hero-ctas">
                  <button type="button" className="home-pill home-pill-lg home-pill-turquoise" onClick={goRewards}>
                    Rewards
                  </button>
                  {isLoggedIn ? (
                    <button type="button" className="home-pill home-pill-lg home-pill-white" onClick={goSurveys}>
                      Surveys
                    </button>
                  ) : (
                    <button type="button" className="home-pill home-pill-lg home-pill-white" onClick={goStarted}>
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

        <div className="home-sheet">
        {isLoggedIn ? (
          <section className="home-section home-logged-block">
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
                  className="home-pill home-pill-sm home-pill-white"
                  onClick={() => navigate("/standalone-surveys", { state: { scrollToCatalog: true } })}
                >
                  Find a survey
                </button>
              ) : !goal && !ended && !(isGoalFlow(user) && !user?.firstGoalSet) ? (
                <button type="button" className="home-pill home-pill-sm home-pill-blue" onClick={() => navigate("/goal")}>
                  Pick my goal
                </button>
              ) : null}
            />
            {nextSurvey ? (
              <div className="home-next-survey">
                <div className="shop-title-row">
                  <span className="shop-dots" aria-hidden="true">
                    {Array.from({ length: 16 }, (_, i) => (
                      <i key={i} style={{ "--i": i }} />
                    ))}
                  </span>
                  <h2>Your next survey</h2>
                </div>
                <div className="surveys-list">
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
          <section className="home-section home-referral-slot">
            <div className="home-referral">
              <div>
                <p className="home-referral-kicker">Refer your friends and earn more <b>Ruchi Credits</b></p>
                <p className="home-referral-code">{user.referralCode}</p>
                <p className="home-referral-note">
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
              <button type="button" className="home-referral-btn" onClick={copyReferral}>
                <Copy size={14} />
                Copy invite link
              </button>
            </div>
          </section>
        )}
        {!isLoggedIn ? <section className="home-section home-meet" id="meet">
          <HomeDots />

          <div className="home-meet-copy">
            <p>
              eRuchi is a community of everyday people sharing honest feedback with the brands
              around them. Short surveys. Real rewards. A better way to spend your opinions.
            </p>
            <h2>Meet your new favourite rewards platform</h2>
          </div>
        </section> : null}

        {!isLoggedIn ? <section className="home-section home-features">
          <div className="home-feature-col">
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

          <div className="home-feature-col">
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

        <section className="home-section home-discover">
          <div className="home-discover-head">
            <h2>
              Discover what everyone is <em>redeeming</em>
            </h2>
            <p>
              Don&apos;t let those credits sit idle. See what the community is redeeming and grab it
              before it&apos;s gone.
            </p>
            {rewards.length > 0 && (
              <div className="home-arrows">
                <button type="button" className="home-arrow" aria-label="Previous rewards" onClick={() => scrollCarousel(-1)}>
                  <ChevronLeft size={18} />
                </button>
                <button type="button" className="home-arrow" aria-label="Next rewards" onClick={() => scrollCarousel(1)}>
                  <ChevronRight size={18} />
                </button>
              </div>
            )}
          </div>

          {rewards.length > 0 ? (
          <div className="home-carousel" ref={scrollerRef}>
            {rewards.map((card) => {
              const expanded = activeReward === card.id;
              const needed = Number(card.creditsRequired) || 0;
              const showRing = needed > 0;
              return (
                <article
                  key={card.id}
                  className={`home-card ${expanded ? "is-wide" : ""}`}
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
                  <img src={card.image} alt={card.title} />
                  <div className="home-card-overlay" />
                  <div className="home-card-foot">
                    <div className="home-card-copy">
                      <strong>{card.title}</strong>
                      <span>{card.venue}</span>
                    </div>
                    {showRing && (
                      <div className="home-credit-ring">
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
            <p className="home-discover-empty">
              {discoverState === "error"
                ? "Rewards could not be loaded. Refresh the page to try again."
                : "Partner rewards show up here once a store has a poster and a live offer."}
            </p>
          ) : null}

          <div className="home-carousel-ui">
            {rewards.length > 0 && (
              <div className="home-scroll-track" aria-hidden="true">
                <span
                  className="home-scroll-thumb"
                  style={{
                    width: `${thumbW}%`,
                    left: `${scrollPct * (100 - thumbW)}%`,
                  }}
                />
              </div>
            )}
            <button type="button" className="home-pill home-pill-lg home-pill-blue" onClick={goRewards}>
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
    <div className="home-feature">
      <div className="home-feature-icon">
        <img src={icon} alt="" />
      </div>
      <div>
        <h3>{title}</h3>
        <p>{body}</p>
      </div>
    </div>
  );
}

function CreditRingLabel({ credits, needed }) {
  return (
    <div className="home-credit-label" aria-label={`${credits} out of ${needed} credits`}>
      <b>
        {credits} out of {needed}
      </b>
      <small>credits</small>
    </div>
  );
}

function CreditRing({ earned, needed }) {
  const r = 34;
  const c = 2 * Math.PI * r;
  const pct = needed > 0 ? Math.min(1, Math.max(0, earned) / needed) : 0;
  return (
    <svg viewBox="0 0 88 88" fill="none">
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
