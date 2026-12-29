import React, { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { sepSurveyAPI } from "../../services/api";
import { healthSessionId } from "../../utils/healthEvents";
import { useAuth } from "../../context/AuthContext";
import { resolveSurveyText } from "../../utils/surveyVariables";

function formatVotes(total) {
  return Number(total || 0).toLocaleString("en-US");
}

function PollIcon({ className = "" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M6 19v-8M12 19V5M18 19v-6" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M5 12.5l4.5 4.5L19 7.5" />
    </svg>
  );
}

/**
 * Inline SEP quick poll on /standalone-surveys.
 * One tap votes; results replace the options in place.
 * Results stay open until the user hides them; refresh/revisit starts collapsed.
 */
export default function QuickPoll({ survey, onVoted }) {
  const { user } = useAuth();
  const poll = survey?.poll || {};
  const [busy, setBusy] = useState(false);
  const [localPoll, setLocalPoll] = useState(poll);
  // Collapse only when arriving already answered (refresh / navigate back).
  const [collapsed, setCollapsed] = useState(() => Boolean(poll.answered));

  useEffect(() => {
    setLocalPoll(poll);
  }, [poll]);

  const questionText = localPoll.questionText || survey.title || "Quick poll";
  const options = localPoll.options || [];
  const showText = (text) => resolveSurveyText(text, localPoll.variables, {
    profile: user,
    questions: [],
    responses: {},
    visibleIds: new Set(),
  });
  const results = localPoll.results;
  const myAnswer = localPoll.myAnswer;
  const answered = Boolean(localPoll.answered);
  const showResults = answered && Boolean(results);

  const vote = async (label) => {
    if (busy || localPoll.answered) return;
    setBusy(true);
    try {
      const responses = { [questionText]: label };
      const sessionId = healthSessionId() || undefined;
      const res = await sepSurveyAPI.submit(
        survey._id,
        responses,
        null,
        sessionId,
        { skipErrorToast: true }
      );
      const nextPoll = res.data?.data?.poll || {
        ...localPoll,
        answered: true,
        myAnswer: label,
      };
      setLocalPoll(nextPoll);
      setCollapsed(false);
      onVoted?.(survey, res.data?.data);
    } catch (error) {
      toast.error(error.response?.data?.message || "Couldn’t record your vote.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className={`qp-root mb-[40px] max-[760px]:mb-[32px]${collapsed ? " is-collapsed" : " is-open"}`}>
      <div className={`qp-slot qp-slot-strip grid [transition:grid-template-rows_0.38s_cubic-bezier(0.22,1,0.36,1)] ${collapsed ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`} aria-hidden={!collapsed}>
        <div className={`qp-slot-inner min-h-0 overflow-hidden ${collapsed ? "visible" : "invisible [transition:visibility_0s_linear_0.38s]"}`}>
          <button
            type="button"
            className="qp-strip group m-0 flex min-h-[64px] w-full cursor-pointer items-center gap-[14px] rounded-[48px] border-0 bg-[#f5fbff] py-[10px] pl-[14px] pr-[12px] text-left text-[#0c1520] [box-shadow:inset_0_0_0_1.5px_#d7f3ff] [font:inherit] [transition:background-color_0.3s_ease] hover:bg-[#eaf8ff] focus-visible:[outline:3px_solid_#3399ff] focus-visible:[outline-offset:3px] max-[760px]:gap-[12px] max-[760px]:rounded-[40px] max-[760px]:pl-[12px] max-[760px]:pr-[10px]"
            tabIndex={collapsed ? 0 : -1}
            aria-expanded="false"
            aria-label={`Quick poll, you picked ${showText(myAnswer) || "an option"}. Show results`}
            onClick={() => setCollapsed(false)}
          >
            <span className="qp-strip-ic grid h-[40px] w-[40px] flex-none place-items-center rounded-[50%] bg-[#d7f3ff] [&_svg]:h-[18px] [&_svg]:w-[18px] [&_svg]:flex-none [&_svg]:fill-none [&_svg]:stroke-current [&_svg]:[stroke-linecap:round] [&_svg]:[stroke-linejoin:round] [&_svg]:[stroke-width:2.2]" aria-hidden="true">
              <CheckIcon />
            </span>
            <span className="qp-strip-copy flex min-w-0 flex-1 items-baseline gap-[12px] max-[760px]:flex-col-reverse max-[760px]:items-start max-[760px]:gap-[2px]">
              <span className="qp-strip-k whitespace-nowrap text-[14px] font-medium text-[#8a8f96] max-[760px]:text-[13px]">
                Quick poll
                <span className="qp-strip-hint hidden max-[760px]:inline"> · tap for results</span>
              </span>
              <span className="qp-strip-v min-w-0 overflow-hidden text-ellipsis whitespace-nowrap text-[16px] font-semibold tracking-[-0.01em]">
                You picked {showText(myAnswer) || "an option"}
              </span>
            </span>
            <span className="qp-strip-btn inline-flex h-[40px] items-center gap-[6px] whitespace-nowrap rounded-[999px] border-[1.5px] border-solid border-[#d8dde3] bg-white pl-[18px] pr-[14px] text-[14px] font-medium text-[#0c1520] [transition:background-color_0.3s_ease,color_0.3s_ease,border-color_0.3s_ease] group-hover:border-[#0c1520] group-hover:bg-[#0c1520] group-hover:text-white max-[760px]:w-[40px] max-[760px]:justify-center max-[760px]:px-0 [&_svg]:h-[16px] [&_svg]:w-[16px] [&_svg]:flex-none [&_svg]:fill-none [&_svg]:stroke-current [&_svg]:[stroke-linecap:round] [&_svg]:[stroke-linejoin:round] [&_svg]:[stroke-width:2.2]">
              <span className="qp-strip-btn-label max-[760px]:hidden">See results</span>
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M6 9l6 6 6-6" />
              </svg>
            </span>
          </button>
        </div>
      </div>

      <div className={`qp-slot qp-slot-card grid [transition:grid-template-rows_0.38s_cubic-bezier(0.22,1,0.36,1)] ${collapsed ? "grid-rows-[0fr]" : "grid-rows-[1fr]"}`} aria-hidden={collapsed}>
        <div className={`qp-slot-inner min-h-0 overflow-hidden ${collapsed ? "invisible [transition:visibility_0s_linear_0.38s]" : "visible"}`}>
          <section className="qp relative m-0 rounded-[48px] bg-[#f5fbff] p-[28px] [box-shadow:inset_0_0_0_1.5px_#d7f3ff] max-[760px]:rounded-[40px] max-[760px]:px-[16px] max-[760px]:pb-[16px] max-[760px]:pt-[20px] [&_svg]:h-[18px] [&_svg]:w-[18px] [&_svg]:flex-none [&_svg]:fill-none [&_svg]:stroke-current [&_svg]:[stroke-linecap:round] [&_svg]:[stroke-linejoin:round] [&_svg]:[stroke-width:2.2]" aria-labelledby={`qp-q-${survey._id}`}>
            <div className="qp-in grid grid-cols-[minmax(0,5fr)_minmax(0,7fr)] items-start gap-[40px] max-[760px]:block">
              <div className="qp-side">
                <div className="qp-meta flex items-center gap-[12px]">
                  <span className="qp-tag inline-flex h-[28px] items-center gap-[6px] rounded-[999px] bg-[#d7f3ff] pl-[10px] pr-[12px] text-[12px] font-bold uppercase tracking-[0.04em] text-[#0c1520] [&_svg]:h-[15px] [&_svg]:w-[15px]">
                    <PollIcon />
                    Quick poll
                  </span>
                </div>
                <h3 className="qp-q mb-0 mt-[18px] text-[clamp(22px,2.4vw,30px)] font-bold leading-[1.15] tracking-[-0.03em] text-[#0c1520] [text-wrap:balance] max-[760px]:mt-[14px] max-[760px]:text-[22px]" id={`qp-q-${survey._id}`}>
                  {showText(questionText)}
                </h3>
                {!showResults ? (
                  <p className="qp-hint mb-0 mt-[12px] max-w-[34ch] text-[15px] leading-[1.5] text-[#8a8f96] max-[760px]:hidden">Tap an answer to see what everyone else picked.</p>
                ) : (
                  <>
                    <p className="qp-hint mb-0 mt-[12px] max-w-[34ch] text-[15px] leading-[1.5] text-[#8a8f96] max-[760px]:hidden">Thanks for voting.</p>
                    <div className="qp-foot mt-[6px] flex min-h-[44px] items-center justify-between gap-[12px] text-[14px] tabular-nums text-[#8a8f96] qp-foot-side mt-[16px] justify-start gap-[20px] max-[760px]:hidden">
                      {results?.showCount ? (
                        <span>{formatVotes(results.total)} votes</span>
                      ) : (
                        <span />
                      )}
                      <button
                        type="button"
                        className="qp-hide inline-flex min-h-[44px] cursor-pointer items-center gap-[6px] border-0 bg-transparent px-[4px] text-[14px] font-semibold text-[#0c1520] underline decoration-[rgba(12,21,32,0.35)] underline-offset-[4px] [font:inherit] [font-size:14px] [font-weight:600] hover:decoration-[#0c1520] [&_svg]:h-[16px] [&_svg]:w-[16px]"
                        tabIndex={collapsed ? -1 : 0}
                        onClick={() => setCollapsed(true)}
                      >
                        Hide results
                        <svg viewBox="0 0 24 24" aria-hidden="true">
                          <path d="M6 15l6-6 6 6" />
                        </svg>
                      </button>
                    </div>
                  </>
                )}
              </div>

              {!showResults ? (
                <div className="qp-opts mt-[8px] grid gap-[10px] max-[760px]:mt-[22px]" role="group" aria-labelledby={`qp-q-${survey._id}`}>
                  {options.map((label) => (
                    <button
                      key={label}
                      type="button"
                      className="qp-opt flex min-h-[52px] w-full cursor-pointer items-center rounded-[16px] border-[1.5px] border-solid border-[#d8dde3] bg-white px-[20px] text-left text-[16px] font-medium leading-[1.3] text-[#0c1520] [font:inherit] [font-size:16px] [font-weight:500] [line-height:1.3] [transition:border-color_0.18s,background-color_0.18s,transform_0.12s] hover:enabled:border-[#3399ff] hover:enabled:bg-[#f5fbff] active:enabled:scale-[0.992] disabled:cursor-progress disabled:opacity-70 focus-visible:[outline:3px_solid_#3399ff] focus-visible:[outline-offset:2px] max-[760px]:px-[16px]"
                      disabled={busy}
                      tabIndex={collapsed ? -1 : 0}
                      onClick={() => vote(label)}
                    >
                      {showText(label)}
                    </button>
                  ))}
                  <p className="qp-hint qp-hint-mobile mb-0 mt-[12px] hidden max-w-none text-[14px] leading-[1.5] text-[#8a8f96] max-[760px]:block">
                    Tap an answer to see what everyone else picked.
                  </p>
                </div>
              ) : (
                <div className="qp-opts mt-[8px] grid gap-[10px] max-[760px]:mt-[22px]" role="list" aria-label="Poll results">
                  {(results.options || []).map((row) => {
                    const mine = row.label === myAnswer;
                    return (
                      <div
                        key={row.label}
                        className={`qp-result relative flex min-h-[52px] items-center justify-between gap-[12px] overflow-hidden rounded-[16px] px-[20px] text-[16px] font-medium leading-[1.3] text-[#0c1520] bg-white max-[760px]:px-[16px] [&_i]:absolute [&_i]:inset-y-0 [&_i]:left-0 [&_i]:w-[var(--p,0%)] [&_i]:origin-left [&_b]:relative [&_b]:font-bold [&_b]:tabular-nums [&_span]:relative [&_span]:inline-flex [&_span]:min-w-0 [&_span]:items-center [&_span]:gap-[10px]${mine ? " is-mine [box-shadow:inset_0_0_0_1.5px_#2ed6fd] [&_i]:bg-[#2ed6fd] [&_span]:font-semibold" : " [box-shadow:inset_0_0_0_1.5px_#d8dde3] [&_i]:bg-[#d7f3ff]"}`}
                        role="listitem"
                        style={{ "--p": `${row.percent || 0}%` }}
                      >
                        <i aria-hidden="true" />
                        <span>
                          {mine ? <CheckIcon /> : null}
                          {showText(row.label)}
                          {mine ? <span className="sr-only">, your pick</span> : null}
                        </span>
                        <b>{row.percent || 0}%</b>
                      </div>
                    );
                  })}
                  <div className="qp-foot mt-[6px] flex min-h-[44px] items-center justify-between gap-[12px] text-[14px] tabular-nums text-[#8a8f96] qp-foot-mobile hidden max-[760px]:flex">
                    {results?.showCount ? (
                      <span>{formatVotes(results.total)} votes</span>
                    ) : (
                      <span />
                    )}
                    <button
                      type="button"
                      className="qp-hide inline-flex min-h-[44px] cursor-pointer items-center gap-[6px] border-0 bg-transparent px-[4px] text-[14px] font-semibold text-[#0c1520] underline decoration-[rgba(12,21,32,0.35)] underline-offset-[4px] [font:inherit] [font-size:14px] [font-weight:600] hover:decoration-[#0c1520] [&_svg]:h-[16px] [&_svg]:w-[16px]"
                      tabIndex={collapsed ? -1 : 0}
                      onClick={() => setCollapsed(true)}
                    >
                      Hide results
                      <svg viewBox="0 0 24 24" aria-hidden="true">
                        <path d="M6 15l6-6 6 6" />
                      </svg>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
