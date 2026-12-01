/** Number Break Down: one whole number per row, optional sum that must equal X. */

export function breakdownRows(question) {
  return (question?.rows || []).map((row) => String(row).trim()).filter(Boolean);
}

export function breakdownTarget(question) {
  const target = Number(question?.totalTarget);
  return Number.isInteger(target) && target >= 0 ? target : 100;
}

export function requireBreakdownTotal(question) {
  return question?.requireTotal !== false;
}

/** Blank stays blank. Anything else must be a whole number, 0 or greater. */
export function cellNumber(raw) {
  if (raw == null || raw === '') return null;
  if (typeof raw === 'number') {
    return Number.isInteger(raw) && raw >= 0 ? raw : NaN;
  }
  const text = String(raw).trim();
  if (!/^\d+$/.test(text)) return NaN;
  return Number(text);
}

export function readBreakdown(question, value) {
  const rows = breakdownRows(question);
  const source = value && typeof value === 'object' && !Array.isArray(value) ? value : {};
  const cells = rows.map((row) => {
    const raw = source[row];
    const blank = raw == null || raw === '';
    const num = blank ? null : cellNumber(raw);
    return { row, blank, num, invalid: !blank && !Number.isInteger(num) };
  });
  const entered = cells.filter((cell) => Number.isInteger(cell.num));
  const sum = entered.reduce((total, cell) => total + cell.num, 0);
  return {
    rows,
    cells,
    sum,
    blanks: cells.filter((cell) => cell.blank).length,
    invalid: cells.some((cell) => cell.invalid),
    enteredCount: entered.length,
  };
}

export function isBreakdownAnswered(question, value) {
  const state = readBreakdown(question, value);
  if (!state.rows.length || state.invalid || state.blanks > 0) return false;
  if (requireBreakdownTotal(question) && state.sum !== breakdownTarget(question)) return false;
  return true;
}

/** Optional and untouched is valid. A started answer has to be complete. */
export function isBreakdownValid(question, value) {
  if (question?.questionType && question.questionType !== 'number_breakdown') return true;
  const state = readBreakdown(question, value);
  const touched = state.enteredCount > 0 || state.invalid;
  if (question?.isRequired === false && !touched) return true;
  return isBreakdownAnswered(question, value);
}

export function breakdownMessage(question, value, { showShortfall = false } = {}) {
  if (question?.questionType !== 'number_breakdown') return '';
  if (!requireBreakdownTotal(question)) return '';
  const state = readBreakdown(question, value);
  if (state.invalid || !state.rows.length) return '';
  const target = breakdownTarget(question);
  if (state.sum > target && state.enteredCount > 0) {
    return `Total is more than ${target}.`;
  }
  const short = state.enteredCount === 0
    ? showShortfall && question.isRequired !== false
    : state.sum < target && (showShortfall || state.blanks === 0);
  if (short) return `Total does not add to ${target}.`;
  return '';
}

/** Row to hang the fill-zero prompt under. Null when the prompt should stay hidden. */
export function breakdownPromptRow(question, value, latestRow) {
  if (!requireBreakdownTotal(question)) return null;
  const state = readBreakdown(question, value);
  if (state.invalid || state.blanks === 0 || state.enteredCount === 0) return null;
  if (state.sum !== breakdownTarget(question)) return null;
  if (latestRow && state.rows.includes(latestRow)) return latestRow;
  const entered = state.cells.filter((cell) => Number.isInteger(cell.num));
  return entered.length ? entered[entered.length - 1].row : null;
}

export function storedBreakdownAnswer(question, value) {
  const state = readBreakdown(question, value);
  const stored = {};
  state.cells.forEach((cell) => {
    if (Number.isInteger(cell.num)) stored[cell.row] = cell.num;
  });
  return stored;
}

export function applyBreakdownAnswers(questions, responses) {
  if (!responses || typeof responses !== 'object' || Array.isArray(responses)) return responses;
  const next = { ...responses };
  (questions || []).forEach((question) => {
    if (question?.questionType !== 'number_breakdown') return;
    if (!Object.prototype.hasOwnProperty.call(next, question.questionText)) return;
    next[question.questionText] = storedBreakdownAnswer(question, next[question.questionText]);
  });
  return next;
}
