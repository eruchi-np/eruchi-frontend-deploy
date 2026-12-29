import { hasOptionsFrom, optionLabel } from "../../../utils/surveyLogic";

const PREFIX = "eruchi_survey_draft:";
const MAX_AGE_MS = 30 * 24 * 60 * 60 * 1000;

export const surveyDraftKey = (owner, scope) => (owner && scope ? `${PREFIX}${owner}:${scope}` : "");

export const listedSurveyDraftKey = (owner, survey) => {
  if (!survey?._id || survey.isProfileSurvey || survey.isPoll) return "";
  if (survey.isDailySprint) {
    const wave = Number(survey.wave) >= 1 ? Number(survey.wave) : 1;
    return surveyDraftKey(owner, `sprint:${survey._id}:${wave}`);
  }
  return surveyDraftKey(owner, `survey:${survey._id}`);
};

const isMerchantDraft = (key) => key.slice(PREFIX.length).split(":")[1] === "mf";

// Merchant feedback is often taken on a shared device, so keep it to this tab.
const storageFor = (key) => (isMerchantDraft(key) ? sessionStorage : localStorage);

function draftKeys(storage) {
  const keys = [];
  for (let i = 0; i < storage.length; i += 1) {
    const key = storage.key(i);
    if (key?.startsWith(PREFIX)) keys.push(key);
  }
  return keys;
}

export function pruneSurveyDrafts() {
  try {
    [localStorage, sessionStorage].forEach((storage) => {
      draftKeys(storage).forEach((key) => {
        let draft = null;
        try {
          draft = JSON.parse(storage.getItem(key) || "null");
        } catch {
          draft = null;
        }
        const expired = !draft || Date.now() - Number(draft.savedAt || 0) > MAX_AGE_MS;
        if (expired || storage !== storageFor(key)) storage.removeItem(key);
      });
    });
  } catch {
    /* storage unavailable */
  }
}

export function clearOwnerSurveyDrafts(owner) {
  if (!owner) return;
  try {
    const start = `${PREFIX}${owner}:`;
    draftKeys(localStorage).forEach((key) => {
      if (key.startsWith(start)) localStorage.removeItem(key);
    });
  } catch {
    /* storage unavailable */
  }
}

export function clearSurveyDraft(key) {
  if (!key) return;
  try {
    storageFor(key).removeItem(key);
  } catch {
    /* storage unavailable */
  }
}

export function loadSurveyDraft(key) {
  if (!key) return null;
  try {
    const draft = JSON.parse(storageFor(key).getItem(key) || "null");
    if (!draft || typeof draft.responses !== "object" || !draft.responses) return null;
    if (Date.now() - Number(draft.savedAt || 0) > MAX_AGE_MS) {
      clearSurveyDraft(key);
      return null;
    }
    return draft;
  } catch {
    return null;
  }
}

export function saveSurveyDraft(key, draft) {
  if (!key) return;
  try {
    storageFor(key).setItem(key, JSON.stringify({ ...draft, savedAt: Date.now() }));
  } catch {
    /* storage unavailable */
  }
}

const isPlainObject = (value) => Boolean(value) && typeof value === "object" && !Array.isArray(value);

function restoreAnswer(q, value, fallback) {
  if (value === undefined) return fallback;
  const labels = (q.options || []).map((opt) => optionLabel(opt));
  const carry = hasOptionsFrom(q);
  const allowed = (item) => carry || labels.includes(item);

  switch (q.questionType) {
    case "multiple_checkbox":
      return Array.isArray(value) ? value.filter(allowed) : fallback;
    case "single_checkbox":
    case "attention_check":
      return typeof value === "string" && allowed(value) ? value : fallback;
    case "likert": {
      const point = Number(value);
      return Number.isInteger(point) && point >= 1 && point <= labels.length ? value : fallback;
    }
    case "slider":
      return value != null && value !== "" && Number.isFinite(Number(value)) ? value : fallback;
    case "matrix_radio": {
      if (!isPlainObject(value)) return fallback;
      const next = { ...fallback };
      Object.keys(next).forEach((row) => {
        if (value[row] != null) next[row] = value[row];
      });
      return next;
    }
    case "number_breakdown":
      return isPlainObject(value) ? value : fallback;
    default:
      return typeof value === "string" ? value : fallback;
  }
}

export function restoreSurveyResponses(questions, initial, saved) {
  const next = { ...initial };
  questions.forEach((q) => {
    next[q.questionText] = restoreAnswer(q, saved?.[q.questionText], initial[q.questionText]);
  });
  return next;
}
