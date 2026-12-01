import { variableChipLabel, variableToken } from '../../utils/surveyVariables';

const TOKEN_RE = /\{\{v:([A-Za-z0-9_]+)\}\}/g;

export function chipsToTokens(html) {
  return String(html || '').replace(
    /<span\b[^>]*\bdata-var="([A-Za-z0-9_]+)"[^>]*>[\s\S]*?<\/span>/gi,
    (_, id) => variableToken(id),
  );
}

export function htmlToPlain(html) {
  const host = document.createElement('div');
  host.innerHTML = chipsToTokens(html);
  return host.textContent || '';
}

function escapeHtml(value) {
  return String(value || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

export function tokensToChips(html, variables, questions) {
  return String(html || '').replace(TOKEN_RE, (_, id) => chipHtml(id, variables, questions));
}

export function plainToChips(text, variables, questions) {
  return tokensToChips(escapeHtml(text), variables, questions);
}

function chipHtml(id, variables, questions) {
  const label = escapeHtml(variableChipLabel(
    (variables || []).find((variable) => variable?.id === id),
    questions,
  ));
  return `<span data-var="${id}" contenteditable="false" title="Edit variable" style="display:inline-block;margin:0 1px;padding:0 6px;border-radius:6px;background:#ecfdf5;color:#166534;font-weight:600;cursor:pointer;">${label}</span>`;
}

export function paintTokens(el, variables, questions) {
  if (!el) return;
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  const nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);
  nodes.forEach((node) => {
    const text = node.nodeValue || '';
    if (!text.includes('{{v:')) return;
    const fragment = document.createDocumentFragment();
    const re = new RegExp(TOKEN_RE.source, 'g');
    let last = 0;
    let match = re.exec(text);
    while (match) {
      if (match.index > last) fragment.appendChild(document.createTextNode(text.slice(last, match.index)));
      const chip = document.createElement('span');
      chip.setAttribute('data-var', match[1]);
      chip.setAttribute('contenteditable', 'false');
      chip.setAttribute('style', 'display:inline-block;margin:0 1px;padding:0 6px;border-radius:6px;background:#ecfdf5;color:#166534;font-weight:600;cursor:pointer;');
      chip.setAttribute('title', 'Edit variable');
      chip.textContent = variableChipLabel(
        (variables || []).find((variable) => variable?.id === match[1]),
        questions,
      );
      fragment.appendChild(chip);
      last = match.index + match[0].length;
      match = re.exec(text);
    }
    if (last < text.length) fragment.appendChild(document.createTextNode(text.slice(last)));
    node.parentNode.replaceChild(fragment, node);
  });
}

export function placeCaretAfter(el, id) {
  const chip = el.querySelector(`[data-var="${CSS.escape(id)}"]`);
  if (!chip) return;
  const range = document.createRange();
  range.setStartAfter(chip);
  range.collapse(true);
  const selection = window.getSelection();
  if (!selection) return;
  selection.removeAllRanges();
  selection.addRange(range);
}

export function refreshChipLabels(el, variables, questions) {
  if (!el) return;
  el.querySelectorAll('[data-var]').forEach((chip) => {
    const id = chip.getAttribute('data-var');
    chip.textContent = variableChipLabel(
      (variables || []).find((variable) => variable?.id === id),
      questions,
    );
  });
}
