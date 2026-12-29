// hooks/useSurveyTimer.js
import { useRef, useCallback } from "react";

const useSurveyTimer = () => {
  const surveyStart = useRef(Date.now());
  const questionTimers = useRef({}); // { questionText: { start, total } }
  const activeQuestion = useRef(null);

  const startQuestion = useCallback((questionText) => {
    const now = Date.now();

    // Pause previous
    if (activeQuestion.current && questionTimers.current[activeQuestion.current]) {
      const prev = questionTimers.current[activeQuestion.current];
      prev.total += now - prev.start;
      prev.start = null;
    }

    // Start / resume new
    if (!questionTimers.current[questionText]) {
      questionTimers.current[questionText] = { start: now, total: 0 };
    } else {
      questionTimers.current[questionText].start = now;
    }

    activeQuestion.current = questionText;
  }, []);

  const getTimingData = useCallback(() => {
    const now = Date.now();

    // Flush active
    if (activeQuestion.current && questionTimers.current[activeQuestion.current]?.start) {
      const cur = questionTimers.current[activeQuestion.current];
      cur.total += now - cur.start;
      cur.start = null;
    }

    const questions = Object.entries(questionTimers.current).map(
      ([questionText, { total }]) => ({ questionText, durationMs: total })
    );

    return {
      totalDurationMs: now - surveyStart.current,
      questions,
    };
  }, []);

  // Read without pausing the active question.
  const snapshotTiming = useCallback(() => {
    const now = Date.now();
    return {
      totalDurationMs: now - surveyStart.current,
      questions: Object.entries(questionTimers.current).map(([questionText, { start, total }]) => ({
        questionText,
        durationMs: total + (start ? now - start : 0),
      })),
    };
  }, []);

  const restoreTiming = useCallback((saved) => {
    if (!saved) return;
    const total = Number(saved.totalDurationMs);
    if (Number.isFinite(total) && total > 0) surveyStart.current = Date.now() - total;
    (Array.isArray(saved.questions) ? saved.questions : []).forEach((item) => {
      const duration = Number(item?.durationMs);
      if (typeof item?.questionText !== "string" || !Number.isFinite(duration) || duration <= 0) return;
      questionTimers.current[item.questionText] = { start: null, total: duration };
    });
  }, []);

  return { startQuestion, getTimingData, snapshotTiming, restoreTiming };
};

export default useSurveyTimer;