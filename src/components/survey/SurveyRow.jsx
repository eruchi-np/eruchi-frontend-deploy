import React from "react";
import {
  SURVEY_ROW, SURVEY_ROW_EXPIRED, SURVEY_ROW_ICON, SURVEY_ROW_ICON_EXPIRED, SURVEY_ROW_GLYPH, SURVEY_ROW_COPY,
  SURVEY_ROW_H3, SURVEY_ROW_P, SURVEY_ROW_TAG, SURVEY_ROW_META, SURVEY_ROW_TIME, SURVEY_ROW_CREDITS,
  SURVEY_ROW_VIEW, SURVEY_ROW_VIEW_EXPIRED,
} from "../shop/shopShellStyles";
import profileNoteIcon from "../../assets/goal-icons/profile-note-person.svg";
import { useAuth } from "../../context/AuthContext";
import { listedSurveyDraftKey, loadSurveyDraft } from "../../pages/survey/surveyTake/surveyDraft";

function isSurveyOpen(survey) {
  const now = new Date();
  if (survey.isProfileSurvey) return true;
  if (survey.isMerchantFeedback) return true;
  if (survey.status !== "published") return false;
  if (survey.startDate && now < new Date(survey.startDate)) return false;
  if (survey.endDate && now > new Date(survey.endDate)) return false;
  return true;
}

function minutesLabel(survey) {
  const mins = Number(survey.estimatedMinutes);
  if (!Number.isFinite(mins) || mins <= 0) return "—";
  if (survey.hasLogic) return `Up to ${mins}Min`;
  return `${mins}Min`;
}

function creditsLabel(survey) {
  const credits = survey.credits || 0;
  if (survey.hasLogic) return `Up to ${credits} Ruchi Credits`;
  return `${credits} Ruchi Credits`;
}

export { isSurveyOpen, minutesLabel };

export default function SurveyRow({ survey, onView, actionLabel }) {
  const { user } = useAuth();
  const expired = !isSurveyOpen(survey);
  const inProgress = !expired && Boolean(loadSurveyDraft(listedSurveyDraftKey(user?.id || user?._id, survey)));
  const label = inProgress ? "Continue" : actionLabel || (expired ? "closed" : "View");

  return (
    <article
      className={expired ? SURVEY_ROW_EXPIRED : SURVEY_ROW}
      data-survey-id={survey._id}
      onClick={() => !expired && onView(survey)}
    >
      <span className={expired ? SURVEY_ROW_ICON_EXPIRED : SURVEY_ROW_ICON} aria-hidden="true">
        {survey.isProfileSurvey ? (
          <span
            className={SURVEY_ROW_GLYPH}
            style={{
              WebkitMaskImage: `url(${profileNoteIcon})`,
              maskImage: `url(${profileNoteIcon})`,
            }}
          />
        ) : null}
      </span>
      <div className={SURVEY_ROW_COPY}>
        <h3 className={SURVEY_ROW_H3}>
          {survey.title}
          {survey.isMerchantFeedback ? (
            <span className={SURVEY_ROW_TAG}>
              {survey.feedbackBusinessName
                ? `Feedback · ${survey.feedbackBusinessName}`
                : "Feedback"}
            </span>
          ) : null}
          {survey.isDailySprint ? (
            <span className={SURVEY_ROW_TAG}>
              Day {survey.daySlot}
              {survey.wave > 1 ? ` · round ${survey.wave}` : ""}
            </span>
          ) : null}
          {survey.kind === "daily" ? (
            <span className={SURVEY_ROW_TAG}>Daily</span>
          ) : null}
          {inProgress ? (
            <span className={SURVEY_ROW_TAG}>In progress</span>
          ) : null}
          {survey.isProfileSurvey ? (
            <span className={SURVEY_ROW_TAG}>
              {survey.profileState === "refresh" ? "Refresh" : "Profile"}
            </span>
          ) : null}
        </h3>
        <p className={SURVEY_ROW_P}>{survey.description}</p>
      </div>
      <div className={SURVEY_ROW_META}>
        <span className={SURVEY_ROW_CREDITS}>
          {survey.hasLogic
            ? creditsLabel(survey)
            : `+${survey.credits || 0} Ruchi Credits`}
        </span>
        <span className={SURVEY_ROW_TIME}>
          {(() => {
            const mins = Number(survey.estimatedMinutes);
            if (!Number.isFinite(mins) || mins <= 0) return "—";
            if (survey.hasLogic) return `Up to ${mins} min`;
            return `${mins} min`;
          })()}
        </span>
      </div>
      <button
        type="button"
        className={expired ? SURVEY_ROW_VIEW_EXPIRED : SURVEY_ROW_VIEW}
        disabled={expired}
        onClick={(event) => {
          event.stopPropagation();
          onView(survey);
        }}
      >
        {label}
      </button>
    </article>
  );
}
