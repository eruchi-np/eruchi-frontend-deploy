// Audience filters for a targeted survey. Checked live, so late sign-ups who fit still see it.

import { useEffect, useMemo, useState } from 'react';
import { Loader2, Plus, Users, X } from 'lucide-react';
import { sepSurveyAPI } from '../../../services/api';
import { municipalityData, getMaxWards } from '../../../utils/municipalityData';
import { countActiveTargetFilters } from './targetFilterUtils';

const GROUP_ORDER = ['Basic details', 'Profile (PC1)', 'Additional profile', 'Household (PC2)'];

const inputClass =
  'w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:opacity-60';

export default function TargetFiltersPanel({ filters, onChange, disabled = false }) {
  const [definitions, setDefinitions] = useState(null);
  const [loadError, setLoadError] = useState(false);
  const [preview, setPreview] = useState({ loading: false, count: null, empty: true, error: false });
  const [addrMunicipality, setAddrMunicipality] = useState('');
  const [addrWard, setAddrWard] = useState('');

  const safeFilters = filters && typeof filters === 'object' ? filters : {};
  const activeCount = countActiveTargetFilters(safeFilters);
  const addresses = Array.isArray(safeFilters.addresses) ? safeFilters.addresses : [];

  useEffect(() => {
    let cancelled = false;
    sepSurveyAPI
      .getTargetFilterOptions({ skipErrorToast: true })
      .then((res) => {
        if (!cancelled) setDefinitions(res.data?.data || null);
      })
      .catch(() => {
        if (!cancelled) setLoadError(true);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const filtersKey = JSON.stringify(safeFilters);
  useEffect(() => {
    if (activeCount === 0) {
      setPreview({ loading: false, count: null, empty: true, error: false });
      return undefined;
    }
    let cancelled = false;
    setPreview((prev) => ({ ...prev, loading: true, error: false }));
    const timer = setTimeout(() => {
      sepSurveyAPI
        .previewTargetFilters(JSON.parse(filtersKey), { skipErrorToast: true })
        .then((res) => {
          if (cancelled) return;
          const data = res.data?.data || {};
          setPreview({ loading: false, count: data.count ?? 0, empty: Boolean(data.empty), error: false });
        })
        .catch(() => {
          if (!cancelled) setPreview({ loading: false, count: null, empty: false, error: true });
        });
    }, 500);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [filtersKey, activeCount]);

  const groups = useMemo(() => {
    const fields = definitions?.fields || [];
    return GROUP_ORDER.map((name) => ({
      name,
      fields: fields.filter((f) => f.group === name),
    })).filter((g) => g.fields.length > 0);
  }, [definitions]);

  const update = (patch) => {
    const next = { ...safeFilters, ...patch };
    Object.keys(next).forEach((key) => {
      const value = next[key];
      if (value === '' || value == null || (Array.isArray(value) && value.length === 0)) {
        delete next[key];
      }
    });
    onChange(next);
  };

  const toggleValue = (key, value) => {
    const current = Array.isArray(safeFilters[key]) ? safeFilters[key] : [];
    update({
      [key]: current.includes(value) ? current.filter((v) => v !== value) : [...current, value],
    });
  };

  const setAge = (key, raw) => {
    if (raw === '') {
      update({ [key]: '' });
      return;
    }
    const n = Number(raw);
    update({ [key]: Number.isFinite(n) ? Math.max(0, Math.min(120, Math.floor(n))) : '' });
  };

  const maxWards = addrMunicipality ? getMaxWards(addrMunicipality) : 0;

  const addAddress = () => {
    if (!addrMunicipality) return;
    const wardNumber = addrWard ? Number(addrWard) : null;
    const exists = addresses.some(
      (a) => a.municipality === addrMunicipality && (a.wardNumber ?? null) === wardNumber
    );
    if (!exists) {
      update({ addresses: [...addresses, { municipality: addrMunicipality, wardNumber }] });
    }
    setAddrMunicipality('');
    setAddrWard('');
  };

  const removeAddress = (index) => {
    update({ addresses: addresses.filter((_, i) => i !== index) });
  };

  const clearAll = () => onChange({});

  return (
    <div className="rounded-xl border border-gray-200 p-4 space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-gray-900">Audience filters</p>
          <p className="text-xs text-gray-500 mt-0.5 max-w-xl">
            Values inside one filter are &quot;any of&quot;. Different filters must all match. People with no answer
            for a filter you set do not match. Checked live while the survey is open.
          </p>
        </div>
        {activeCount > 0 && !disabled ? (
          <button
            type="button"
            onClick={clearAll}
            className="text-xs font-semibold text-gray-600 hover:text-gray-900 underline"
          >
            Clear all
          </button>
        ) : null}
      </div>

      <div className="rounded-lg bg-indigo-50 border border-indigo-100 px-3 py-2 flex items-center gap-2 text-sm text-indigo-900">
        <Users className="h-4 w-4 shrink-0" />
        {activeCount === 0 ? (
          <span>Add at least one filter to see who it reaches.</span>
        ) : preview.loading ? (
          <span className="flex items-center gap-1.5">
            <Loader2 className="h-3.5 w-3.5 animate-spin" /> Counting…
          </span>
        ) : preview.error ? (
          <span>Could not count matches right now.</span>
        ) : (
          <span>
            <span className="font-semibold">{(preview.count ?? 0).toLocaleString()}</span> account
            {preview.count === 1 ? '' : 's'} match today. New sign-ups who fit will see it too.
          </span>
        )}
      </div>

      {/* Age */}
      <div>
        <p className="text-sm font-semibold text-gray-900 mb-2">Age</p>
        <div className="flex items-center gap-3 max-w-xs">
          <input
            type="number"
            min="0"
            max="120"
            placeholder="Min"
            value={safeFilters.ageMin ?? ''}
            disabled={disabled}
            onChange={(e) => setAge('ageMin', e.target.value)}
            className={inputClass}
          />
          <span className="text-gray-400 text-sm">to</span>
          <input
            type="number"
            min="0"
            max="120"
            placeholder="Max"
            value={safeFilters.ageMax ?? ''}
            disabled={disabled}
            onChange={(e) => setAge('ageMax', e.target.value)}
            className={inputClass}
          />
        </div>
        <p className="text-xs text-gray-500 mt-1.5">Both ends are included. From date of birth, so it keeps up as people age.</p>
      </div>

      {/* Address */}
      <div>
        <p className="text-sm font-semibold text-gray-900 mb-2">Address</p>
        <div className="flex flex-col sm:flex-row gap-2 sm:items-center">
          <select
            value={addrMunicipality}
            disabled={disabled}
            onChange={(e) => {
              setAddrMunicipality(e.target.value);
              setAddrWard('');
            }}
            className={`${inputClass} sm:max-w-xs`}
          >
            <option value="">Select municipality</option>
            {municipalityData.map((m) => (
              <option key={m.name} value={m.name}>
                {m.name}
              </option>
            ))}
          </select>
          <select
            value={addrWard}
            disabled={disabled || !addrMunicipality}
            onChange={(e) => setAddrWard(e.target.value)}
            className={`${inputClass} sm:max-w-[160px]`}
          >
            <option value="">All wards</option>
            {Array.from({ length: maxWards }, (_, i) => i + 1).map((w) => (
              <option key={w} value={w}>
                Ward {w}
              </option>
            ))}
          </select>
          <button
            type="button"
            disabled={disabled || !addrMunicipality}
            onClick={addAddress}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-indigo-200 bg-indigo-50 text-sm font-semibold text-indigo-700 hover:bg-indigo-100 disabled:opacity-50"
          >
            <Plus className="h-4 w-4" /> Add
          </button>
        </div>
        {addresses.length > 0 ? (
          <div className="flex flex-wrap gap-2 mt-3">
            {addresses.map((a, index) => (
              <span
                key={`${a.municipality}-${a.wardNumber ?? 'all'}`}
                className="inline-flex items-center gap-1.5 rounded-full bg-indigo-600 text-white text-xs font-medium pl-3 pr-1.5 py-1"
              >
                {a.wardNumber ? `${a.municipality}, ward ${a.wardNumber}` : `${a.municipality}, all wards`}
                <button
                  type="button"
                  disabled={disabled}
                  onClick={() => removeAddress(index)}
                  className="rounded-full p-0.5 hover:bg-indigo-500 disabled:opacity-50"
                  aria-label={`Remove ${a.municipality}`}
                >
                  <X className="h-3 w-3" />
                </button>
              </span>
            ))}
          </div>
        ) : null}
      </div>

      {loadError ? (
        <p className="text-sm text-red-700 bg-red-50 border border-red-100 rounded-lg px-3 py-2">
          Could not load the filter options. Refresh the page and try again.
        </p>
      ) : !definitions ? (
        <div className="flex items-center gap-2 text-sm text-gray-500">
          <Loader2 className="h-4 w-4 animate-spin" /> Loading filters…
        </div>
      ) : (
        groups.map((group) => (
          <div key={group.name} className="space-y-4">
            <p className="text-xs font-bold uppercase tracking-wide text-gray-500 border-b border-gray-100 pb-1">
              {group.name}
            </p>
            {group.fields.map((field) => {
              const selected = Array.isArray(safeFilters[field.key]) ? safeFilters[field.key] : [];
              return (
                <div key={field.key}>
                  <p className="text-sm font-semibold text-gray-900 mb-2">
                    {field.label}
                    {selected.length > 0 ? (
                      <span className="ml-2 text-xs font-medium text-indigo-600">{selected.length} selected</span>
                    ) : null}
                  </p>
                  <div className="flex flex-wrap gap-2 max-h-40 overflow-y-auto">
                    {field.options.map((option) => {
                      const on = selected.includes(option);
                      return (
                        <button
                          key={option}
                          type="button"
                          disabled={disabled}
                          onClick={() => toggleValue(field.key, option)}
                          className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors disabled:opacity-60 ${
                            on
                              ? 'border-indigo-600 bg-indigo-600 text-white'
                              : 'border-gray-200 bg-white text-gray-700 hover:border-gray-300'
                          }`}
                        >
                          {option}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        ))
      )}
    </div>
  );
}
