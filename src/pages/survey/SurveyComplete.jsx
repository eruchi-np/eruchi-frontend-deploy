import React, { useEffect } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import VoucherRedeemModal from "../../components/widgets/VoucherRedeemModal";
import RewardCard from "../../components/shop/RewardCard";
import GoalPanel, { GoalProfileNote } from "../../components/goal/GoalPanel";
import { surveysForCredits } from "../../utils/voucherGoal";
import SurveyRow from "../../components/survey/SurveyRow";
import { useAuth } from "../../context/AuthContext";
import { readSurveyCompleteState } from "../../utils/surveyComplete";
import { trackHealthEvent } from "../../utils/healthEvents";
import skyBg from "../../assets/home/sky.jpg";
import CreditArc from "./surveyComplete/CreditArc.jsx";
import StreakChip from "./surveyComplete/StreakChip.jsx";
import useSurveyCompleteOffers from "./surveyComplete/useSurveyCompleteOffers.js";
import SurveysEmptyReminder from "../../components/survey/SurveysEmptyReminder.jsx";
import "../../components/homepage/homepage.css";
import "../../components/shop/shop.css";

function ShopDots() {
  return (
    <span className="shop-dots" aria-hidden="true">
      {Array.from({ length: 16 }, (_, i) => (
        <i key={i} style={{ "--i": i }} />
      ))}
    </span>
  );
}

