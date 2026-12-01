/**
 * Dynamic survey text. Tokens stay in the saved question and option text.
 * Respondents see a filled-in value. Answers stay keyed by the original text.
 */

import { normalizeOptions, optionLabel, questionId } from './surveyLogic.js';

export const PROFILE_FIELDS = [
  { field: 'firstName', label: 'First name', mayBeMissing: false },
  { field: 'lastName', label: 'Last name', mayBeMissing: false },
  { field: 'age', label: 'Age', mayBeMissing: true },
  { field: 'dateOfBirth', label: 'Date of birth', mayBeMissing: true },
  { field: 'municipality', label: 'Municipality', mayBeMissing: true },
  { field: 'ward', label: 'Ward', mayBeMissing: true },
  { field: 'gender', label: 'Gender', mayBeMissing: true },
];

export const ANSWER_SOURCE_TYPES = ['text_short', 'single_checkbox', 'multiple_checkbox'];
export const FALLBACK_MAX = 200;

const PROFILE_BY_FIELD = new Map(PROFILE_FIELDS.map((field) => [field.field, field]));
const TOKEN_RE = /\{\{v:([A-Za-z0-9_]+)\}\}/g;
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const NEPAL_TIME_ZONE = 'Asia/Kathmandu';

const nepalDateFormatter = new Intl.DateTimeFormat('en-US', {
  timeZone: NEPAL_TIME_ZONE,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

function nepalCalendarDate(date) {
  const parts = nepalDateFormatter.formatToParts(date);
  const get = (type) => Number(parts.find((part) => part.type === type).value);
  return { year: get('year'), month: get('month'), day: get('day') };
}

function randomHex(bytes) {
  const list = new Uint8Array(bytes);
  if (globalThis.crypto?.getRandomValues) {
    globalThis.crypto.getRandomValues(list);
  } else {
    for (let i = 0; i < list.length; i += 1) list[i] = Math.floor(Math.random() * 256);
  }
  return Array.from(list, (value) => value.toString(16).padStart(2, '0')).join('');
}

export function newQuestionId() {
  return randomHex(12);
}

export function newVariableId() {
  return `v_${randomHex(6)}`;
}

export function variableToken(id) {
  return `{{v:${id}}}`;
}

export function collectTokenIds(text) {
  const ids = [];
  const re = new RegExp(TOKEN_RE.source, 'g');
  let match = re.exec(String(text ?? ''));
  while (match) {
    ids.push(match[1]);
    match = re.exec(String(text ?? ''));
  }
  return ids;
}

function locateQuestion(questions, id) {
  const want = String(id || '');
  if (!want) return null;
  const list = Array.isArray(questions) ? questions : [];
  for (let index = 0; index < list.length; index += 1) {
    const question = list[index];
    if (
      questionId(question, index) === want
      || String(question?._id || '') === want
      || String(question?.id || '') === want
    ) {
      return { question, index };
    }
  }
  return null;
}

export function questionMayBeHidden(questions, index) {
  const list = Array.isArray(questions) ? questions : [];
  const source = list[index];
  if (!source || index < 0) return false;
  if (
    index > 0
    && source.show_if
    && Array.isArray(source.show_if.conditions)
    && source.show_if.conditions.length
  ) {
    return true;
  }
  if (source.options_from?.question) return true;
  for (let i = 0; i < index; i += 1) {
    const rule = list[i]?.end_after_if;
    if (rule && Array.isArray(rule.conditions) && rule.conditions.length) return true;
  }
  return false;
}

export function profileFieldMayBeMissing(field) {
  return PROFILE_BY_FIELD.get(field)?.mayBeMissing === true;
}

function shortLabel(text, max = 28) {
  const value = String(text || '').replace(/<[^>]*>/g, '').trim();
  if (value.length <= max) return value;
  return `${value.slice(0, max - 1)}…`;
}

export function variableChipLabel(variable, questions) {
  if (!variable) return 'Variable';
  if (variable.source === 'profile') {
    return PROFILE_BY_FIELD.get(variable.field)?.label || 'Profile';
  }
  const located = locateQuestion(questions, variable.question);
  const name = located ? `Q${located.index + 1}` : 'Question';
  if (variable.option && located) {
    const option = normalizeOptions(located.question.options || []).find((item) => item.id === variable.option);
    const optionName = shortLabel(option?.label || 'Option', 22);
    return `${name}: ${optionName}`;
  }
  return `${name} answer`;
}

export function variableStandIn(text, variables, questions) {
  const byId = new Map((variables || []).map((variable) => [variable?.id, variable]));
  return String(text ?? '').replace(TOKEN_RE, (_, id) => {
    const variable = byId.get(id);
    return variable ? variableChipLabel(variable, questions) : '';
  });
}

export function variableTextLength(text) {
  const raw = String(text ?? '');
  const tokens = collectTokenIds(raw).length;
  const words = raw.replace(TOKEN_RE, '');
  const plain = words.replace(/<[^>]*>/g, '').replace(/\u00a0/g, ' ').trim();
  return plain.length + tokens;
}

export function variablePreviewText(text, variables, questions) {
  const byId = new Map((variables || []).map((variable) => [variable?.id, variable]));
  return String(text ?? '').replace(TOKEN_RE, (_, id) => {
    const variable = byId.get(id);
    return variable ? `{${variableChipLabel(variable, questions)}}` : '';
  });
}

function normalizeOne(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const id = String(raw.id || '').trim();
  if (!/^[A-Za-z0-9_]+$/.test(id)) return null;
  const source = raw.source === 'answer' ? 'answer' : (raw.source === 'profile' ? 'profile' : '');
  if (!source) return null;
  const fallback = String(raw.fallback ?? '').trim();
  return {
    id,
    source,
    field: source === 'profile' ? String(raw.field || '').trim() : '',
    question: source === 'answer' ? String(raw.question || '').trim() : '',
    option: source === 'answer' ? String(raw.option || '').trim() : '',
    fallback,
  };
}

export function questionTexts(question) {
  const texts = [question?.questionText];
  (question?.options || []).forEach((option) => texts.push(optionLabel(option)));
  (question?.rows || []).forEach((row) => texts.push(String(row ?? '')));
  return texts;
}

export function normalizeStoredVariables(question) {
  const used = new Set(questionTexts(question).flatMap((text) => collectTokenIds(text)));
  const byId = new Map();
  (question?.variables || []).forEach((raw) => {
    const variable = normalizeOne(raw);
    if (!variable || !used.has(variable.id) || byId.has(variable.id)) return;
    byId.set(variable.id, variable);
  });
  return [...byId.values()];
}

export function variableNotes(variable, questions) {
  const warnings = [];
  const hints = [];
  if (!variable) return { warnings, hints };
  if (variable.source === 'profile' && profileFieldMayBeMissing(variable.field)) {
    warnings.push('This can be missing on a profile. The alternative text is used then.');
  }
  if (variable.source === 'answer') {
    const located = locateQuestion(questions, variable.question);
    if (!located) {
      warnings.push('That question is no longer in the survey. The alternative text is used.');
    } else if (questionMayBeHidden(questions, located.index)) {
      warnings.push(`Q${located.index + 1} can be hidden by logic. The alternative text is used then.`);
    }
    if (variable.option) {
      const option = located
        ? normalizeOptions(located.question.options || []).find((item) => item.id === variable.option)
        : null;
      if (located && !option) {
        warnings.push('That option is no longer on the question. The alternative text is used.');
      } else {
        hints.push('If they did not select this option, the alternative text is used.');
      }
    }
  }
  return { warnings, hints };
}

export function notesForText(text, variables, questions) {
  const byId = new Map((variables || []).map((variable) => [variable?.id, variable]));
  const warnings = [];
  const hints = [];
  const seen = new Set();
  collectTokenIds(text).forEach((id) => {
    if (seen.has(id)) return;
    seen.add(id);
    const note = variableNotes(byId.get(id), questions);
    note.warnings.forEach((warning) => {
      if (!warnings.includes(warning)) warnings.push(warning);
    });
    note.hints.forEach((hint) => {
      if (!hints.includes(hint)) hints.push(hint);
    });
  });
  return { warnings, hints };
}

function variableError(variable, questions, questionIndex) {
  if (!variable.fallback) return 'Each variable needs alternative text.';
  if (variable.fallback.length > FALLBACK_MAX) {
    return `Alternative text must be ${FALLBACK_MAX} characters or less.`;
  }
  if (variable.source === 'profile') {
    if (!PROFILE_BY_FIELD.has(variable.field)) return 'Choose a profile field for each variable.';
    return '';
  }
  const located = locateQuestion(questions, variable.question);
  if (!located) return '';
  if (located.index >= questionIndex) return 'A variable can only use an earlier question.';
  if (!ANSWER_SOURCE_TYPES.includes(located.question.questionType)) {
    return 'A variable can only use a short answer, single choice, or multiple choice question.';
  }
  if (located.question.questionType === 'multiple_checkbox') {
    if (located.question.options_from?.question) {
      return 'Pick a multiple-choice question that has its own options.';
    }
    const option = normalizeOptions(located.question.options || []).find((item) => item.id === variable.option);
    if (!option) return variable.option ? '' : 'Choose an option for the multiple-choice variable.';
    return '';
  }
  return '';
}

export function validateQuestionVariables(questions) {
  const list = Array.isArray(questions) ? questions : [];
  const errors = [];
  list.forEach((question, index) => {
    const variables = normalizeStoredVariables(question);
    const byId = new Map(variables.map((variable) => [variable.id, variable]));
    const used = questionTexts(question).flatMap((text) => collectTokenIds(text));
    if (used.some((id) => !byId.has(id))) {
      errors.push(`Question ${index + 1} has a variable that is missing its details.`);
      return;
    }
    variables.forEach((variable) => {
      const message = variableError(variable, list, index);
      if (message) errors.push(`Question ${index + 1}: ${message}`);
    });
  });
  return { ok: errors.length === 0, errors };
}

export function withStableQuestionIds(questions) {
  const list = Array.isArray(questions) ? questions : [];
  const ids = list.map((question) => (
    question?._id != null && String(question._id) ? String(question._id) : newQuestionId()
  ));
  const map = new Map();
  list.forEach((question, index) => {
    map.set(questionId(question, index), ids[index]);
    map.set(`q_idx_${index}`, ids[index]);
    if (question?._id != null) map.set(String(question._id), ids[index]);
    if (question?.id != null) map.set(String(question.id), ids[index]);
  });
  return list.map((question, index) => ({
    ...question,
    _id: ids[index],
    variables: (question?.variables || []).map((variable) => {
      if (!variable || variable.source !== 'answer' || !variable.question) return variable;
      const next = map.get(String(variable.question));
      return next ? { ...variable, question: next } : variable;
    }),
  }));
}

export function completedAge(dateOfBirth, now = new Date()) {
  if (!dateOfBirth) return null;
  const bornAt = new Date(dateOfBirth);
  if (Number.isNaN(bornAt.getTime())) return null;
  const today = nepalCalendarDate(now);
  const born = nepalCalendarDate(bornAt);
  let age = today.year - born.year;
  if (today.month < born.month || (today.month === born.month && today.day < born.day)) age -= 1;
  if (age < 0 || age > 120) return null;
  return age;
}

export function formatDateOfBirth(dateOfBirth) {
  if (!dateOfBirth) return '';
  const bornAt = new Date(dateOfBirth);
  if (Number.isNaN(bornAt.getTime())) return '';
  const born = nepalCalendarDate(bornAt);
  return `${born.day} ${MONTHS[born.month - 1]} ${born.year}`;
}

export function profileValue(field, profile, now = new Date()) {
  if (!profile) return '';
  if (field === 'firstName') return String(profile.firstName || '').trim();
  if (field === 'lastName') return String(profile.lastName || '').trim();
  if (field === 'gender') return String(profile.gender || '').trim();
  if (field === 'municipality') return String(profile.address?.municipality || '').trim();
  if (field === 'ward') {
    const ward = profile.address?.wardNumber;
    if (ward == null || ward === '') return '';
    return String(ward);
  }
  if (field === 'dateOfBirth') return formatDateOfBirth(profile.dateOfBirth);
  if (field === 'age') {
    const age = completedAge(profile.dateOfBirth, now);
    return age == null ? '' : String(age);
  }
  return '';
}

function readResponse(responses, questionText) {
  if (!responses || typeof responses !== 'object') return undefined;
  if (Object.prototype.hasOwnProperty.call(responses, questionText)) return responses[questionText];
  const plain = String(questionText || '').replace(/<[^>]*>/g, '').replace(/\u00a0/g, ' ').trim();
  if (plain !== questionText && Object.prototype.hasOwnProperty.call(responses, plain)) {
    return responses[plain];
  }
  return undefined;
}

function isSourceVisible(visibleIds, located, variableQuestion) {
  if (visibleIds == null) return true;
  const set = visibleIds instanceof Set ? visibleIds : new Set(visibleIds);
  if (set.has(String(variableQuestion || ''))) return true;
  if (located && set.has(questionId(located.question, located.index))) return true;
  return false;
}

function variableMap(variables, ctx) {
  const map = new Map();
  (ctx?.questions || []).forEach((question) => {
    (question?.variables || []).forEach((variable) => {
      if (variable?.id) map.set(variable.id, variable);
    });
  });
  (variables || []).forEach((variable) => {
    if (variable?.id) map.set(variable.id, variable);
  });
  return map;
}

function lookupVariable(variable, ctx, depth) {
  if (!variable) return '';
  if (variable.source === 'profile') {
    return profileValue(variable.field, ctx?.profile, ctx?.now);
  }
  const located = locateQuestion(ctx?.questions, variable.question);
  if (!located || !isSourceVisible(ctx?.visibleIds, located, variable.question)) return '';
  const raw = readResponse(ctx?.responses, located.question.questionText);
  const type = located.question.questionType;
  if (type === 'text_short') {
    return typeof raw === 'string' ? raw.trim() : '';
  }
  if (type === 'single_checkbox') {
    if (typeof raw !== 'string' || !raw.trim()) return '';
    return resolveSurveyText(raw, located.question.variables, ctx, depth + 1);
  }
  if (type === 'multiple_checkbox') {
    const option = normalizeOptions(located.question.options || []).find((item) => item.id === variable.option);
    if (!option) return '';
    const selected = Array.isArray(raw) ? raw.map((item) => String(item)) : [];
    if (!selected.includes(option.label) && !selected.includes(option.id)) return '';
    return resolveSurveyText(option.label, located.question.variables, ctx, depth + 1);
  }
  return '';
}

function applyFallbacks(text, variables, ctx) {
  const map = variableMap(variables, ctx);
  return String(text ?? '').replace(TOKEN_RE, (match, id) => {
    const variable = map.get(id);
    return variable ? (variable.fallback || '') : match;
  });
}

export function resolveSurveyText(text, variables, ctx, depth = 0) {
  if (depth > 8) return applyFallbacks(text, variables, ctx);
  const map = variableMap(variables, ctx);
  return String(text ?? '').replace(TOKEN_RE, (match, id) => {
    const variable = map.get(id);
    if (!variable) return match;
    const value = lookupVariable(variable, ctx, depth);
    return value ? value : variable.fallback;
  });
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

export function resolveSurveyMarkup(text, variables, ctx) {
  const map = variableMap(variables, ctx);
  return String(text ?? '').replace(TOKEN_RE, (match, id) => {
    const variable = map.get(id);
    if (!variable) return match;
    const value = lookupVariable(variable, ctx, 0);
    return escapeHtml(value || variable.fallback || '');
  });
}
