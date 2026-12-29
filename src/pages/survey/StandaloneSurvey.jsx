import React, { useEffect, useRef } from "react";
import {
  PROFILE_REFRESH_TITLE,
} from "../../utils/profileRefreshCopy";
import SurveySubmitConfirm from "../../components/survey/SurveySubmitConfirm";
import { SurveyRichText } from "../../components/survey/SurveyTextField";
import { plainSurveyText } from "../../utils/surveyMarkup";
import skyBg from "../../assets/home/sky.jpg";
import eruchiLogo from "../../assets/eruchi-logo-horizontal.png";
import {
  BANNER,
  BANNER_ICON,
  BAND,
  BAND_IN,
  BAND_SKY,
  BAND_VEIL,
  BAR_FILL,
  BTN_ICON,
  BTN_NAVY,
  BTN_PRI,
  CHIP,
  CHIP_TERT,
  CHIPS,
  ERR,
  ERR_ICON,
  HDR,
  HDR_BTN,
  HERO,
  HERO_COPY,
  HERO_DOTS,
  HERO_H,
  HERO_TITLE,
  JUMP_NAV,
  LIKERT,
  MSTRIP,
  MSTRIP_BAR,
  MSTRIP_COUNT,
  MSTRIP_FILL,
  MSTRIP_PILL,
  MSTRIP_X,
  MSTRIP_X_ICON,
  OPTS,
  OPTS_LIKERT_MOBILE,
  Q_BODY,
  Q_HINT,
  Q_NUM,
  Q_TAG,
  Q_TITLE,
  RAIL,
  RAIL_BAR,
  RAIL_COUNT,
  RAIL_LINK,
  RAIL_NOTE,
  RAIL_TITLE,
  SF_PAGE,
  SF_PAGE_FULL,
  SHEET,
  SPIN,
  SR,
  STATUS,
  STATUS_COPY,
  STATUS_TITLE,
  SUB,
  SUB_TEXT,
  SV_WRAP,
  cbClass,
  cbIconClass,
  jumpClass,
  likertClass,
  optClass,
  questionClass,
  rbClass,
  txClass,
} from "./surveyTake/surveyStyles";
import { ArrowIcon, CheckIcon, WarnIcon } from "./surveyTake/icons";
import SliderField from "./surveyTake/SliderField";
import MatrixFlow from "./surveyTake/MatrixFlow";
import NumberBreakdown from "./surveyTake/NumberBreakdown";
import useStandaloneSurvey from "./surveyTake/useStandaloneSurvey";
import { choiceLabel } from "./surveyTake/validation";
import { breakdownMessage } from "@shared/numberBreakdown.js";
import { questionId } from "../../utils/surveyLogic";
import { resolveSurveyMarkup, resolveSurveyText } from "../../utils/surveyVariables";
import FieldReveal from "../../components/onboarding/FieldReveal";
import {
  firstSurveyEarnHeading,
  firstSurveyMinutesSubheading,
} from "../../utils/firstSurveyHeading";

