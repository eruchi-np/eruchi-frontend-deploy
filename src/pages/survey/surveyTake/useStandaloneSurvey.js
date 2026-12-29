import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import toast from "react-hot-toast";
import { fifteenDaySurveyAPI, merchantFeedbackAPI, sepSurveyAPI } from "../../../services/api";
import useSurveyTimer from "../../../hooks/userSurveyTimer";
import { ensureVisitorId, healthSessionId, trackHealthEvent, useSurveyVisit } from "../../../utils/healthEvents";
import { useAuth } from "../../../context/AuthContext";
import {
  PROFILE_REFRESH_BLOCKED,
  PROFILE_REFRESH_BODY,
} from "../../../utils/profileRefreshCopy";
import {
  completionFromSubmitResponse,
  goToSurveyComplete,
} from "../../../utils/surveyComplete";
import { stashMerchantFeedbackClaim } from "../../../utils/merchantFeedbackClaim";
import { getPostLoginPath } from "../../../utils/auth";
import { goalFunnelPath } from "../../../utils/onboardingGate";
import { emptyMatrixValue } from "../../../components/survey/MatrixQuestion";
import { plainSurveyText } from "../../../utils/surveyMarkup";
import {
  answersByIdFromTextResponses,
  computeLogicCredits,
  countAnsweredVisible,
  evaluateSurveyLogic,
  filterResponsesToVisible,
  hasOptionsFrom,
  optionLabel,
  questionId,
  questionsWithResolvedOptions,
  surveyHasLogic,
} from "../../../utils/surveyLogic";
import {
  EXCLUSIVE_CONFLICT_MESSAGE,
  isQuestionAnswered,
  isQuestionValid,
  labelIsExclusive,
} from "./validation";
import {
  clearSurveyDraft,
  loadSurveyDraft,
  restoreSurveyResponses,
  saveSurveyDraft,
  surveyDraftKey,
} from "./surveyDraft";

const TEST_PARTICIPANT_KEY = "eruchi_test_survey_participant";

