import { optionLabel } from './surveyLogic.js';

/** Legacy label match for surveys that never set the Exclusive toggle. */
export function isNoneExclusiveOption(label) {
  const s = String(label || '')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ');
  if (!s) return false;
  if (
    s === 'none'
    || s === 'n/a'
    || s === 'na'
    || s === 'nothing'
    || s === 'not applicable'
    || s === 'none of the above'
    || s === 'none of these'
    || s === 'none of the below'
    || s === 'none of the options'
  ) {
    return true;
  }
  return /^none of\b/.test(s);
}

/** True when the option is marked Exclusive, or matches a legacy "none" label. */
export function isExclusiveOption(option) {
  if (option && typeof option === 'object' && !Array.isArray(option) && option.exclusive === true) {
    return true;
  }
  return isNoneExclusiveOption(optionLabel(option));
}

export function labelIsExclusive(label, options) {
  const text = String(label || '').trim();
  if (!text) return false;
  const match = (options || []).find((opt) => optionLabel(opt) === text);
  if (match) return isExclusiveOption(match);
  return isNoneExclusiveOption(text);
}

/** Exclusive + any other pick (or two exclusives) is invalid. */
export function hasExclusiveConflict(selectedLabels, options) {
  const labels = (selectedLabels || []).map((item) => String(item)).filter(Boolean);
  if (labels.length <= 1) return false;
  const exclusiveCount = labels.filter((label) => labelIsExclusive(label, options)).length;
  return exclusiveCount > 0 && (exclusiveCount < labels.length || exclusiveCount > 1);
}

export const EXCLUSIVE_CONFLICT_MESSAGE =
  'You cannot select both of these options. Please unselect one of your options to continue.';
