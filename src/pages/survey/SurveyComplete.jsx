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
import {
  BONUS_CELL,
  BONUS_COPY,
  BONUS_H2,
  BONUS_LABEL,
  BONUS_ROW,
  BONUS_VALUE,
  CATALOG,
  DOT,
  DOTS,
  FIRST_H2,
  HEAD,
  HEADING,
  HEAD_COPY,
  HERO_FIRST,
  HERO_FIRST_COPY,
  HERO_FIRST_H1,
  HERO_FIRST_P,
  HERO_STD,
  HERO_STD_COPY,
  HERO_STD_H1,
  HERO_STD_MAIN,
  HERO_STD_P,
  HERO_STD_TOP,
  PILL_GHOST_SM,
  PILL_NAVY_SM,
  REC_COPY,
  REC_GRID,
  STATUS,
  STATUS_H3,
  STATUS_P,
  TITLE_ROW,
} from "./surveyComplete/completeStyles.js";
import { HOME_PAGE, HOME_STAGE, HOME_PIN, HOME_HERO, HOME_SKY, HOME_MOTION, HOME_SHEET } from "../../components/homepage/homeShellStyles";

function ShopDots() {
  return (
    <span className={DOTS} aria-hidden="true">
      {Array.from({ length: 16 }, (_, i) => (
        <i key={i} className={DOT} style={{ "--i": i }} />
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

  // The hero sky is taller for the first survey. Values come from the old
  // `.survey-complete-page .home-hero-pin` rules.
  const heroPin = firstSurvey
    ? "![--home-sheet-peek:min(34vh,300px)] max-[1024px]:![--home-sheet-peek:calc(30vh_+_env(safe-area-inset-bottom,_0px)_+_56px)]"
    : "![--home-sheet-peek:min(30vh,260px)] max-[1024px]:![--home-sheet-peek:calc(18vh_+_env(safe-area-inset-bottom,_0px)_+_56px)]";
  const heroSection = firstSurvey
    ? "max-[1024px]:!justify-center max-[1024px]:!pb-[12px] max-[1024px]:!pt-[calc(72px+env(safe-area-inset-top,0px))]"
    : "max-[1024px]:!justify-start max-[1024px]:!pt-[calc(72px+env(safe-area-inset-top,0px))]";

  return (
    <div className={`${HOME_PAGE} min-h-screen`}>
      <div className={HOME_STAGE}>
        <div className={`${HOME_PIN} ${heroPin}`}>
          <section
            className={`${HOME_HERO} ${heroSection}`}
            style={{ "--sky": `url(${skyBg})` }}
          >
            <div className={HOME_SKY} aria-hidden="true" />
            <div className={`${HOME_MOTION} w-full max-w-[1180px]`}>
              {firstSurvey ? (
                <div className={HERO_FIRST}>
                  <CreditArc amount={earned} variant="earned" size="hero" />
                  <div className={HERO_FIRST_COPY}>
                    <h1 className={HERO_FIRST_H1}>
                      <span className="block overflow-hidden">
                        <span className="block">
                          {profileFirst
                            ? `Profile done, ${firstName}.`
                            : `That's your first, ${firstName}.`}
                        </span>
                      </span>
                    </h1>
                    <p className={HERO_FIRST_P}>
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
                <div className={HERO_STD}>
                  <div className={HERO_STD_MAIN}>
                    <div className={HERO_STD_TOP}>
                      <CreditArc amount={earned} variant="earned" size="standard" />
                      <div className={HERO_STD_COPY}>
                        <h1 className={HERO_STD_H1}>
                          <span className="block overflow-hidden">
                            <span className="block">Survey complete</span>
                          </span>
                        </h1>
                        <p className={HERO_STD_P}>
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

        <div className={`${HOME_SHEET} !px-0 !py-[8px]`}>
          <div className={CATALOG}>
            {firstSurvey ? (
              <section className="mb-8">
                <h2 className={BONUS_H2}>Streak bonuses</h2>
                <p className={BONUS_COPY}>
                  {profileFirst
                    ? "Your streak can start today. Take a survey from Available Surveys to begin."
                    : "Your first bonus comes on day 7, then on day 15 and day 30."}
                </p>
                <div className={BONUS_ROW}>
                  <div className={BONUS_CELL}><i className={BONUS_LABEL}>Day 7</i><b className={BONUS_VALUE}>+35</b><span className={BONUS_LABEL}>Ruchi Credits</span></div>
                  <div className={BONUS_CELL}><i className={BONUS_LABEL}>Day 15</i><b className={BONUS_VALUE}>+50</b><span className={BONUS_LABEL}>Ruchi Credits</span></div>
                  <div className={BONUS_CELL}><i className={BONUS_LABEL}>Day 30</i><b className={BONUS_VALUE}>+110</b><span className={BONUS_LABEL}>Ruchi Credits</span></div>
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
              <section className={`mb-12 ${FIRST_H2}`} aria-labelledby="nx-h">
                <div className={HEAD}>
                  <div>
                    <div className={TITLE_ROW}>
                      <ShopDots />
                      <h2 id="nx-h" className={HEADING}>Up next</h2>
                    </div>
                    <p className={HEAD_COPY}>
                      Each survey brings your next reward closer.
                    </p>
                  </div>
                </div>
                <div className="flex flex-col gap-[4px]">
                  <SurveyRow
                    survey={nextSurvey}
                    onView={openNextSurvey}
                    actionLabel="Next survey"
                  />
                </div>
              </section>
            ) : null}

            {surveysDone ? (
              <section className={`mb-16 ${FIRST_H2}`} aria-labelledby="ad-h">
                <div className={HEAD}>
                  <div>
                    <div className={TITLE_ROW}>
                      <ShopDots />
                      <h2 id="ad-h" className={HEADING}>You completed all your surveys!</h2>
                    </div>
                    <SurveysEmptyReminder copyClassName={`${HEAD_COPY} !max-w-none`} />
                    <p className={`${HEAD_COPY} !max-w-none`}>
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

            <section className={`mb-[36px] pb-[8px] ${FIRST_H2}`} aria-labelledby="rw-h">
              <div className={TITLE_ROW}>
                <ShopDots />
                <h2 id="rw-h" className={HEADING}>
                  {almostThere
                    ? "You’re close to your first reward!"
                    : "Rewards you can claim now"}
                </h2>
              </div>
              <p className={REC_COPY}>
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
                <div className={REC_GRID} aria-busy="true">
                  {[0, 1, 2, 3].map((n) => (
                    <div
                      key={n}
                      className="min-h-[316px] min-w-0 rounded-[28px] bg-[#eceff2]"
                    />
                  ))}
                </div>
              ) : fetchError ? (
                <div className={STATUS}>
                  <h3 className={STATUS_H3}>We couldn’t load rewards right now</h3>
                  <p className={STATUS_P}>
                    Your {earned} Ruchi Credits are safe. Try again, or browse
                    them in the shop.
                  </p>
                  <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
                    <Link
                      to={shopLink}
                      className={PILL_NAVY_SM}
                      onClick={() => trackAction("shop")}
                    >
                      See all rewards
                    </Link>
                    <button
                      type="button"
                      className={PILL_GHOST_SM}
                      onClick={retry}
                    >
                      Try again
                    </button>
                  </div>
                </div>
              ) : displayedOffers.length === 0 ? (
                <div className={STATUS}>
                  <h3 className={STATUS_H3}>No offers right now</h3>
                  <p className={STATUS_P}>New partner rewards will show up here as they go live.</p>
                  <Link
                    to={shopLink}
                    className={PILL_NAVY_SM}
                    onClick={() => trackAction("shop")}
                  >
                    See all rewards
                  </Link>
                </div>
              ) : (
                <div className={REC_GRID}>
                  {displayedOffers.map((offer, index) => (
                    <div key={offer._id} className="min-w-0">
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
                  className={PILL_NAVY_SM}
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