export default function SurveyComplete() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const completion = readSurveyCompleteState(location.state);

  const {
    credits,
    avgSurveyCredits,
    loading,
    fetchError,
    selectedOffer,
    setSelectedOffer,
    nextSurvey,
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
    handleRedeemed,
    openGoalBuy,
    ended,
    retry,
  } = useSurveyCompleteOffers(completion);

  const streakCount = Number(completion?.streakCount ?? user?.streakCount);
  const previousStreak = Number(
    completion?.previousStreak ?? user?.streakCount ?? 0
  );
  const streakIncreased =
    completion?.streakIncreased === true ||
    (Number.isFinite(streakCount) &&
      Number.isFinite(previousStreak) &&
      streakCount > previousStreak);
  const showStreak =
    Number.isFinite(streakCount) && (streakIncreased || streakCount > 0);

  useEffect(() => {
    if (!completion?.promptId) return undefined;
    try {
      sessionStorage.setItem("eruchi_reward_prompt", completion.promptId);
    } catch {
      // ignore
    }
    trackHealthEvent("reward_prompt_shown", { eventId: completion.promptId });
    return () => {
      try {
        sessionStorage.removeItem("eruchi_reward_prompt");
      } catch {
        // ignore
      }
    };
  }, [completion?.promptId]);

  if (!completion) {
    return <Navigate to="/standalone-surveys" replace />;
  }

  const earned = completion.creditsEarned || 0;
  const firstSurvey = completion.firstSurvey === true;
  const profileFirst = firstSurvey && completion.source === "profile";
  const firstName = user?.firstName || "there";
  const goalPrice = Number(goal?.goalPrice) || 0;
  const goalEarned = Number(goal?.earned) || 0;
  const step2CreditsLeft = user?.isRegistrationComplete ? 0 : 5;
  const profileCreditsLeft = (user?.isProfileComplete ? 0 : 10) + step2CreditsLeft;
  const surveysLeft = surveysForCredits(Math.max(0, goalPrice - goalEarned));
  const surveysAfterStep2 = surveysForCredits(Math.max(0, goalPrice - goalEarned - step2CreditsLeft));
  const surveysAfterProfile = surveysForCredits(Math.max(0, goalPrice - goalEarned - profileCreditsLeft));
  const surveysDone = !loading && !nextSurvey;
  const streakDisplay = Number.isFinite(streakCount) ? streakCount : 0;
  const goalSub = profileFirst
    ? (
      <>
        Your profile Ruchi Credits count towards the goal. About{" "}
        <b>{surveysLeft} more {surveysLeft === 1 ? "survey" : "surveys"}</b>
        {step2CreditsLeft > 0
          ? `, or ${surveysAfterStep2} once Step 2 is done.`
          : "."}
      </>
    )
    : firstSurvey && profileCreditsLeft > 0
      ? `Every Ruchi Credit counts: surveys, your profile and streak bonuses. About ${surveysLeft} more ${surveysLeft === 1 ? "survey" : "surveys"}, or ${surveysAfterProfile} once your profile is done.`
      : undefined;
  const bonusNote =
    completion.streakBonus > 0
      ? ` (including a ${completion.streakBonus} Ruchi Credit streak bonus)`
      : "";

  return (
    <div
      className={`home-page shop-page survey-complete-page${
        firstSurvey ? "" : " is-standard"
      }`}
    >
      <div className="home-stage">
        <div className="home-hero-pin">
          <section
            className="home-hero shop-hero"
            style={{ "--sky": `url(${skyBg})` }}
          >
            <div className="home-hero-sky" aria-hidden="true" />
            <div className="home-hero-motion shop-hero-motion">
              {firstSurvey ? (
                <div className="shop-hero-inner survey-complete-hero">
                  <CreditArc amount={earned} variant="earned" />
                  <div className="shop-hero-copy">
                    <h1>
                      <span className="shop-hero-line-wrap">
                        <span className="shop-hero-line">
                          {profileFirst
                            ? `Profile done, ${firstName}.`
                            : `That's your first, ${firstName}.`}
                        </span>
                      </span>
                    </h1>
                    <p>
                      {credits.toLocaleString()} Ruchi Credits are in your balance.
                      {earned > 0 ? ` (+${earned} from this survey)` : ""}
                    </p>
                  </div>
                  <StreakChip
                    from={streakIncreased ? previousStreak : streakDisplay}
                    to={streakDisplay}
                    centered
                  />
                </div>
              ) : (
                <div className="shop-hero-inner survey-complete-standard">
                  <div className="survey-complete-standard-main">
                    <div className="survey-complete-standard-top">
                      <CreditArc amount={earned} variant="earned" />
                      <div className="shop-hero-copy">
                        <h1>
                          <span className="shop-hero-line-wrap">
                            <span className="shop-hero-line">Survey complete</span>
                          </span>
                        </h1>
                        <p>
                          Thanks, your answers are in. {credits.toLocaleString()} Ruchi Credits are now in your balance
                          {earned > 0 ? ` (+${earned} earned)` : ""}
                          {bonusNote}.
                        </p>
                      </div>
                    </div>
                    {showStreak ? (
                      <StreakChip
                        from={streakIncreased ? previousStreak : streakCount}
                        to={streakCount}
                      />
                    ) : null}
                    {goal || ended ? (
                      <GoalPanel
                        goal={goal}
                        ended={ended}
                        compact
                        sub={goalSub}
                        userCredits={credits}
                        user={user}
                        onBuy={goal?.unlocked ? openGoalBuy : null}
                      />
                    ) : null}
                  </div>
                </div>
              )}
            </div>
          </section>
        </div>

        <div className="home-sheet shop-sheet">
          <div className="shop-catalog">
            {firstSurvey ? (
              <section className="mb-8">
                <h2>Streak bonuses</h2>
                <p className="shop-head-copy">
                  {profileFirst
                    ? "Your streak can start today. Take a survey from Available Surveys to begin."
                    : "Your first bonus comes on day 7, then on day 15 and day 30."}
                </p>
                <div className="goal-bonus-row">
                  <div><i>Day 7</i><b>+35</b><span>Ruchi Credits</span></div>
                  <div><i>Day 15</i><b>+50</b><span>Ruchi Credits</span></div>
                  <div><i>Day 30</i><b>+110</b><span>Ruchi Credits</span></div>
                </div>
              </section>
            ) : null}
            {firstSurvey && (goal || ended) ? (
              <GoalPanel
                goal={goal}
                ended={ended}
                sub={goalSub}
                pendingCredits={profileFirst ? step2CreditsLeft : profileCreditsLeft}
                user={user}
                userCredits={credits}
                onBuy={goal?.unlocked ? openGoalBuy : null}
              />
            ) : null}
            {nextSurvey ? (
              <section className="mb-12" aria-labelledby="nx-h">
                <div className="shop-head mb-6">
                  <div>
                    <div className="shop-title-row">
                      <ShopDots />
                      <h2 id="nx-h">Up next</h2>
                    </div>
                    <p className="shop-head-copy">
                      Each survey brings your next reward closer.
                    </p>
                  </div>
                </div>
                <div className="surveys-list">
                  <SurveyRow
                    survey={nextSurvey}
                    onView={openNextSurvey}
                    actionLabel="Next survey"
                  />
                </div>
              </section>
            ) : null}

            {surveysDone ? (
              <section className="mb-16" aria-labelledby="ad-h">
                <div className="shop-head mb-0">
                  <div>
                    <div className="shop-title-row">
                      <ShopDots />
                      <h2 id="ad-h">You completed all your surveys!</h2>
                    </div>
                    <SurveysEmptyReminder copyClassName="shop-head-copy !max-w-none" />
                    <p className="shop-head-copy !max-w-none mt-4">
                      In the meantime, check out the rewards picked for you
                      below, or{" "}
                      <Link
                        to={shopLink}
                        className="font-semibold text-[#0c1520] underline decoration-[rgba(12,21,32,.35)] underline-offset-3 hover:decoration-[#0c1520]"
                        onClick={() => trackAction("shop")}
                      >
                        browse all rewards
                      </Link>
                      .
                    </p>
                  </div>
                </div>
              </section>
            ) : null}

            <section className="shop-recommended" aria-labelledby="rw-h">
              <div className="shop-title-row">
                <ShopDots />
                <h2 id="rw-h">
                  {almostThere
                    ? "You’re close to your first reward!"
                    : "Rewards you can claim now"}
                </h2>
              </div>
              <p className="shop-head-copy shop-recommended-copy">
                {almostThere ? (
                  <>We think you’ll love these!</>
                ) : (
                  <>
                    You have{" "}
                    <b className="font-semibold tabular-nums text-[#0c1520]">
                      {credits.toLocaleString()} Ruchi Credits
                    </b>
                    . Pick any of these.
                  </>
                )}
              </p>

              {loading ? (
                <div
                  className="shop-grid shop-recommended-grid"
                  aria-busy="true"
                >
                  {[0, 1, 2, 3].map((n) => (
                    <div
                      key={n}
                      className="shop-grid-item sc-skel min-h-[316px] rounded-[28px] bg-[#eceff2]"
                    />
                  ))}
                </div>
              ) : fetchError ? (
                <div className="shop-status">
                  <h3>We couldn’t load rewards right now</h3>
                  <p>
                    Your {earned} Ruchi Credits are safe. Try again, or browse
                    them in the shop.
                  </p>
                  <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
                    <Link
                      to={shopLink}
                      className="home-pill home-pill-sm home-pill-navy"
                      onClick={() => trackAction("shop")}
                    >
                      See all rewards
                    </Link>
                    <button
                      type="button"
                      className="home-pill home-pill-sm home-pill-ghost"
                      onClick={retry}
                    >
                      Try again
                    </button>
                  </div>
                </div>
              ) : displayedOffers.length === 0 ? (
                <div className="shop-status">
                  <h3>No offers right now</h3>
                  <p>New partner rewards will show up here as they go live.</p>
                  <Link
                    to={shopLink}
                    className="home-pill home-pill-sm home-pill-navy"
                    onClick={() => trackAction("shop")}
                  >
                    See all rewards
                  </Link>
                </div>
              ) : (
                <div className="shop-grid shop-recommended-grid">
                  {displayedOffers.map((offer, index) => (
                    <div key={offer._id} className="shop-grid-item">
                      <RewardCard
                        offer={offer}
                        index={index}
                        userCredits={credits}
                        avgSurveyCredits={avgSurveyCredits}
                        goal={goal}
                        settingGoal={settingGoal}
                        onRedeem={handleSelectOffer}
                        onViewStore={(businessId) =>
                          navigate(`/shop/merchant/${businessId}`)
                        }
                      />
                    </div>
                  ))}
                </div>
              )}

              <div className="mt-8 flex justify-center">
                <Link
                  to={shopLink}
                  onClick={() => trackAction("shop")}
                  className="home-pill home-pill-sm home-pill-navy"
                >
                  See all rewards
                </Link>
              </div>
            </section>
            {firstSurvey ? <GoalProfileNote user={user} /> : null}
          </div>
        </div>
      </div>

      {selectedOffer && (
        <VoucherRedeemModal
          offer={selectedOffer}
          receivedVia="survey_complete"
          userCredits={credits}
          goal={goal}
          slotOpen={slotOpen}
          slotAt={slotAt}
          nextDiscountPercent={nextDiscountPercent}
          showGoalActions={Boolean(user)}
          onGoalSet={handleGoalSetFromDialog}
          onClose={() => setSelectedOffer(null)}
          onRedeemed={handleRedeemed}
          onSuccess={() => setSelectedOffer(null)}
        />
      )}
    </div>
  );
}
