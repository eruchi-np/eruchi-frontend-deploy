import { EMPTY_QUESTION } from './sepSurveyDefaults.js';
import { ensureQuestionOptions } from './optionHelpers.js';
import { withStableQuestionIds } from '../../../utils/surveyVariables';

/** datetime-local value in the viewer's local time. */
export const toDateTimeLocal = (value) => {
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  const pad = (part) => String(part).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
};

export const mapLoadedQuestions = (questions) =>
  withStableQuestionIds(questions?.length
    ? questions.map((q) => ensureQuestionOptions({
      ...q,
      options: Array.isArray(q.options) ? q.options : [],
      rows: Array.isArray(q.rows) ? q.rows : [],
      variables: Array.isArray(q.variables) ? q.variables : [],
      requireTotal: q.questionType === 'number_breakdown' ? q.requireTotal !== false : true,
      totalTarget: Number.isInteger(Number(q.totalTarget)) && Number(q.totalTarget) >= 0
        ? Number(q.totalTarget)
        : 100,
      metricTag: q.metricTag === 'cep' || q.metricTag === 'nps' ? q.metricTag : 'none',
      randomizeOptions: Boolean(q.randomizeOptions),
      show_if: q.show_if || null,
      end_after_if: q.end_after_if || null,
      options_from: q.options_from || null,
    }))
    : [{ ...EMPTY_QUESTION }]);

/** Map a saved/admin survey document into create/edit form state. */
export const surveyToFormData = (survey) => {
  const startDate = survey.startDate ? new Date(survey.startDate) : new Date();
  const endDate = survey.endDate ? new Date(survey.endDate) : null;
  const availableDays = endDate
    ? Math.max(1, Math.round((endDate - startDate) / (1000 * 60 * 60 * 24)))
    : 7;

  return {
    title: survey.title || '',
    hiddenName: survey.hiddenName || '',
    description: survey.description || '',
    status: survey.status || 'published',
    credits: survey.credits ?? 50,
    goldReward: Number.isFinite(Number(survey.goldReward)) ? Number(survey.goldReward) : 0,
    kind: survey.kind === 'daily'
      ? 'daily'
      : survey.kind === 'merchant_feedback'
        ? 'merchant_feedback'
        : 'normal',
    isPoll: Boolean(survey.isPoll),
    merchantBusinessId: survey.merchantBusiness
      ? String(survey.merchantBusiness._id || survey.merchantBusiness)
      : '',
    publishedAt: toDateTimeLocal(startDate) || toDateTimeLocal(new Date()),
    extraPublishedAts: [],
    availableDays,
    estimatedMinutes: survey.estimatedMinutes ?? '',
    visibility: survey.visibility || 'public',
    validityDays: survey.validityDays ?? 7,
    targetMode: survey.targetMode === 'filters' ? 'filters' : 'clusters',
    targetFilters: survey.targetFilters && typeof survey.targetFilters === 'object'
      ? { ...survey.targetFilters }
      : {},
    alsoPublishToOthers: Boolean(survey.alsoPublishToOthers),
    clusterSendAt: toDateTimeLocal(survey.clusterSendAt) || toDateTimeLocal(new Date()),
    clusterIds: Array.isArray(survey.clusterIds)
      ? survey.clusterIds.map((id) => String(id?._id || id))
      : [],
    draftCategoryId: survey.draftCategory
      ? String(survey.draftCategory._id || survey.draftCategory)
      : '',
    utmSource: survey.utmSource || '',
    utmMedium: survey.utmMedium || '',
    utmCampaign: survey.utmCampaign || '',
    utmContent: survey.utmContent || '',
    utmTerm: survey.utmTerm || '',
    questions: mapLoadedQuestions(survey.questions),
  };
};
