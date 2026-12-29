import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Folder, FolderPlus, Loader2, Pencil, Search, Trash2 } from 'lucide-react';
import { sepSurveyAPI } from '../../../services/api';
import toast from 'react-hot-toast';
import DraftFolderSelect from './DraftFolderSelect.jsx';

const UNCATEGORIZED = 'uncategorized';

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

const categoryIdOf = (draft) => {
  if (!draft?.draftCategory) return UNCATEGORIZED;
  return String(draft.draftCategory._id || draft.draftCategory);
};

export default function SavedSurveyPicker({
  drafts,
  loading,
  loadingId,
  disabled,
  selectedId,
  draftCategoryId,
  onDraftCategoryChange,
  onSelect,
  onDelete,
  onCategoriesChanged,
  onDraftMoved,
}) {
  const [query, setQuery] = useState('');
  const [deletingId, setDeletingId] = useState(null);
  const [movingId, setMovingId] = useState(null);
  const [categories, setCategories] = useState([]);
  const [uncategorizedCount, setUncategorizedCount] = useState(0);
  const [categoriesLoading, setCategoriesLoading] = useState(true);
  const [activeCategoryKey, setActiveCategoryKey] = useState(null);
  const [newFolderName, setNewFolderName] = useState('');
  const [creatingFolder, setCreatingFolder] = useState(false);
  const [renamingId, setRenamingId] = useState(null);
  const [renameValue, setRenameValue] = useState('');
  const [folderBusyId, setFolderBusyId] = useState(null);

  const refreshCategories = useCallback(async () => {
    setCategoriesLoading(true);
    try {
      const res = await sepSurveyAPI.listDraftCategories({ skipErrorToast: true });
      setCategories(res.data?.data || []);
      setUncategorizedCount(Number(res.data?.uncategorizedCount) || 0);
      onCategoriesChanged?.(res.data?.data || []);
    } catch {
      setCategories([]);
      setUncategorizedCount(0);
    } finally {
      setCategoriesLoading(false);
    }
  }, [onCategoriesChanged]);

  useEffect(() => {
    refreshCategories();
  }, [refreshCategories]);

  const draftsSignature = useMemo(
    () => drafts.map((d) => `${d._id}:${categoryIdOf(d)}:${d.updatedAt || ''}`).join('|'),
    [drafts]
  );

  // Keep folder counts in sync after save/delete/load of drafts.
  useEffect(() => {
    if (!draftsSignature) return;
    refreshCategories();
  }, [draftsSignature, refreshCategories]);

  const folderRows = useMemo(() => {
    const rows = [
      {
        key: UNCATEGORIZED,
        name: 'Uncategorized',
        draftCount: uncategorizedCount,
        isSystem: true,
      },
      ...categories.map((cat) => ({
        key: String(cat._id),
        name: cat.name,
        draftCount: Number(cat.draftCount) || 0,
        isSystem: false,
        id: String(cat._id),
      })),
    ];
    return rows;
  }, [categories, uncategorizedCount]);

  const draftsInFolder = useMemo(() => {
    if (!activeCategoryKey) return [];
    return drafts.filter((draft) => categoryIdOf(draft) === activeCategoryKey);
  }, [drafts, activeCategoryKey]);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return draftsInFolder;
    return draftsInFolder.filter((draft) => {
      const title = String(draft.title || '').toLowerCase();
      const hidden = String(draft.hiddenName || '').toLowerCase();
      const owner = String(draft.createdBy?.firstName || '').toLowerCase();
      return title.includes(needle) || hidden.includes(needle) || owner.includes(needle);
    });
  }, [draftsInFolder, query]);

  const activeFolderLabel = useMemo(() => {
    const row = folderRows.find((item) => item.key === activeCategoryKey);
    return row?.name || 'Folder';
  }, [folderRows, activeCategoryKey]);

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
      await refreshCategories();
    } finally {
      setDeletingId(null);
    }
  };

  const handleCreateFolder = async () => {
    const name = newFolderName.trim();
    if (!name || creatingFolder) return;
    setCreatingFolder(true);
    try {
      const res = await sepSurveyAPI.createDraftCategory(name, { skipErrorToast: true });
      setNewFolderName('');
      toast.success('Folder created');
      await refreshCategories();
      const id = res.data?.data?._id;
      if (id && onDraftCategoryChange) onDraftCategoryChange(String(id));
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not create folder');
    } finally {
      setCreatingFolder(false);
    }
  };

  const handleMoveDraft = async (draftId, nextCategoryId) => {
    if (folderBusyId || movingId) return;
    const current = categoryIdOf(drafts.find((row) => String(row._id) === String(draftId)));
    const nextKey = nextCategoryId ? String(nextCategoryId) : UNCATEGORIZED;
    if (current === nextKey) return;

    setMovingId(draftId);
    try {
      await sepSurveyAPI.update(
        draftId,
        { draftCategory: nextCategoryId || null },
        { skipErrorToast: true }
      );
      toast.success(nextCategoryId ? 'Moved to folder' : 'Moved to Uncategorized');
      if (typeof onDraftMoved === 'function') {
        await onDraftMoved(draftId, nextCategoryId || null);
      }
      await refreshCategories();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not move draft');
    } finally {
      setMovingId(null);
    }
  };

  const handleRenameFolder = async (categoryId) => {
    const name = renameValue.trim();
    if (!name || folderBusyId) return;
    setFolderBusyId(categoryId);
    try {
      await sepSurveyAPI.renameDraftCategory(categoryId, name);
      setRenamingId(null);
      setRenameValue('');
      toast.success('Folder renamed');
      await refreshCategories();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not rename folder');
    } finally {
      setFolderBusyId(null);
    }
  };

  const handleDeleteFolder = async (categoryId, name) => {
    if (folderBusyId) return;
    if (!window.confirm(
      `Delete folder "${name}"? Drafts inside move to Uncategorized.`
    )) return;
    setFolderBusyId(categoryId);
    try {
      await sepSurveyAPI.deleteDraftCategory(categoryId);
      toast.success('Folder deleted');
      if (String(draftCategoryId) === String(categoryId) && onDraftCategoryChange) {
        onDraftCategoryChange('');
      }
      if (activeCategoryKey === String(categoryId)) {
        setActiveCategoryKey(null);
        setQuery('');
      }
      await refreshCategories();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not delete folder');
    } finally {
      setFolderBusyId(null);
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-gray-200 p-4 sm:p-5">
      <label className="block text-sm font-medium text-gray-900">
        Load saved survey
      </label>
      <p className="text-sm text-gray-500 mt-1">
        Open a folder, then pick a draft. Create Survey publishes a new copy and uses its saved clusters and send time.
      </p>

      <div className="mt-4">
        <DraftFolderSelect
          id="draft-save-folder"
          label="Save new drafts to"
          value={draftCategoryId || ''}
          onChange={onDraftCategoryChange}
          disabled={disabled || categoriesLoading}
          categories={categories}
          categoriesLoading={categoriesLoading}
        />
      </div>

      {activeCategoryKey == null ? (
        <>
          <div className="mt-4 flex flex-col sm:flex-row gap-2">
            <div className="relative flex-1">
              <FolderPlus className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                value={newFolderName}
                onChange={(event) => setNewFolderName(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter') {
                    event.preventDefault();
                    handleCreateFolder();
                  }
                }}
                disabled={disabled || creatingFolder}
                maxLength={80}
                placeholder="New folder name…"
                className="w-full rounded-xl border border-gray-300 py-2.5 pl-10 pr-3 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:bg-gray-50"
              />
            </div>
            <button
              type="button"
              onClick={handleCreateFolder}
              disabled={disabled || creatingFolder || !newFolderName.trim()}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-gray-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-gray-800 disabled:opacity-50"
            >
              {creatingFolder ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              Add folder
            </button>
          </div>

          <div className="mt-3 max-h-72 overflow-y-auto rounded-xl border border-gray-200 divide-y divide-gray-100">
            {categoriesLoading ? (
              <div className="flex items-center gap-2 px-3 py-4 text-sm text-gray-500">
                <Loader2 className="h-4 w-4 animate-spin" />
                Loading folders…
              </div>
            ) : null}

            {!categoriesLoading
              ? folderRows.map((folder) => {
                const busy = folder.id && String(folderBusyId) === folder.id;
                const renaming = folder.id && renamingId === folder.id;
                return (
                  <div key={folder.key} className="flex items-start gap-2 px-3 py-3 hover:bg-gray-50">
                    {renaming ? (
                      <div className="min-w-0 flex-1 space-y-2">
                        <input
                          type="text"
                          value={renameValue}
                          onChange={(event) => setRenameValue(event.target.value)}
                          maxLength={80}
                          className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                          autoFocus
                        />
                        <div className="flex gap-2">
                          <button
                            type="button"
                            disabled={busy || !renameValue.trim()}
                            onClick={() => handleRenameFolder(folder.id)}
                            className="rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
                          >
                            Save
                          </button>
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => {
                              setRenamingId(null);
                              setRenameValue('');
                            }}
                            className="rounded-lg border border-gray-300 px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-white"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <>
                        <button
                          type="button"
                          disabled={disabled || Boolean(loadingId)}
                          onClick={() => {
                            setActiveCategoryKey(folder.key);
                            setQuery('');
                          }}
                          className="min-w-0 flex-1 text-left disabled:opacity-60"
                        >
                          <div className="flex items-center gap-2">
                            <Folder className="h-4 w-4 shrink-0 text-indigo-500" />
                            <span className="text-sm font-medium text-gray-900">{folder.name}</span>
                            <span className="text-xs text-gray-500">
                              {folder.draftCount} draft{folder.draftCount === 1 ? '' : 's'}
                            </span>
                          </div>
                        </button>
                        {!folder.isSystem ? (
                          <div className="flex shrink-0 gap-1">
                            <button
                              type="button"
                              title="Rename folder"
                              disabled={disabled || Boolean(folderBusyId)}
                              onClick={() => {
                                setRenamingId(folder.id);
                                setRenameValue(folder.name);
                              }}
                              className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 disabled:opacity-50"
                            >
                              <Pencil className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              title="Delete folder"
                              disabled={disabled || Boolean(folderBusyId)}
                              onClick={() => handleDeleteFolder(folder.id, folder.name)}
                              className="rounded-lg p-2 text-red-600 hover:bg-red-50 disabled:opacity-50"
                            >
                              {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
                            </button>
                          </div>
                        ) : null}
                      </>
                    )}
                  </div>
                );
              })
              : null}
          </div>
        </>
      ) : (
        <>
          <div className="mt-4 flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setActiveCategoryKey(null);
                setQuery('');
              }}
              className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-100"
            >
              <ArrowLeft className="h-4 w-4" />
              Folders
            </button>
            <span className="text-sm text-gray-500 truncate">{activeFolderLabel}</span>
          </div>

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

            {!loading && !draftsInFolder.length ? (
              <p className="px-3 py-4 text-sm text-gray-500">No drafts in this folder.</p>
            ) : null}

            {!loading && draftsInFolder.length && !filtered.length ? (
              <p className="px-3 py-4 text-sm text-gray-500">No saved surveys match “{query.trim()}”.</p>
            ) : null}

            {!loading
              ? filtered.map((draft) => {
                const id = String(draft._id);
                const selected = String(selectedId) === id;
                const busy = String(loadingId) === id;
                const deleting = String(deletingId) === id;
                const moving = String(movingId) === id;
                const folderValue = categoryIdOf(draft) === UNCATEGORIZED ? '' : categoryIdOf(draft);
                const edited = formatEdited(draft.updatedAt || draft.createdAt);
                const owner = draft.createdBy?.firstName;
                return (
                  <div
                    key={id}
                    className={`flex flex-col gap-2 px-3 py-3 sm:flex-row sm:items-start ${selected ? 'bg-indigo-50' : 'bg-white hover:bg-gray-50'}`}
                  >
                    <button
                      type="button"
                      disabled={disabled || Boolean(loadingId) || Boolean(deletingId) || Boolean(movingId)}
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
                    <div className="flex shrink-0 items-center gap-2">
                      <label className="sr-only" htmlFor={`move-draft-${id}`}>Move to folder</label>
                      <select
                        id={`move-draft-${id}`}
                        value={folderValue}
                        disabled={disabled || Boolean(loadingId) || Boolean(deletingId) || Boolean(movingId) || categoriesLoading}
                        onClick={(event) => event.stopPropagation()}
                        onChange={(event) => handleMoveDraft(id, event.target.value)}
                        className="max-w-[11rem] rounded-lg border border-gray-300 bg-white px-2 py-1.5 text-xs text-gray-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:bg-gray-50"
                      >
                        <option value="">Uncategorized</option>
                        {categories.map((cat) => (
                          <option key={String(cat._id)} value={String(cat._id)}>
                            {cat.name}
                          </option>
                        ))}
                      </select>
                      {moving ? <Loader2 className="h-4 w-4 animate-spin text-gray-500" /> : null}
                      {onDelete ? (
                        <button
                          type="button"
                          title="Delete saved survey"
                          disabled={disabled || Boolean(loadingId) || Boolean(deletingId) || Boolean(movingId)}
                          onClick={(event) => handleDelete(event, id)}
                          className="shrink-0 rounded-lg p-2 text-red-600 hover:bg-red-50 disabled:opacity-50"
                        >
                          {deleting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
                        </button>
                      ) : null}
                    </div>
                  </div>
                );
              })
              : null}
          </div>

          {!loading && draftsInFolder.length ? (
            <p className="mt-2 text-xs text-gray-500">
              Showing {filtered.length} of {draftsInFolder.length} draft{draftsInFolder.length === 1 ? '' : 's'}
            </p>
          ) : null}
        </>
      )}
    </div>
  );
}
