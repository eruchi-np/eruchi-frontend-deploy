import React, { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { Bold, Italic, Underline } from 'lucide-react';
import { plainSurveyText, sanitizeSurveyMarkup } from '../../utils/surveyMarkup';
import { variableTextLength } from '../../utils/surveyVariables';
import {
  chipsToTokens,
  htmlToPlain,
  paintTokens,
  placeCaretAfter,
  plainToChips,
  refreshChipLabels,
  tokensToChips,
} from './variableChips';

const COMMANDS = {
  b: 'bold',
  i: 'italic',
  u: 'underline',
};

function commandState() {
  try {
    return {
      bold: document.queryCommandState('bold'),
      italic: document.queryCommandState('italic'),
      underline: document.queryCommandState('underline'),
    };
  } catch {
    return { bold: false, italic: false, underline: false };
  }
}

export function SurveyRichText({ text, className }) {
  const html = sanitizeSurveyMarkup(text || '');
  if (!/<\/?(?:b|i|u)>/.test(html)) {
    return <span className={className}>{html}</span>;
  }
  return <span className={className} dangerouslySetInnerHTML={{ __html: html }} />;
}

const SurveyTextField = forwardRef(function SurveyTextField({
  value,
  onChange,
  placeholder = 'Enter question text...',
  variables = [],
  questions = [],
  rich = true,
  showCount = true,
  ariaLabel = 'Question text',
  toolbarExtra = null,
  onChipClick = null,
}, ref) {
  const editorRef = useRef(null);
  const [active, setActive] = useState({ bold: false, italic: false, underline: false });
  const count = variableTextLength(value);
  const over = rich && count > 200;
  const empty = count === 0;

  const publish = () => {
    const el = editorRef.current;
    if (!el) return;
    if (rich) {
      const clean = sanitizeSurveyMarkup(chipsToTokens(el.innerHTML));
      onChange(plainSurveyText(clean) ? clean : '');
      return;
    }
    onChange(htmlToPlain(el.innerHTML));
  };

  useImperativeHandle(ref, () => ({
    insertToken(id, nextVariables) {
      const el = editorRef.current;
      if (!el) return;
      el.focus();
      document.execCommand('insertText', false, `{{v:${id}}}`);
      paintTokens(el, nextVariables || variables, questions);
      placeCaretAfter(el, id);
      publish();
    },
  }));

  useEffect(() => {
    const el = editorRef.current;
    if (!el || document.activeElement === el) return;
    const next = rich
      ? tokensToChips(sanitizeSurveyMarkup(value || ''), variables, questions)
      : plainToChips(value || '', variables, questions);
    if (el.innerHTML !== next) el.innerHTML = next;
  }, [value, variables, questions, rich]);

  useEffect(() => {
    refreshChipLabels(editorRef.current, variables, questions);
  }, [variables, questions]);

  useEffect(() => {
    if (!rich) return undefined;
    const sync = () => {
      if (!editorRef.current || document.activeElement !== editorRef.current) {
        setActive({ bold: false, italic: false, underline: false });
        return;
      }
      setActive(commandState());
    };
    document.addEventListener('selectionchange', sync);
    return () => document.removeEventListener('selectionchange', sync);
  }, [rich]);

  const format = (command) => {
    const el = editorRef.current;
    if (!el) return;
    el.focus();
    document.execCommand(command, false, null);
    setActive(commandState());
    publish();
  };

  const onKeyDown = (event) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      return;
    }
    if (!rich || !(event.metaKey || event.ctrlKey) || event.altKey) return;
    const command = COMMANDS[event.key.toLowerCase()];
    if (!command) return;
    event.preventDefault();
    format(command);
  };

  const onPaste = (event) => {
    event.preventDefault();
    const text = (event.clipboardData?.getData('text/plain') || '').replace(/[\r\n]+/g, ' ');
    document.execCommand('insertText', false, text);
    publish();
  };

  const buttonClass = (pressed) =>
    `inline-flex h-8 w-8 items-center justify-center rounded-lg border text-sm transition-colors ${
      pressed
        ? 'border-green-400 bg-green-50 text-green-800'
        : 'border-gray-200 bg-white text-gray-700 hover:bg-gray-50'
    }`;

  return (
    <div>
      {(rich || toolbarExtra) ? (
        <div className="mb-2 flex items-center gap-1 flex-wrap">
          {rich ? (
            <>
              <button
                type="button"
                aria-label="Bold"
                aria-pressed={active.bold}
                title="Bold (Ctrl+B)"
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => format('bold')}
                className={buttonClass(active.bold)}
              >
                <Bold className="h-4 w-4" />
              </button>
              <button
                type="button"
                aria-label="Italic"
                aria-pressed={active.italic}
                title="Italic (Ctrl+I)"
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => format('italic')}
                className={buttonClass(active.italic)}
              >
                <Italic className="h-4 w-4" />
              </button>
              <button
                type="button"
                aria-label="Underline"
                aria-pressed={active.underline}
                title="Underline (Ctrl+U)"
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => format('underline')}
                className={buttonClass(active.underline)}
              >
                <Underline className="h-4 w-4" />
              </button>
            </>
          ) : null}
          {toolbarExtra}
        </div>
      ) : null}
      <div className="relative">
        {empty && (
          <span className="pointer-events-none absolute left-4 top-3 text-gray-400">{placeholder}</span>
        )}
        <div
          ref={editorRef}
          role="textbox"
          aria-multiline="false"
          aria-label={ariaLabel}
          contentEditable
          suppressContentEditableWarning
          onInput={publish}
          onBlur={publish}
          onKeyDown={onKeyDown}
          onPaste={onPaste}
          onMouseDown={(event) => {
            const chip = event.target.closest?.('[data-var]');
            if (!chip || !editorRef.current?.contains(chip)) return;
            event.preventDefault();
          }}
          onClick={(event) => {
            const chip = event.target.closest?.('[data-var]');
            if (!chip || !editorRef.current?.contains(chip)) return;
            onChipClick?.(chip.getAttribute('data-var'));
          }}
          className={`w-full px-4 border bg-white focus:outline-none focus:ring-2 focus:ring-green-500 ${
            rich ? 'rounded-xl py-3' : 'min-h-[44px] rounded-lg py-2.5'
          } ${over ? 'border-red-400' : 'border-gray-200'}`}
        />
      </div>
      {showCount ? (
        <p className={`text-xs mt-1.5 ${over ? 'text-red-600' : 'text-gray-500'}`}>
          {count}/200
          <span className="text-gray-400"> · Ctrl or Cmd + B, I, U</span>
        </p>
      ) : null}
    </div>
  );
});

export default SurveyTextField;