export default function StandaloneSurvey({
  previewMode = false,
  previewSurvey = null,
  onExitPreview = null,
  merchantToken = null,
  testCode = null,
} = {}) {
  const {
    user,
    navigate,
    survey,
    loading,
    error,
    submitting,
    confirmOpen,
    setConfirmOpen,
    responses,
    missed,
    showBanner,
    activeIndex,
    isTestSurvey,
    participantLabel,
    setParticipantLabel,
    questions,
    visibleIdSet,
    logicEnabled,
    previewReward,
    answeredFlags,
    answeredCount,
    requiredLeft,
    optionalUnanswered,
    progressPct,
    nextUnanswered,
    handleChange,
    handleCheckbox,
    handleQuestionFocus,
    breakdownLeft,
    scrollToQuestion,
    requestSubmit,
    handleSubmit,
    exitSurvey,
  } = useStandaloneSurvey({ previewMode, previewSurvey, onExitPreview, merchantToken, testCode });
  const variableContext = {
    profile: user,
    questions: survey?.questions || questions,
    responses,
    visibleIds: visibleIdSet,
  };
  const fillText = (text, variables) => resolveSurveyText(text, variables, variableContext);
  const fillMarkup = (text, variables) => resolveSurveyMarkup(text, variables, variableContext);

  const visibleJumpIds = questions.reduce((ids, q, i) => {
    if (visibleIdSet.has(questionId(q, i))) ids.push(String(q._id || i));
    return ids;
  }, []);
  const visibleJumpKey = visibleJumpIds.join("\n");
  const surveyMark = String(survey?._id || survey?.id || "");
  const jumpSeen = useRef(null);
  const jumpSurvey = useRef(null);
  const jumpFresh =
    jumpSurvey.current !== surveyMark || jumpSeen.current === null
      ? new Set()
      : new Set(visibleJumpIds.filter((id) => !jumpSeen.current.has(id)));

  useEffect(() => {
    const ids = visibleJumpKey ? visibleJumpKey.split("\n") : [];
    if (jumpSurvey.current !== surveyMark || jumpSeen.current === null) {
      jumpSurvey.current = surveyMark;
      jumpSeen.current = new Set(ids);
      return;
    }
    const still = new Set(ids);
    for (const id of [...jumpSeen.current]) {
      if (!still.has(id)) jumpSeen.current.delete(id);
    }
    ids.forEach((id) => jumpSeen.current.add(id));
  }, [surveyMark, visibleJumpKey]);

  if (loading) {
    return (
      <div className={`${SF_PAGE} flex min-h-screen items-center justify-center`}>
        <span className={SPIN} aria-label="Loading survey" />
      </div>
    );
  }

  if (error) {
    return (
      <div className={`${SF_PAGE} min-h-screen`}>
        <div className={STATUS}>
          <h3 className={STATUS_TITLE}>{user?.profileSurveyBlocked ? PROFILE_REFRESH_TITLE : "Couldn’t load survey"}</h3>
          <p className={STATUS_COPY}>{error}</p>
          {user?.profileSurveyBlocked ? (
            <button
              type="button"
              className={`${BTN_NAVY} mt-[12px]`}
              onClick={() => navigate("/refresh-profile")}
            >
              Update profile
            </button>
          ) : (
            <button type="button" className={`${BTN_NAVY} mt-[12px]`} onClick={() => navigate(-1)}>
              Go back
            </button>
          )}
        </div>
      </div>
    );
  }

  const mins = Number(survey.estimatedMinutes);
  const minutesChip =
    Number.isFinite(mins) && mins > 0
      ? (logicEnabled ? `Up to ${mins} min` : `About ${mins} min`)
      : null;
  const visibleCount = [...visibleIdSet].length;
  const creditLabel = logicEnabled
    ? (previewMode ? previewReward : survey.credits || 0)
    : (survey.credits || 0);
  const creditChip = logicEnabled && !previewMode
    ? `Up to +${survey.credits || 0}`
    : `+${creditLabel}`;
  const testGold = Number(survey.goldReward) || 0;
  const testRewardChip = `${logicEnabled ? "Would earn up to" : "Would earn"} +${survey.credits || 0} credits${
    testGold > 0 ? ` + ${testGold} Gold` : ""
  } (not awarded)`;
  // Only a visit through a Meta direct link (/ds/:code) gets the first-survey heading.
  const showFirstSurveyHero =
    !previewMode
    && !isTestSurvey
    && survey.viaDirectLink === true
    && !user?.first_survey_completed
    && !user?.firstSurveyCompletedAt;
  const firstHeading = showFirstSurveyHero
    ? firstSurveyEarnHeading({
        goldReward: survey.goldReward,
        credits: survey.credits,
      })
    : null;
  const firstSubheading = showFirstSurveyHero
    ? firstSurveyMinutesSubheading(survey.estimatedMinutes)
    : null;
  const bannerShown = showBanner && missed.size > 0;

  return (
    <div className={SF_PAGE_FULL}>
      <div className={MSTRIP}>
        <button
          type="button"
          className={MSTRIP_X}
          aria-label={previewMode ? "Close preview" : "Exit survey"}
          onClick={exitSurvey}
        >
          <svg className={MSTRIP_X_ICON} viewBox="0 0 24 24" aria-hidden="true">
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>
        <div className={MSTRIP_COUNT}>
          {answeredCount} of {visibleCount} <span>answered</span>
        </div>
        <span className={MSTRIP_PILL}>{isTestSurvey ? "Test" : creditChip}</span>
        <div
          className={MSTRIP_BAR}
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={visibleCount}
          aria-valuenow={answeredCount}
          aria-label="Questions answered"
        >
          <i className={MSTRIP_FILL} style={{ width: `${progressPct}%` }} />
        </div>
      </div>

      {isTestSurvey ? (
        <div className="px-4 pt-3">
          <div className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-950">
            <p className="font-semibold">Test survey</p>
            <p className="mt-0.5 text-amber-900/90">
              Answers and timings are saved for review only. No credits or Ruchi Gold are awarded.
            </p>
            <label className="mt-2 block text-xs font-medium text-amber-950">
              Your name (optional)
              <input
                type="text"
                value={participantLabel}
                onChange={(e) => setParticipantLabel(e.target.value)}
                maxLength={120}
                placeholder="e.g. Shravak"
                className="mt-1 w-full rounded-lg border border-amber-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-amber-400"
              />
            </label>
          </div>
        </div>
      ) : null}

      <header className={BAND}>
        <img className={BAND_SKY} src={skyBg} alt="" />
        <div className={BAND_VEIL} />
        <div className={BAND_IN}>
          <div className={HDR}>
            <img className="block h-[34px] w-auto object-contain" src={eruchiLogo} alt="eRuchi" />
            <button
              type="button"
              className={HDR_BTN}
              onClick={exitSurvey}
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
                aria-hidden="true"
              >
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
              {previewMode ? "Back to editor" : "Exit survey"}
            </button>
          </div>
          <div className={HERO}>
            <div className={HERO_H}>
              <span className={HERO_DOTS} aria-hidden="true" />
              <h1 className={HERO_TITLE}>{firstHeading || survey.title}</h1>
            </div>
            {firstSubheading ? (
              <p className={HERO_COPY}>{firstSubheading}</p>
            ) : survey.description ? (
              <p className={HERO_COPY}>{survey.description}</p>
            ) : null}
            <div className={CHIPS}>
              {survey.isDailySprint ? (
                <span className={CHIP}>
                  Daily Sprint
                  {survey.daySlot != null ? ` · Day ${survey.daySlot}` : ""}
                </span>
              ) : null}
              {survey.kind === "daily" ? <span className={CHIP}>Daily</span> : null}
              {!showFirstSurveyHero && minutesChip ? (
                <span className={CHIP}>{minutesChip}</span>
              ) : null}
              <span className={CHIP}>
                {visibleCount} question{visibleCount === 1 ? "" : "s"}
              </span>
              {!showFirstSurveyHero ? (
                <span className={CHIP_TERT}>
                  {isTestSurvey
                    ? testRewardChip
                    : logicEnabled
                      ? `Up to +${survey.credits || 0} Ruchi Credits`
                      : `+${survey.credits || 0} Ruchi Credits on submit`}
                </span>
              ) : null}
              {previewMode ? <span className={CHIP}>Preview — nothing is saved</span> : null}
            </div>
          </div>
        </div>
      </header>

      <main className={SHEET}>
        <div className={SV_WRAP}>
          <div>
            {previewMode ? null : (
              <p className="m-0 mb-[24px] rounded-[14px] bg-[#f4f6f8] px-[14px] py-[10px] text-[14px] leading-[1.5] text-[#5b6168] min-[901px]:hidden">
                Your answers stay on this device until they’re submitted.
              </p>
            )}
            {bannerShown ? (
              <div className={BANNER} role="alert">
                <WarnIcon className={BANNER_ICON} />
                <div>
                  <b>
                    {missed.size} question{missed.size === 1 ? "" : "s"} still need
                    an answer.
                  </b>{" "}
                  <a
                    href={`#sf-q${questions.findIndex((q) => missed.has(q.questionText)) + 1}`}
                    onClick={(event) => {
                      event.preventDefault();
                      const first = questions.findIndex((q) =>
                        missed.has(q.questionText)
                      );
                      if (first >= 0) scrollToQuestion(first);
                    }}
                  >
                    Jump to the first one
                  </a>
                </div>
              </div>
            ) : null}

            {questions.map((q, i) => {
              const qId = `sf-q${i + 1}`;
              const titleId = `${qId}t`;
              const val = responses[q.questionText];
              const isBad = missed.has(q.questionText);
              const optional = q.isRequired === false;
              const isVisible = visibleIdSet.has(questionId(q, i));
              const visibleNumber = questions
                .slice(0, i + 1)
                .filter((item, idx) => visibleIdSet.has(questionId(item, idx))).length;

              return (
                <FieldReveal key={q._id || qId} open={isVisible} scroll={false}>
                <section
                  className={questionClass({
                    first: isVisible && visibleNumber === 1 && !bannerShown,
                    matrix: q.questionType === "matrix_radio",
                  })}
                  id={qId}
                  aria-labelledby={titleId}
                  onPointerDown={() =>
                    handleQuestionFocus(plainSurveyText(q.questionText), i)
                  }
                  onFocus={() =>
                    handleQuestionFocus(plainSurveyText(q.questionText), i)
                  }
                >
                  <span className={Q_NUM(isBad)} aria-hidden="true">
                    {visibleNumber}
                  </span>
                  <div>
                    <h2 className={Q_TITLE} id={titleId}>
                      <SurveyRichText text={fillMarkup(q.questionText, q.variables)} />
                      {optional ? <span className={Q_TAG}>Optional</span> : null}
                    </h2>

                    {q.questionType === "multiple_checkbox" ? (
                      <p className={Q_HINT}>
                        Choose up to {Math.max(1, Number(q.maxSelections) || 1)}
                        {Array.isArray(val) && val.length > 0 ? (
                          <>
                            {" "}
                            · <b>{val.length} selected</b>
                          </>
                        ) : null}
                      </p>
                    ) : null}

                    <div className={Q_BODY}>
                      {(q.questionType === "single_checkbox" ||
                        q.questionType === "attention_check") && (
                        <div className={OPTS(false)} role="radiogroup" aria-labelledby={titleId}>
                          {(q.options || []).map((opt, optIdx) => {
                            const label = choiceLabel(opt);
                            const on = val === label;
                            return (
                              <label key={opt?.id || `${label}-${optIdx}`} className={optClass(on)}>
                                <input
                                  className={SR}
                                  type="radio"
                                  name={qId}
                                  checked={on}
                                  onChange={() => handleChange(q.questionText, label)}
                                />
                                <span className={rbClass(on)} />
                                <span>{fillText(label, q.variables)}</span>
                              </label>
                            );
                          })}
                        </div>
                      )}

                      {q.questionType === "likert" && (
                        <>
                          <div
                            className={LIKERT}
                            role="radiogroup"
                            aria-labelledby={titleId}
                            style={{
                              gridTemplateColumns: `repeat(${Math.max(
                                (q.options || []).length,
                                1
                              )}, minmax(0, 1fr))`,
                            }}
                          >
                            {(q.options || []).map((opt, optionIndex) => {
                              const stored = String(optionIndex + 1);
                              const on = val === stored;
                              const label = choiceLabel(opt);
                              return (
                                <label key={opt?.id || stored} className={likertClass(on)}>
                                  <input
                                    className={SR}
                                    type="radio"
                                    name={qId}
                                    checked={on}
                                    onChange={() =>
                                      handleChange(q.questionText, stored)
                                    }
                                  />
                                  <span>{fillText(label, q.variables)}</span>
                                </label>
                              );
                            })}
                          </div>
                          <div
                            className={OPTS_LIKERT_MOBILE}
                            role="radiogroup"
                            aria-labelledby={titleId}
                          >
                            {(q.options || []).map((opt, optionIndex) => {
                              const stored = String(optionIndex + 1);
                              const on = val === stored;
                              const label = choiceLabel(opt);
                              return (
                                <label
                                  key={`m-${opt?.id || stored}`}
                                  className={optClass(on)}
                                >
                                  <input
                                    className={SR}
                                    type="radio"
                                    name={`${qId}-m`}
                                    checked={on}
                                    onChange={() =>
                                      handleChange(q.questionText, stored)
                                    }
                                  />
                                  <span className={rbClass(on)} />
                                  <span>{fillText(label, q.variables)}</span>
                                </label>
                              );
                            })}
                          </div>
                        </>
                      )}

                      {q.questionType === "multiple_checkbox" && (
                        <div
                          className={OPTS((q.options || []).length > 4)}
                          role="group"
                          aria-labelledby={titleId}
                        >
                          {(q.options || []).map((opt, optIdx) => {
                            const label = choiceLabel(opt);
                            const on = Array.isArray(val) && val.includes(label);
                            return (
                              <label key={opt?.id || `${label}-${optIdx}`} className={optClass(on)}>
                                <input
                                  className={SR}
                                  type="checkbox"
                                  checked={on}
                                  onChange={(e) =>
                                    handleCheckbox(
                                      q.questionText,
                                      label,
                                      e.target.checked
                                    )
                                  }
                                />
                                <span className={cbClass(on)}>
                                  <CheckIcon className={cbIconClass(on)} />
                                </span>
                                <span>{fillText(label, q.variables)}</span>
                              </label>
                            );
                          })}
                        </div>
                      )}

                      {q.questionType === "slider" && (
                        <SliderField
                          question={q}
                          value={val}
                          labelledBy={titleId}
                          onChange={(next) => handleChange(q.questionText, next)}
                        />
                      )}

                      {q.questionType === "text_short" && (
                        <input
                          className={txClass(isBad)}
                          type="text"
                          value={val || ""}
                          onChange={(e) =>
                            handleChange(q.questionText, e.target.value)
                          }
                          placeholder="Type your answer"
                          aria-labelledby={titleId}
                        />
                      )}

                      {q.questionType === "text_long" && (
                        <textarea
                          className={txClass(isBad, { area: true })}
                          value={val || ""}
                          onChange={(e) =>
                            handleChange(q.questionText, e.target.value)
                          }
                          placeholder="Type your answer"
                          aria-labelledby={titleId}
                        />
                      )}

                      {q.questionType === "matrix_radio" && (
                        <MatrixFlow
                          rows={(q.rows || []).map((row) => ({
                            id: String(row),
                            label: fillText(String(row), q.variables),
                          }))}
                          columns={(q.options || []).map((opt) => ({
                            id: opt?.id != null ? String(opt.id) : choiceLabel(opt),
                            label: fillText(choiceLabel(opt), q.variables),
                          }))}
                          value={val || {}}
                          namePrefix={qId}
                          onChange={(next) => handleChange(q.questionText, next)}
                        />
                      )}

                      {q.questionType === "number_breakdown" && (
                        <NumberBreakdown
                          question={q}
                          value={val || {}}
                          namePrefix={qId}
                          labelFor={(row) => fillText(row, q.variables)}
                          showShortfall={isBad || breakdownLeft.has(q.questionText)}
                          onChange={(next) => handleChange(q.questionText, next)}
                        />
                      )}

                      {isBad && !breakdownMessage(q, val, { showShortfall: true }) ? (
                        <div className={ERR} role="alert">
                          <WarnIcon className={ERR_ICON} />
                          <span>Please answer this question.</span>
                        </div>
                      ) : null}
                    </div>
                  </div>
                </section>
                </FieldReveal>
              );
            })}

            <div className={SUB}>
              <p className={SUB_TEXT}>
                {requiredLeft > 0 ? (
                  <>
                    <b>
                      {requiredLeft} required question
                      {requiredLeft === 1 ? "" : "s"} left.
                    </b>
                    {optionalUnanswered ? (
                      <>
                        <br />
                        Some optional questions are still open.
                      </>
                    ) : null}
                  </>
                ) : (
                  <b>All required questions answered.</b>
                )}
              </p>
              <button
                type="button"
                className={BTN_PRI}
                onClick={requestSubmit}
                disabled={submitting}
              >
                Submit survey
                <ArrowIcon className={BTN_ICON} />
              </button>
            </div>
          </div>

          <aside className={RAIL} aria-label="Survey progress">
            <h2 className={RAIL_TITLE}>Your progress</h2>
            <div className={RAIL_COUNT}>
              <b>
                {answeredCount} of {visibleCount}
              </b>{" "}
              answered
            </div>
            <div
              className={RAIL_BAR}
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={visibleCount}
              aria-valuenow={answeredCount}
              aria-label="Questions answered"
            >
              <i className={BAR_FILL} style={{ width: `${progressPct}%` }} />
            </div>
            <nav className={JUMP_NAV} aria-label="Jump to question">
              {questions.map((q, i) => {
                if (!visibleIdSet.has(questionId(q, i))) return null;
                const visibleNumber = questions
                  .slice(0, i + 1)
                  .filter((item, idx) => visibleIdSet.has(questionId(item, idx))).length;
                const done = answeredFlags[visibleNumber - 1];
                const bad = missed.has(q.questionText);
                const cur = activeIndex === i;
                const jumpId = String(q._id || i);
                return (
                  <a
                    key={q._id || i}
                    href={`#sf-q${i + 1}`}
                    className={jumpClass({
                      done: Boolean(done),
                      cur,
                      bad,
                      fresh: jumpFresh.has(jumpId),
                    })}
                    aria-label={`Question ${visibleNumber}${done ? ", answered" : ""}${
                      q.isRequired === false ? ", optional" : ""
                    }`}
                    aria-current={cur ? "true" : undefined}
                    onClick={(event) => {
                      event.preventDefault();
                      scrollToQuestion(i);
                    }}
                  >
                    {visibleNumber}
                  </a>
                );
              })}
            </nav>
            {nextUnanswered >= 0 ? (
              <a
                className={RAIL_LINK}
                href={`#sf-q${(() => {
                  let n = 0;
                  for (let i = 0; i < questions.length; i += 1) {
                    if (!visibleIdSet.has(questionId(questions[i], i))) continue;
                    if (n === nextUnanswered) return i + 1;
                    n += 1;
                  }
                  return 1;
                })()}`}
                onClick={(event) => {
                  event.preventDefault();
                  let n = 0;
                  for (let i = 0; i < questions.length; i += 1) {
                    if (!visibleIdSet.has(questionId(questions[i], i))) continue;
                    if (n === nextUnanswered) {
                      scrollToQuestion(i);
                      return;
                    }
                    n += 1;
                  }
                }}
              >
                Jump to next unanswered
              </a>
            ) : null}
            <p className={RAIL_NOTE}>
              {previewMode
                ? "Preview mode — answers are not saved."
                : "Your answers stay on this device until they’re submitted."}
            </p>
            {previewMode && logicEnabled ? (
              <p className={RAIL_NOTE}>
                Reward if submitted now: <b>{previewReward} Ruchi Credits</b>
              </p>
            ) : null}
          </aside>
        </div>
      </main>

      <SurveySubmitConfirm
        open={confirmOpen}
        submitting={submitting}
        answeredCount={answeredCount}
        totalCount={visibleCount}
        credits={logicEnabled ? previewReward : (survey.credits || 0)}
        onCancel={() => !submitting && setConfirmOpen(false)}
        onConfirm={handleSubmit}
      />
    </div>
  );
}