function readOrCreateTestParticipantKey() {
  try {
    const existing = localStorage.getItem(TEST_PARTICIPANT_KEY);
    if (existing && existing.length >= 8) return existing.slice(0, 80);
    const next =
      typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
        ? crypto.randomUUID()
        : `t_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
    localStorage.setItem(TEST_PARTICIPANT_KEY, next);
    return next;
  } catch {
    return `t_${Date.now()}`;
  }
}

function pruneInvalidCarryAnswers(questions, responses, answersById, visibleIds) {
  const resolved = questionsWithResolvedOptions(questions, answersById, visibleIds);
  let changed = false;
  const next = { ...responses };
  resolved.forEach((q) => {
    if (!hasOptionsFrom(q)) return;
    const key = q.questionText;
    const val = next[key];
    const allowed = new Set((q.options || []).map((opt) => optionLabel(opt)));
    if (q.questionType === "multiple_checkbox") {
      if (!Array.isArray(val)) return;
      const filtered = val.filter((item) => allowed.has(String(item)));
      if (filtered.length !== val.length) {
        next[key] = filtered;
        changed = true;
      }
      return;
    }
    if (q.questionType === "single_checkbox") {
      if (val == null || val === "") return;
      if (!allowed.has(String(val))) {
        next[key] = "";
        changed = true;
      }
    }
  });
  return changed ? next : responses;
}

export default function useStandaloneSurvey({
  previewMode = false,
  previewSurvey = null,
  onExitPreview = null,
  merchantToken = null,
  testCode = null,
} = {}) {
  const { surveyId } = useParams();
  const [searchParams] = useSearchParams();
  const isSprint = searchParams.get("sprint") === "1";
  const sprintWave = Number(searchParams.get("wave"));
  // Set only when the visit came through a Meta direct link (/ds/:code).
  const directCode = searchParams.get("l") || "";
  const isMerchantFeedback = Boolean(merchantToken);
  const isTestSurvey = Boolean(testCode);
  const navigate = useNavigate();
  const { user } = useAuth();

  const [survey, setSurvey] = useState(previewMode ? previewSurvey : null);
  const [loading, setLoading] = useState(!previewMode);
  const [submitting, setSubmitting] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [responses, setResponses] = useState({});
  const [error, setError] = useState(null);
  const [missed, setMissed] = useState(() => new Set());
  const [showBanner, setShowBanner] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [breakdownLeft, setBreakdownLeft] = useState(() => new Set());
  const [participantLabel, setParticipantLabel] = useState("");
  const participantKeyRef = useRef(isTestSurvey ? readOrCreateTestParticipantKey() : "");
  const activeIndexRef = useRef(0);
  const pendingScroll = useRef(null);

  const { startQuestion, getTimingData, snapshotTiming, restoreTiming } = useSurveyTimer();
  const userId = user?.id || user?._id || "";
  const draftOwner = isTestSurvey
    ? participantKeyRef.current
    : isMerchantFeedback
      ? "tab"
      : userId;
  const draftScope = isTestSurvey
    ? `test:${testCode}`
    : isMerchantFeedback
      ? `mf:${merchantToken}`
      : isSprint
        ? `sprint:${surveyId}:${sprintWave}`
        : `survey:${surveyId}`;
  const draftKey = previewMode ? "" : surveyDraftKey(draftOwner, draftScope);
  const draftKeyRef = useRef(draftKey);
  draftKeyRef.current = draftKey;
  const draftReadyRef = useRef(false);
  const surveyRef = useRef(null);
  surveyRef.current = survey;
  const markSurveySaved = useSurveyVisit(
    previewMode || isTestSurvey || isMerchantFeedback ? null : surveyId,
    ({ sessionId }) => {
    if (previewMode || isTestSurvey) return;
    const current = surveyRef.current;
    let last = null;
    for (const question of getTimingData().questions || []) {
      const position =
        current?.questions?.findIndex(
          (item) => plainSurveyText(item.questionText) === question.questionText
        ) ?? -1;
      if (position < 0 || !question.durationMs) continue;
      last = last == null ? position : Math.max(last, position);
      trackHealthEvent("survey_question_answered", {
        refId: surveyId,
        eventId: `q:${surveyId}:${position}:${sessionId}`,
        detail: {
          position,
          durationMs: Math.round(question.durationMs),
          sessionId,
        },
      });
    }
    trackHealthEvent("survey_abandoned", {
      refId: surveyId,
      eventId: `abandon:${surveyId}:${sessionId}`,
      detail: last == null ? { sessionId } : { sessionId, position: last },
    });
  });

  // Preview: seed answers once on mount. Updating the survey definition must not wipe answers
  // (parent formData changes would otherwise reset logic mid-test).
  useEffect(() => {
    if (!previewMode || !previewSurvey) return undefined;
    setSurvey(previewSurvey);
    const initial = {};
    (previewSurvey.questions || []).forEach((q) => {
      if (q.questionType === "multiple_checkbox") initial[q.questionText] = [];
      else if (q.questionType === "slider") initial[q.questionText] = null;
      else if (q.questionType === "matrix_radio") {
        initial[q.questionText] = emptyMatrixValue(q.rows || []);
      } else if (q.questionType === "number_breakdown") {
        initial[q.questionText] = {};
      } else initial[q.questionText] = "";
    });
    setResponses(initial);
    setLoading(false);
    return undefined;
    // eslint-disable-next-line react-hooks/exhaustive-deps -- mount-only seed for preview
  }, [previewMode]);

  useEffect(() => {
    if (!previewMode || !previewSurvey) return;
    setSurvey(previewSurvey);
  }, [previewMode, previewSurvey]);

  useEffect(() => {
    if (previewMode) return undefined;

    let cancelled = false;
    draftReadyRef.current = false;
    const fetchSurvey = async () => {
      setLoading(true);
      setError(null);
      if (!isMerchantFeedback && !isTestSurvey && user?.profileSurveyBlocked) {
        if (!cancelled) {
          setError(`${PROFILE_REFRESH_BODY} ${PROFILE_REFRESH_BLOCKED}`);
          setLoading(false);
        }
        return;
      }
      try {
        const res = isTestSurvey
          ? await sepSurveyAPI.getTestByCode(testCode, {
              skipErrorToast: true,
              params: { participantKey: participantKeyRef.current },
            })
          : isMerchantFeedback
            ? await merchantFeedbackAPI.getByToken(merchantToken, {
                skipErrorToast: true,
                params: { deviceId: ensureVisitorId() },
              })
            : isSprint
              ? await fifteenDaySurveyAPI.getToTake(surveyId, sprintWave, { skipErrorToast: true })
              : await sepSurveyAPI.getById(surveyId, {
                  skipErrorToast: true,
                  ...(directCode ? { params: { l: directCode } } : {}),
                });
        if (cancelled) return;
        setSurvey(res.data.data);

        const initial = {};
        res.data.data.questions.forEach((q) => {
          if (q.questionType === "multiple_checkbox") {
            initial[q.questionText] = [];
          } else if (q.questionType === "slider") {
            initial[q.questionText] = null;
          } else if (q.questionType === "matrix_radio") {
            initial[q.questionText] = emptyMatrixValue(q.rows || []);
          } else if (q.questionType === "number_breakdown") {
            initial[q.questionText] = {};
          } else {
            initial[q.questionText] = "";
          }
        });
        if (!cancelled) {
          const draft = loadSurveyDraft(draftKeyRef.current);
          if (draft) {
            setResponses(restoreSurveyResponses(res.data.data.questions, initial, draft.responses));
            restoreTiming(draft.timing);
            if (isTestSurvey && typeof draft.participantLabel === "string") {
              setParticipantLabel(draft.participantLabel);
            }
          } else {
            setResponses(initial);
          }
          draftReadyRef.current = true;
        }
      } catch (err) {
        if (!cancelled) {
          const code = err.response?.data?.code;
          if (
            code === "ALREADY_COMPLETED"
            || code === "TOO_SOON"
            || /already completed/i.test(err.response?.data?.message || "")
          ) {
            clearSurveyDraft(draftKeyRef.current);
          }
          if (err.response?.data?.data?.isPoll) {
            navigate("/standalone-surveys", { replace: true });
            return;
          }
          if (isMerchantFeedback && err.response?.data?.code === "TOO_SOON") {
            navigate("/mf/too-soon", {
              replace: true,
              state: { availableAt: err.response?.data?.data?.availableAt || "" },
            });
            return;
          }
          if (isMerchantFeedback && err.response?.data?.code === "ALREADY_COMPLETED") {
            navigate("/mf/too-soon", {
              replace: true,
              state: { alreadyCompleted: true },
            });
            return;
          }
          if (
            !isTestSurvey
            && (
              err.response?.data?.code === "ALREADY_COMPLETED"
              || /already completed/i.test(err.response?.data?.message || "")
            )
          ) {
            navigate(`/standalone-survey/${surveyId}/completed`, {
              replace: true,
              state: { title: err.response?.data?.data?.title || "" },
            });
            return;
          }
          setError(err.response?.data?.message || "Couldn’t load this survey.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchSurvey();
    return () => {
      cancelled = true;
    };
  }, [
    surveyId,
    isSprint,
    sprintWave,
    user?.profileSurveyBlocked,
    previewMode,
    navigate,
    isMerchantFeedback,
    merchantToken,
    isTestSurvey,
    testCode,
    directCode,
    restoreTiming,
  ]);

  useEffect(() => {
    if (!draftKey || !draftReadyRef.current || !survey || loading) return;
    const touched = (survey.questions || []).some((q) => {
      const value = responses[q.questionText];
      if (Array.isArray(value)) return value.length > 0;
      if (value && typeof value === "object") {
        return Object.values(value).some((item) => item != null && item !== "");
      }
      return value != null && value !== "";
    });
    if (!touched) {
      clearSurveyDraft(draftKey);
      return;
    }
    saveSurveyDraft(draftKey, {
      responses,
      timing: snapshotTiming(),
      ...(isTestSurvey ? { participantLabel } : {}),
    });
  }, [draftKey, survey, loading, responses, participantLabel, isTestSurvey, snapshotTiming]);

  const dropDraft = () => {
    draftReadyRef.current = false;
    clearSurveyDraft(draftKeyRef.current);
  };

  const questions = survey?.questions || [];
  const logicEnabled = Boolean(survey?.hasLogic) || surveyHasLogic(questions);

  const answersById = useMemo(
    () => answersByIdFromTextResponses(questions, responses),
    [questions, responses]
  );

  const logicState = useMemo(
    () => evaluateSurveyLogic(questions, answersById),
    [questions, answersById]
  );

  const visibleIdSet = useMemo(() => new Set(logicState.visibleIds), [logicState.visibleIds]);

  const displayQuestions = useMemo(
    () => questionsWithResolvedOptions(questions, answersById, visibleIdSet),
    [questions, answersById, visibleIdSet]
  );

  const visibleQuestions = useMemo(
    () => displayQuestions.filter((q, i) => visibleIdSet.has(questionId(q, i))),
    [displayQuestions, visibleIdSet]
  );

  useEffect(() => {
    const pruned = pruneInvalidCarryAnswers(questions, responses, answersById, visibleIdSet);
    if (pruned !== responses) setResponses(pruned);
  }, [questions, responses, answersById, visibleIdSet]);

  const answeredFlags = useMemo(
    () =>
      visibleQuestions.map((q) => isQuestionAnswered(q, responses[q.questionText])),
    [visibleQuestions, responses]
  );
  const answeredCount = answeredFlags.filter(Boolean).length;
  const requiredLeft = visibleQuestions.filter(
    (q) => q.isRequired !== false && !isQuestionAnswered(q, responses[q.questionText])
  ).length;
  const optionalUnanswered = visibleQuestions.some(
    (q) => q.isRequired === false && !isQuestionAnswered(q, responses[q.questionText])
  );
  const progressPct =
    visibleQuestions.length === 0 ? 0 : (answeredCount / visibleQuestions.length) * 100;
  const nextUnanswered = answeredFlags.findIndex((done) => !done);

  const previewReward = useMemo(() => {
    if (!logicEnabled) return survey?.credits || 0;
    const answersById = answersByIdFromTextResponses(questions, responses);
    const answered = countAnsweredVisible(questions, answersById, logicState.visibleIds);
    return computeLogicCredits(survey?.credits || 0, answered, questions.length);
  }, [logicEnabled, survey?.credits, questions, responses, logicState.visibleIds]);

  const noteBreakdownLeave = (nextIndex) => {
    const previous = activeIndexRef.current;
    if (previous === nextIndex) return;
    const prevQuestion = questions[previous];
    if (prevQuestion?.questionType !== "number_breakdown") return;
    setBreakdownLeft((prev) => {
      if (prev.has(prevQuestion.questionText)) return prev;
      const next = new Set(prev);
      next.add(prevQuestion.questionText);
      return next;
    });
  };

  const scrollToQuestion = (index) => {
    noteBreakdownLeave(index);
    const total = document.getElementById(`sf-q${index + 1}-total`);
    const el = total || document.getElementById(`sf-q${index + 1}`);
    if (el) el.scrollIntoView({ behavior: "smooth", block: total ? "center" : "start" });
    setActiveIndex(index);
    activeIndexRef.current = index;
  };

  useEffect(() => {
    if (pendingScroll.current == null) return;
    const index = pendingScroll.current;
    pendingScroll.current = null;
    scrollToQuestion(index);
  }, [missed]);

  const maybeAdvanceAfter = (qText, nextResponses) => {
    const index = questions.findIndex((item) => item.questionText === qText);
    if (index < 0) return;
    const nextAnswers = answersByIdFromTextResponses(questions, nextResponses);
    const nextLogic = evaluateSurveyLogic(questions, nextAnswers);
    const nextVisible = new Set(nextLogic.visibleIds);
    const resolved = questionsWithResolvedOptions(questions, nextAnswers, nextVisible);
    const question = resolved[index];
    const value = nextResponses[qText];
    if (!isQuestionAnswered(question, value)) return;

    const type = question.questionType;
    if (type === "text_short" || type === "text_long") return;
    if (type === "multiple_checkbox") {
      const max = Math.max(1, Number(question.maxSelections) || 1);
      const picked = Array.isArray(value) ? value.length : 0;
      if (picked < max) return;
    }

    const nextIndex = resolved.findIndex(
      (item, i) =>
        i > index
        && nextVisible.has(questionId(item, i))
        && !isQuestionAnswered(item, nextResponses[item.questionText])
    );
    if (nextIndex < 0) return;
    window.setTimeout(() => scrollToQuestion(nextIndex), 180);
  };

  const handleChange = (qText, value) => {
    setResponses((prev) => {
      const next = { ...prev, [qText]: value };
      maybeAdvanceAfter(qText, next);
      return next;
    });
    setMissed((prev) => {
      if (!prev.has(qText)) return prev;
      const next = new Set(prev);
      next.delete(qText);
      return next;
    });
  };

  const handleCheckbox = (qText, option, checked) => {
    const index = questions.findIndex((item) => item.questionText === qText);
    const question = index >= 0 ? displayQuestions[index] : null;
    const max = Math.max(1, Number(question?.maxSelections) || 1);
    const options = question?.options || [];
    const pickingExclusive = labelIsExclusive(option, options);

    setResponses((prev) => {
      const arr = Array.isArray(prev[qText]) ? prev[qText] : [];
      let nextVal = arr;

      if (!checked) {
        nextVal = arr.filter((v) => v !== option);
      } else {
        if (arr.includes(option)) return prev;
        const hasExclusive = arr.some((v) => labelIsExclusive(v, options));
        if (pickingExclusive && arr.length > 0) {
          toast.error(EXCLUSIVE_CONFLICT_MESSAGE);
          return prev;
        }
        if (!pickingExclusive && hasExclusive) {
          toast.error(EXCLUSIVE_CONFLICT_MESSAGE);
          return prev;
        }
        if (arr.length >= max) {
          toast.error(
            max === 1
              ? "You can pick one option"
              : `You can pick up to ${max} options`
          );
          return prev;
        }
        nextVal = [...arr, option];
      }

      const next = { ...prev, [qText]: nextVal };
      maybeAdvanceAfter(qText, next);
      return next;
    });
    setMissed((prev) => {
      if (!prev.has(qText)) return prev;
      const next = new Set(prev);
      next.delete(qText);
      return next;
    });
  };

  const handleQuestionFocus = (questionText, index) => {
    noteBreakdownLeave(index);
    activeIndexRef.current = index;
    startQuestion(questionText);
    setActiveIndex(index);
  };

  const requestSubmit = () => {
    if (previewMode) {
      toast.success(`Preview only — would earn ${previewReward} Ruchi Credits. Nothing was saved.`);
      return;
    }
    const nextMissed = new Set();
    visibleQuestions.forEach((q) => {
      if (!isQuestionValid(q, responses[q.questionText])) {
        nextMissed.add(q.questionText);
      }
    });
    setMissed(nextMissed);
    if (nextMissed.size > 0) {
      setShowBanner(true);
      const first = questions.findIndex((q) => nextMissed.has(q.questionText));
      if (first >= 0) pendingScroll.current = first;
      return;
    }
    setShowBanner(false);
    setConfirmOpen(true);
  };

  const handleSubmit = async () => {
    if (previewMode) return;
    setSubmitting(true);
    try {
      const timingData = getTimingData();
      const previousStreak = user?.streakCount ?? 0;
      const payload = filterResponsesToVisible(
        questions,
        responses,
        logicState.visibleIds
      );
      questions.forEach((q, i) => {
        if (!visibleIdSet.has(questionId(q, i))) return;
        if (q.questionType === "slider" && (payload[q.questionText] == null || payload[q.questionText] === "")) {
          payload[q.questionText] = "";
        }
      });
      const sessionId = healthSessionId() || undefined;

      if (isTestSurvey) {
        const res = await sepSurveyAPI.submitTestByCode(
          testCode,
          {
            responses: payload,
            timingData,
            participantKey: participantKeyRef.current,
            participantLabel: participantLabel.trim(),
          },
          { skipErrorToast: true }
        );
        dropDraft();
        setConfirmOpen(false);
        const submitData = res?.data?.data || {};
        navigate("/test-survey/thanks", {
          replace: true,
          state: {
            surveyTitle: survey?.title || "Test survey",
            wouldEarnCredits: submitData.wouldEarnCredits || 0,
            wouldEarnGold: submitData.wouldEarnGold || 0,
          },
        });
        return;
      }

      if (isMerchantFeedback) {
        const res = await merchantFeedbackAPI.submit(
          merchantToken,
          payload,
          timingData,
          sessionId,
          { skipErrorToast: true },
          ensureVisitorId()
        );
        dropDraft();
        setConfirmOpen(false);
        markSurveySaved();
        const submitData = res?.data?.data || {};
        if (submitData.loggedIn) {
          window.dispatchEvent(new Event("authChange"));
          const ready =
            user
            && !goalFunnelPath(user)
            && user.isRegistrationComplete
            && user.isProfileComplete;
          if (ready) {
            goToSurveyComplete(
              navigate,
              completionFromSubmitResponse(res, {
                creditsEarned: submitData.surveyCredits || survey.credits || 0,
                previousStreak,
                credits: submitData.credits,
                kind: "merchant_feedback",
                firstSurvey: Boolean(submitData.firstSurvey),
              })
            );
          } else {
            toast.success(res?.data?.message || "Thanks for your feedback!");
            navigate(getPostLoginPath(user), { replace: true });
          }
          return;
        }
        stashMerchantFeedbackClaim(submitData.claimToken, submitData.creditsPending);
        navigate("/mf/thanks", {
          replace: true,
          state: {
            creditsPending: submitData.creditsPending || survey.credits || 0,
            claimToken: submitData.claimToken,
            merchantName: survey.merchantName || null,
          },
        });
        return;
      }

      const res = isSprint
        ? await fifteenDaySurveyAPI.submit(
            surveyId,
            payload,
            timingData,
            survey.wave,
            sessionId
          )
        : await sepSurveyAPI.submit(surveyId, payload, timingData, sessionId, {}, directCode);
      dropDraft();
      setConfirmOpen(false);
      markSurveySaved();
      window.dispatchEvent(new Event("authChange"));
      const submitData = res?.data?.data || {};
      goToSurveyComplete(
        navigate,
        completionFromSubmitResponse(res, {
          creditsEarned: survey.credits || 0,
          previousStreak,
          credits:
            submitData.credits ??
            (Number(user?.credits) || 0) + (Number(survey.credits) || 0),
          kind: survey.kind || "normal",
          // Prefer server flag; client fallback only if the API omits it.
          firstSurvey:
            typeof submitData.firstSurvey === "boolean"
              ? submitData.firstSurvey
              : !user?.first_survey_completed,
        })
      );
    } catch (err) {
      const code = err.response?.data?.code;
      if (
        code === "ALREADY_COMPLETED"
        || code === "TOO_SOON"
        || /already completed/i.test(err.response?.data?.message || "")
      ) {
        dropDraft();
      } else if (draftKeyRef.current && draftReadyRef.current) {
        saveSurveyDraft(draftKeyRef.current, {
          responses,
          timing: snapshotTiming(),
          ...(isTestSurvey ? { participantLabel } : {}),
        });
      }
      if (isMerchantFeedback && err.response?.data?.code === "TOO_SOON") {
        navigate("/mf/too-soon", {
          replace: true,
          state: { availableAt: err.response?.data?.data?.availableAt || "" },
        });
        return;
      }
      toast.error(err.response?.data?.message || "Failed to submit");
    } finally {
      setSubmitting(false);
    }
  };

  const exitSurvey = () => {
    if (previewMode && typeof onExitPreview === "function") {
      onExitPreview();
      return;
    }
    if (isTestSurvey || isMerchantFeedback) {
      navigate("/", { replace: true });
      return;
    }
    navigate(-1);
  };

  return {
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
    breakdownLeft,
    activeIndex,
    isTestSurvey,
    participantLabel,
    setParticipantLabel,
    questions: displayQuestions,
    visibleQuestions,
    visibleIdSet,
    logicState,
    logicEnabled,
    previewMode,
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
    scrollToQuestion,
    requestSubmit,
    handleSubmit,
    exitSurvey,
  };
}
