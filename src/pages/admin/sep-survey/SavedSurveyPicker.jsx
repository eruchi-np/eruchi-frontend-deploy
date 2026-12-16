import React, { useMemo, useState } from 'react';
import { Loader2, Search, Trash2 } from 'lucide-react';

const formatEdited = (value) => {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
};

export default function SavedSurveyPicker({
  drafts,
  loading,
  loadingId,
  disabled,
  selectedId,
  onSelect,
  onDelete,
}) {
  const [query, setQuery] = useState('');
  const [deletingId, setDeletingId] = useState(null);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return drafts;
    return drafts.filter((draft) => {
      const title = String(draft.title || '').toLowerCase();
      const hidden = String(draft.hiddenName || '').toLowerCase();
      const owner = String(draft.createdBy?.firstName || '').toLowerCase();
      return title.includes(needle) || hidden.includes(needle) || owner.includes(needle);
    });
  }, [drafts, query]);

  const handleDelete = async (event, draftId) => {
    event.stopPropagation();
    event.preventDefault();
    if (!onDelete || deletingId || loadingId) return;
    const draft = drafts.find((row) => String(row._id) === String(draftId));
    const label = draft?.title?.trim() || 'this saved survey';
    if (!window.confirm(`Delete "${label}"? This cannot be undone.`)) return;
    setDeletingId(draftId);
    try {
      const ok = await onDelete(draftId);
      if (ok && String(selectedId) === String(draftId) && onSelect) {
        onSelect('');
      }
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-gray-200 p-4 sm:p-5">
      <label htmlFor="saved-survey-search" className="block text-sm font-medium text-gray-900">
        Load saved survey
      </label>
      <p className="text-sm text-gray-500 mt-1">
        Pick a draft to fill this form. Create Survey publishes a new copy and uses its saved clusters and send time.
      </p>

      <div className="mt-3 relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
        <input
          id="saved-survey-search"
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          disabled={loading || disabled}
          placeholder={loading ? 'Loading saved surveys…' : 'Search by title or internal name…'}
          className="w-full rounded-xl border border-gray-300 py-2.5 pl-10 pr-3 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:bg-gray-50 disabled:text-gray-400"
        />
      </div>

      <div className="mt-3 max-h-72 overflow-y-auto rounded-xl border border-gray-200 divide-y divide-gray-100">
        {loading ? (
          <div className="flex items-center gap-2 px-3 py-4 text-sm text-gray-500">
            <Loader2 className="h-4 w-4 animate-spin" />
            Loading saved surveys…
          </div>
        ) : null}

        {!loading && !drafts.length ? (
          <p className="px-3 py-4 text-sm text-gray-500">No saved surveys yet.</p>
        ) : null}

        {!loading && drafts.length && !filtered.length ? (
          <p className="px-3 py-4 text-sm text-gray-500">No saved surveys match “{query.trim()}”.</p>
        ) : null}

        {!loading
          ? filtered.map((draft) => {
            const id = String(draft._id);
            const selected = String(selectedId) === id;
            const busy = String(loadingId) === id;
            const deleting = String(deletingId) === id;
            const edited = formatEdited(draft.updatedAt || draft.createdAt);
            const owner = draft.createdBy?.firstName;
            return (
              <div
                key={id}
                className={`flex items-start gap-2 px-3 py-3 ${selected ? 'bg-indigo-50' : 'bg-white hover:bg-gray-50'}`}
              >
                <button
                  type="button"
                  disabled={disabled || Boolean(loadingId) || Boolean(deletingId)}
                  onClick={() => onSelect?.(id)}
                  className="min-w-0 flex-1 text-left disabled:opacity-60"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-medium text-gray-900">
                      {draft.title?.trim() || 'Untitled draft'}
                    </span>
                    {draft.hasLogic ? (
                      <span className="rounded-full bg-green-100 px-2 py-0.5 text-[11px] font-semibold text-green-800">
                        Logic
                      </span>
                    ) : null}
                    {busy ? (
                      <span className="inline-flex items-center gap-1 text-xs text-gray-500">
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        Loading…
                      </span>
                    ) : null}
                  </div>
                  <div className="mt-1 flex flex-wrap gap-x-3 gap-y-0.5 text-xs text-gray-500">
                    {draft.hiddenName?.trim() ? <span>Internal: {draft.hiddenName.trim()}</span> : null}
                    {edited ? <span>Edited {edited}</span> : null}
                    {owner ? <span>Saved by {owner}</span> : null}
                  </div>
                </button>
                {onDelete ? (
                  <button
                    type="button"
                    title="Delete saved survey"
                    disabled={disabled || Boolean(loadingId) || Boolean(deletingId)}
                    onClick={(event) => handleDelete(event, id)}
                    className="shrink-0 rounded-lg p-2 text-red-600 hover:bg-red-50 disabled:opacity-50"
                  >
                    {deleting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
                  </button>
                ) : null}
              </div>
            );
          })
          : null}
      </div>

      {!loading && drafts.length ? (
        <p className="mt-2 text-xs text-gray-500">
          Showing {filtered.length} of {drafts.length} saved survey{drafts.length === 1 ? '' : 's'}
        </p>
      ) : null}
    </div>
  );
}
