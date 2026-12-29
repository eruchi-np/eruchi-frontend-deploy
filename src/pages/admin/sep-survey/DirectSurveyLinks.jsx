// Meta ads direct links for one survey: set UTMs, generate, copy, switch off.
// Only a visit through /ds/:code gets the direct survey path.
// On create, Generate saves the survey first, then mints the link.

import { useCallback, useEffect, useState } from 'react';
import { Copy, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { sepSurveyAPI } from '../../../services/api';
import { getSiteOrigin } from '../../../utils/siteOrigin';

const EMPTY = {
  label: '',
  utmSource: '',
  utmMedium: '',
  utmCampaign: '',
  utmContent: '',
  utmTerm: '',
};

const UTM_FIELDS = [
  ['utmSource', 'Source'],
  ['utmMedium', 'Medium'],
  ['utmCampaign', 'Campaign'],
  ['utmContent', 'Content'],
  ['utmTerm', 'Term'],
];

const directLinkUrl = (link) => {
  const params = new URLSearchParams();
  if (link.utmSource) params.set('utm_source', link.utmSource);
  if (link.utmMedium) params.set('utm_medium', link.utmMedium);
  if (link.utmCampaign) params.set('utm_campaign', link.utmCampaign);
  if (link.utmContent) params.set('utm_content', link.utmContent);
  if (link.utmTerm) params.set('utm_term', link.utmTerm);
  const query = params.toString();
  return `${getSiteOrigin()}/ds/${link.code}${query ? `?${query}` : ''}`;
};

export default function DirectSurveyLinks({ surveyId, onEnsureSaved }) {
  const [links, setLinks] = useState([]);
  const [form, setForm] = useState(EMPTY);
  const [loading, setLoading] = useState(Boolean(surveyId));
  const [saving, setSaving] = useState(false);

  const load = useCallback(async (id) => {
    if (!id) {
      setLinks([]);
      return;
    }
    const res = await sepSurveyAPI.listDirectLinks(id, { skipErrorToast: true });
    setLinks(res.data?.data || []);
  }, []);

  useEffect(() => {
    let cancelled = false;
    if (!surveyId) {
      setLinks([]);
      setLoading(false);
      return undefined;
    }
    setLoading(true);
    load(surveyId)
      .catch(() => {
        if (!cancelled) toast.error('Could not load Meta ads links.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [load, surveyId]);

  const generate = async () => {
    if (saving) return;
    setSaving(true);
    try {
      let id = surveyId;
      if (onEnsureSaved) {
        const saved = await onEnsureSaved();
        if (!saved?.ok || !saved.id) return;
        id = saved.id;
      }
      if (!id) {
        toast.error('Could not save the survey before generating the link');
        return;
      }
      const res = await sepSurveyAPI.createDirectLink(id, form, { skipErrorToast: true });
      setForm(EMPTY);
      await load(id);
      try {
        await navigator.clipboard.writeText(directLinkUrl(res.data.data));
        toast.success('Link generated and copied');
      } catch {
        toast.success('Link generated');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not generate that link.');
    } finally {
      setSaving(false);
    }
  };

  const copy = async (link) => {
    try {
      await navigator.clipboard.writeText(directLinkUrl(link));
      toast.success('Link copied');
    } catch {
      toast.error('Could not copy. Select the link and copy it.');
    }
  };

  const toggle = async (link) => {
    try {
      await sepSurveyAPI.setDirectLinkActive(link.id, !link.active, { skipErrorToast: true });
      await load(surveyId);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not update that link.');
    }
  };

  return (
    <div className="rounded-xl border border-indigo-100 bg-indigo-50/40 p-4 space-y-4">
      <div>
        <h3 className="text-sm font-semibold text-gray-900">Meta ads link</h3>
        <p className="text-xs text-gray-600 mt-1">
          Set the UTMs, then generate. Generate saves and publishes this survey. Only people who
          enter through this link get the direct survey path: existing users log in and land on this
          survey; new users sign up, pick a goal voucher, then land on this survey. Opening the
          survey any other way works as usual.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="sm:col-span-2">
          <label className="block text-xs font-semibold text-gray-700 mb-1">Link name (optional)</label>
          <input
            type="text"
            value={form.label}
            maxLength={80}
            onChange={(e) => setForm((prev) => ({ ...prev, label: e.target.value }))}
            className="w-full px-3 py-2 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            placeholder="e.g. Dec reels"
          />
        </div>
        {UTM_FIELDS.map(([key, label]) => (
          <div key={key}>
            <label className="block text-xs font-semibold text-gray-700 mb-1">{label}</label>
            <input
              type="text"
              value={form[key]}
              onChange={(e) => setForm((prev) => ({ ...prev, [key]: e.target.value }))}
              className="w-full px-3 py-2 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              placeholder={`utm_${label.toLowerCase()}`}
            />
          </div>
        ))}
      </div>

      <button
        type="button"
        onClick={generate}
        disabled={saving}
        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-medium hover:bg-indigo-700 disabled:opacity-50"
      >
        {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Copy className="h-4 w-4" />}
        Generate link
      </button>

      {loading ? (
        <p className="text-xs text-gray-500">Loading links…</p>
      ) : links.length ? (
        <ul className="space-y-2">
          {links.map((link) => (
            <li
              key={link.id}
              className="rounded-xl border border-gray-200 bg-white px-3 py-2.5 space-y-2"
            >
              <div className="flex items-center justify-between gap-3">
                <p className="text-sm font-medium text-gray-900 truncate">
                  {link.label || 'Meta ads link'}
                </p>
                <span
                  className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-semibold ${
                    link.active ? 'bg-emerald-50 text-emerald-700' : 'bg-gray-100 text-gray-500'
                  }`}
                >
                  {link.active ? 'On' : 'Off'}
                </span>
              </div>
              <p className="text-xs text-gray-700 break-all">{directLinkUrl(link)}</p>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => copy(link)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-gray-200 text-xs font-medium text-gray-700 hover:bg-gray-50"
                >
                  <Copy className="h-3.5 w-3.5" />
                  Copy
                </button>
                <button
                  type="button"
                  onClick={() => toggle(link)}
                  className="px-3 py-1.5 rounded-lg border border-gray-200 text-xs font-medium text-gray-700 hover:bg-gray-50"
                >
                  {link.active ? 'Turn off' : 'Turn on'}
                </button>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-xs text-gray-500">
          {surveyId ? 'No links yet for this survey.' : 'No links yet. Generate saves, publishes, and creates the first link.'}
        </p>
      )}
    </div>
  );
}
