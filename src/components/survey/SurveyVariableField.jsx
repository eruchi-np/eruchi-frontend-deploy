import { useEffect, useRef, useState } from 'react';
import { Braces } from 'lucide-react';
import { plainSurveyText } from '../../utils/surveyMarkup';
import { normalizeOptions, questionId } from '../../utils/surveyLogic';
import {
  ANSWER_SOURCE_TYPES,
  FALLBACK_MAX,
  PROFILE_FIELDS,
  newVariableId,
  notesForText,
  profileFieldMayBeMissing,
  questionMayBeHidden,
  variablePreviewText,
} from '../../utils/surveyVariables';
import SurveyTextField from './SurveyTextField';

function earlierSources(questions, questionIndex) {
  return (questions || []).slice(0, questionIndex).flatMap((question, index) => {
    if (!ANSWER_SOURCE_TYPES.includes(question.questionType)) return [];
    const text = plainSurveyText(variablePreviewText(question.questionText, question.variables, questions));
    return [{
      index,
      id: questionId(question, index),
      question,
      label: `Q${index + 1}: ${text || 'Untitled'}`,
    }];
  });
}

function InsertVariableButton({
  questions,
  questionIndex,
  editing = null,
  editNonce = 0,
  onInsert,
  onUpdate,
  onClose,
}) {
  const [open, setOpen] = useState(false);
  const [source, setSource] = useState('profile');
  const [field, setField] = useState('firstName');
  const [question, setQuestion] = useState('');
  const [option, setOption] = useState('');
  const [fallback, setFallback] = useState('');
  const boxRef = useRef(null);
  const sources = earlierSources(questions, questionIndex);
  const selected = sources.find((item) => item.id === question) || null;
  const multiple = selected?.question.questionType === 'multiple_checkbox';
  const carried = Boolean(selected?.question.options_from?.question);
  const options = multiple && !carried ? normalizeOptions(selected.question.options || []) : [];
  const profile = PROFILE_FIELDS.find((item) => item.field === field);
  const hidden = selected ? questionMayBeHidden(questions, selected.index) : false;
  const fallbackReady = fallback.trim().length > 0 && fallback.trim().length <= FALLBACK_MAX;
  const sourceReady = source === 'profile'
    ? Boolean(profile)
    : Boolean(selected) && (!multiple || (!carried && option));
  const unchangedSource = Boolean(editing)
    && source === editing.source
    && (source === 'profile'
      ? field === editing.field
      : question === editing.question && option === (editing.option || ''));
  const canInsert = fallbackReady && (sourceReady || unchangedSource);

  const close = () => {
    setOpen(false);
    onClose?.();
  };

  useEffect(() => {
    if (!open) return undefined;
    const onPointer = (event) => {
      if (event.target.closest?.('[data-var]')) return;
      if (!boxRef.current?.contains(event.target)) close();
    };
    const onKey = (event) => {
      if (event.key === 'Escape') close();
    };
    document.addEventListener('mousedown', onPointer);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onPointer);
      document.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  useEffect(() => {
    if (!editing) return;
    setOpen(true);
    setSource(editing.source === 'answer' ? 'answer' : 'profile');
    setField(editing.field || 'firstName');
    setQuestion(editing.question || '');
    setOption(editing.option || '');
    setFallback(editing.fallback || '');
  }, [editing, editNonce]);

  const insert = () => {
    if (!canInsert) return;
    const variable = {
      id: editing?.id || newVariableId(),
      source,
      field: source === 'profile' ? field : '',
      question: source === 'answer' ? (selected?.id || editing?.question || '') : '',
      option: source === 'answer' && multiple
        ? option
        : (source === 'answer' && !selected ? (editing?.option || '') : ''),
      fallback: fallback.trim(),
    };
    if (editing) onUpdate?.(variable);
    else onInsert(variable);
    setFallback('');
    close();
  };

  return (
    <div className="relative" ref={boxRef}>
      <button
        type="button"
        onMouseDown={(event) => event.preventDefault()}
        onClick={() => {
          if (open) {
            close();
            return;
          }
          onClose?.();
          setSource('profile');
          setField('firstName');
          setQuestion('');
          setOption('');
          setFallback('');
          setOpen(true);
        }}
        className="inline-flex h-8 items-center gap-1 rounded-lg border border-gray-200 bg-white px-2 text-xs font-semibold text-gray-700 hover:bg-gray-50"
      >
        <Braces className="h-3.5 w-3.5" />
        Variable
      </button>
      {open ? (
        <div className="absolute left-0 top-9 z-20 w-80 rounded-xl border border-gray-200 bg-white p-3 shadow-lg">
          <p className="text-sm font-semibold text-gray-900">{editing ? 'Edit variable' : 'Insert variable'}</p>
          <label className="mt-3 block text-xs font-semibold text-gray-700">
            From
            <select
              value={source}
              onChange={(event) => setSource(event.target.value)}
              className="mt-1 w-full rounded-lg border border-gray-200 bg-white px-2 py-2 text-sm"
            >
              <option value="profile">This person’s profile</option>
              <option value="answer">An earlier answer</option>
            </select>
          </label>

          {source === 'profile' ? (
            <label className="mt-3 block text-xs font-semibold text-gray-700">
              Profile field
              <select
                value={field}
                onChange={(event) => setField(event.target.value)}
                className="mt-1 w-full rounded-lg border border-gray-200 bg-white px-2 py-2 text-sm"
              >
                {PROFILE_FIELDS.map((item) => (
                  <option key={item.field} value={item.field}>{item.label}</option>
                ))}
              </select>
            </label>
          ) : (
            <>
              <label className="mt-3 block text-xs font-semibold text-gray-700">
                Question
                <select
                  value={question}
                  onChange={(event) => {
                    setQuestion(event.target.value);
                    setOption('');
                  }}
                  className="mt-1 w-full rounded-lg border border-gray-200 bg-white px-2 py-2 text-sm"
                >
                  <option value="">Choose a question</option>
                  {sources.map((item) => (
                    <option key={item.id} value={item.id}>{item.label}</option>
                  ))}
                </select>
              </label>
              {!sources.length ? (
                <p className="mt-2 text-xs text-gray-500">
                  Add a short answer, single choice, or multiple choice question before this one.
                </p>
              ) : null}
              {multiple && carried ? (
                <p className="mt-2 text-xs text-amber-800">
                  This question’s options come from an earlier answer, so one option cannot be chosen here.
                </p>
              ) : null}
              {multiple && !carried ? (
                <label className="mt-3 block text-xs font-semibold text-gray-700">
                  Option
                  <select
                    value={option}
                    onChange={(event) => setOption(event.target.value)}
                    className="mt-1 w-full rounded-lg border border-gray-200 bg-white px-2 py-2 text-sm"
                  >
                    <option value="">Choose an option</option>
                    {options.map((item) => (
                      <option key={item.id} value={item.id}>
                        {plainSurveyText(variablePreviewText(item.label, selected.question.variables, questions)) || 'Untitled'}
                      </option>
                    ))}
                  </select>
                </label>
              ) : null}
            </>
          )}

          {source === 'profile' && profileFieldMayBeMissing(field) ? (
            <p className="mt-3 rounded-lg bg-amber-50 px-2 py-2 text-xs text-amber-800">
              This can be missing on a profile. The alternative text is used then.
            </p>
          ) : null}
          {hidden ? (
            <p className="mt-3 rounded-lg bg-amber-50 px-2 py-2 text-xs text-amber-800">
              Q{selected.index + 1} can be hidden by logic. The alternative text is used then.
            </p>
          ) : null}
          {multiple && option ? (
            <p className="mt-3 text-xs text-gray-600">
              If they did not select this option, they see the alternative text.
            </p>
          ) : null}

          <label className="mt-3 block text-xs font-semibold text-gray-700">
            Alternative text
            <input
              value={fallback}
              maxLength={FALLBACK_MAX}
              onChange={(event) => setFallback(event.target.value)}
              placeholder="Used when the value cannot be found"
              className="mt-1 w-full rounded-lg border border-gray-200 px-2 py-2 text-sm"
            />
          </label>
          <p className="mt-1 text-xs text-gray-500">{fallback.trim().length}/{FALLBACK_MAX}</p>
          <button
            type="button"
            disabled={!canInsert}
            onMouseDown={(event) => event.preventDefault()}
            onClick={insert}
            className="mt-3 w-full rounded-lg bg-green-600 px-3 py-2 text-sm font-semibold text-white hover:bg-green-700 disabled:opacity-50"
          >
            {editing ? 'Update' : 'Insert'}
          </button>
        </div>
      ) : null}
    </div>
  );
}

export default function SurveyVariableField({
  value,
  onChange,
  variables = [],
  questions = [],
  questionIndex = 0,
  rich = false,
  placeholder = '',
  ariaLabel = 'Text',
  showCount = false,
}) {
  const fieldRef = useRef(null);
  const pending = useRef(null);
  const [editingId, setEditingId] = useState(null);
  const [editNonce, setEditNonce] = useState(0);
  const editing = (variables || []).find((variable) => variable.id === editingId) || null;
  const notes = notesForText(value, variables, questions);

  const onText = (text) => {
    const nextVariables = pending.current;
    pending.current = null;
    onChange(text, nextVariables || undefined);
  };

  const onInsert = (variable) => {
    if (!fieldRef.current) return;
    const nextVariables = [...(variables || []), variable];
    pending.current = nextVariables;
    fieldRef.current.insertToken(variable.id, nextVariables);
  };

  const onUpdate = (variable) => {
    const nextVariables = (variables || []).map((item) => (item.id === variable.id ? variable : item));
    onChange(value, nextVariables);
  };

  return (
    <div className="min-w-0 flex-1">
      <SurveyTextField
        ref={fieldRef}
        value={value}
        onChange={onText}
        variables={variables}
        questions={questions}
        rich={rich}
        showCount={showCount}
        placeholder={placeholder}
        ariaLabel={ariaLabel}
        onChipClick={(id) => {
          setEditingId(id);
          setEditNonce((nonce) => nonce + 1);
        }}
        toolbarExtra={(
          <InsertVariableButton
            questions={questions}
            questionIndex={questionIndex}
            editing={editing}
            editNonce={editNonce}
            onInsert={onInsert}
            onUpdate={onUpdate}
            onClose={() => setEditingId(null)}
          />
        )}
      />
      {notes.warnings.map((warning) => (
        <p key={warning} className="mt-1.5 text-xs text-amber-800">{warning}</p>
      ))}
      {notes.hints.map((hint) => (
        <p key={hint} className="mt-1.5 text-xs text-gray-500">{hint}</p>
      ))}
    </div>
  );
}
