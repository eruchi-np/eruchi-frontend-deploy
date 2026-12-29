import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import {
  CONFIRM_ROOT,
  DLG_ACTIONS,
  DLG_BTN_BUSY,
  DLG_BTN_GHOST,
  DLG_BTN_PRI,
  DLG_COPY,
  DLG_SUM,
  DLG_TITLE,
  DLG_WRAP,
  SCRIM,
  SPIN,
  dlgClass,
} from "../../pages/survey/surveyTake/surveyStyles";

export default function SurveySubmitConfirm({
  open,
  submitting = false,
  answeredCount = 0,
  totalCount = 0,
  credits = 0,
  onCancel,
  onConfirm,
}) {
  const [isNarrow, setIsNarrow] = useState(false);

  useEffect(() => {
    if (!open) return undefined;
    const mq = window.matchMedia("(max-width: 640px)");
    const sync = () => setIsNarrow(mq.matches);
    sync();
    mq.addEventListener?.("change", sync);
    return () => mq.removeEventListener?.("change", sync);
  }, [open]);

  useEffect(() => {
    if (!open) return undefined;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  if (!open) return null;

  return createPortal(
    <div className={CONFIRM_ROOT}>
      <div
        className={SCRIM}
        onClick={() => !submitting && onCancel?.()}
        aria-hidden="true"
      />
      <div className={DLG_WRAP}>
        <div
          className={dlgClass(isNarrow)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="survey-submit-title"
          aria-busy={submitting || undefined}
          onClick={(event) => event.stopPropagation()}
        >
          <h2 className={DLG_TITLE} id="survey-submit-title">Are you sure you’re done?</h2>
          <p className={DLG_COPY}>
            Once you submit, you can’t go back and change your answers. Take a
            second look if you need to.
          </p>
          <div className={DLG_SUM}>
            <span>
              {answeredCount} of {totalCount} answered
            </span>
            <b className="font-bold tabular-nums">+{credits} Ruchi Credits</b>
          </div>
          <div className={DLG_ACTIONS}>
            <button
              type="button"
              className={DLG_BTN_GHOST}
              onClick={onCancel}
              disabled={submitting}
            >
              Go back
            </button>
            <button
              type="button"
              className={submitting ? DLG_BTN_BUSY : DLG_BTN_PRI}
              onClick={onConfirm}
              disabled={submitting}
            >
              {submitting ? <span className={SPIN} aria-hidden="true" /> : null}
              {submitting ? "Submitting…" : "Yes, submit"}
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
