import React, { useCallback, useEffect, useState } from 'react';
import { sepSurveyAPI } from '../../../services/api';

/** Shared folder dropdown for saving/editing drafts. */
export default function DraftFolderSelect({
  value = '',
  onChange,
  disabled = false,
  id = 'draft-save-folder',
  label = 'Draft folder',
  help,
  /** When set, use these folders instead of fetching. */
  categories: categoriesProp,
  categoriesLoading = false,
  /** Bump to reload when self-fetching. */
  reloadToken = 0,
}) {
  const controlled = Array.isArray(categoriesProp);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(!controlled);

  const refresh = useCallback(async () => {
    if (controlled) return;
    setLoading(true);
    try {
      const res = await sepSurveyAPI.listDraftCategories({ skipErrorToast: true });
      setCategories(res.data?.data || []);
    } catch {
      setCategories([]);
    } finally {
      setLoading(false);
    }
  }, [controlled]);

  useEffect(() => {
    refresh();
  }, [refresh, reloadToken]);

  const options = controlled ? categoriesProp : categories;
  const busy = disabled || (controlled ? categoriesLoading : loading);

  return (
    <div>
      <label htmlFor={id} className="block text-xs font-medium text-gray-700">
        {label}
      </label>
      {help ? <p className="mt-0.5 text-xs text-gray-500">{help}</p> : null}
      <select
        id={id}
        value={value || ''}
        onChange={(event) => onChange?.(event.target.value)}
        disabled={busy}
        className="mt-1 w-full rounded-xl border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:bg-gray-50"
      >
        <option value="">Uncategorized</option>
        {options.map((cat) => (
          <option key={String(cat._id)} value={String(cat._id)}>
            {cat.name}
          </option>
        ))}
      </select>
    </div>
  );
}
