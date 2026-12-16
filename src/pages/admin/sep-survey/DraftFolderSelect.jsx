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
}) {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const res = await sepSurveyAPI.listDraftCategories({ skipErrorToast: true });
      setCategories(res.data?.data || []);
    } catch {
      setCategories([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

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
        disabled={disabled || loading}
        className="mt-1 w-full rounded-xl border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:bg-gray-50"
      >
        <option value="">Uncategorized</option>
        {categories.map((cat) => (
          <option key={String(cat._id)} value={String(cat._id)}>
            {cat.name}
          </option>
        ))}
      </select>
    </div>
  );
}
