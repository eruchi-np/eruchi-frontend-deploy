import React, { useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { useInsightsApi } from './insightsApiContext.jsx';
import {
  ADM_ACTIONS,
  ADM_BTN,
  ADM_BTN_DANGER,
  ADM_BTN_PRIMARY,
  ADM_CARD,
  ADM_FIELD,
  ADM_FORM,
  ADM_LABEL,
  ADM_MODAL,
  ADM_MODAL_CARD,
  ADM_PILL_OFF,
  ADM_PILL_ON,
  ADM_TABLE,
  ADM_TD,
  ADM_TEXTAREA,
  ADM_TH,
  ADM_TOOLBAR,
  ADM_TOOLBAR_H2,
} from './insightsAdminStyles';

const emptyForm = {
  scope: 'weekly',
  weekKey: '',
  category: 'ALL',
  brand: '',
  pageId: 'awareness',
  chartId: '',
  title: '',
  body: '',
  sortOrder: 0,
  published: false,
};

const weekLabel = (key) => {
  if (!key) return '—';
  const date = new Date(`${key}T00:00:00`);
  if (Number.isNaN(date.getTime())) return key;
  return date.toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });
};

const scopeLabel = (scope) => {
  if (scope === 'weekly') return 'Weekly brief';
  if (scope === 'page') return 'Page note';
  if (scope === 'chart') return 'Chart note';
  return scope;
};

export default function InsightsReads() {
  const adminAPI = useInsightsApi();
  const [meta, setMeta] = useState(null);
  const [waves, setWaves] = useState([]);
  const [reads, setReads] = useState([]);
  const [weekKey, setWeekKey] = useState('');
  const [category, setCategory] = useState('ALL');
  const [previewPublishedOnly, setPreviewPublishedOnly] = useState(false);
  const [busy, setBusy] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const brandOptions = useMemo(() => {
    if (!meta?.brands) return [];
    if (form.category === 'FB' || form.category === 'PC') return meta.brands[form.category] || [];
    return [...new Set([...(meta.brands.FB || []), ...(meta.brands.PC || [])])].sort();
  }, [meta, form.category]);

  const chartOptions = useMemo(() => {
    const byPage = meta?.chartsByPage?.[form.pageId];
    return Array.isArray(byPage) ? byPage : [];
  }, [meta, form.pageId]);

  const load = async (week, cat) => {
    try {
      const params = {};
      if (week) params.weekKey = week;
      if (cat && cat !== 'ALL') params.category = cat;
      const { data } = await adminAPI.listInsightReads(params, { skipErrorToast: true });
      const waveList = data.waves?.[cat === 'FB' || cat === 'PC' ? cat : 'ALL'] || data.waves?.ALL || [];
      setWaves(waveList);
      setReads(data.reads || []);
      return waveList;
    } catch {
      toast.error('Could not load reads');
      return [];
    }
  };

  useEffect(() => {
    adminAPI.insightReadMeta({ skipErrorToast: true })
      .then(({ data }) => setMeta(data.meta || null))
      .catch(() => toast.error('Could not load read meta'));
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (weekKey) {
        await load(weekKey, category);
        return;
      }
      const waveList = await load('', category);
      if (cancelled || !waveList.length) return;
      setWeekKey(waveList[waveList.length - 1]);
    })();
    return () => { cancelled = true; };
  }, [weekKey, category]);

  const openCreate = () => {
    const pageId = emptyForm.pageId;
    const charts = meta?.chartsByPage?.[pageId] || [];
    setEditing({ id: null });
    setForm({
      ...emptyForm,
      weekKey: weekKey || waves.at(-1) || '',
      category,
      pageId,
      chartId: charts[0]?.id || '',
    });
  };

  const openEdit = (row) => {
    setEditing(row);
    setForm({
      scope: row.scope,
      weekKey: row.weekKey,
      category: row.category || 'ALL',
      brand: row.brand || '',
      pageId: row.pageId || 'awareness',
      chartId: row.chartId || '',
      title: row.title || '',
      body: row.body || '',
      sortOrder: row.sortOrder || 0,
      published: Boolean(row.published),
    });
  };

  const save = async (event) => {
    event.preventDefault();
    setBusy(true);
    const payload = {
      ...form,
      brand: form.brand || '',
      sortOrder: Number(form.sortOrder) || 0,
    };
    try {
      if (editing?.id) {
        await adminAPI.updateInsightRead(editing.id, payload, { skipErrorToast: true });
        toast.success('Read updated');
      } else {
        await adminAPI.createInsightRead(payload, { skipErrorToast: true });
        toast.success('Read created');
      }
      setEditing(null);
      await load(weekKey || form.weekKey, category);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not save read');
    } finally {
      setBusy(false);
    }
  };

  const togglePublished = async (row) => {
    try {
      await adminAPI.updateInsightRead(row.id, { published: !row.published }, { skipErrorToast: true });
      await load(weekKey, category);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not update status');
    }
  };

  const remove = async (row) => {
    if (!window.confirm('Delete this read?')) return;
    try {
      await adminAPI.deleteInsightRead(row.id, { skipErrorToast: true });
      toast.success('Deleted');
      await load(weekKey, category);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not delete');
    }
  };

  const copyFromLast = async () => {
    if (!weekKey) {
      toast.error('Pick a week first');
      return;
    }
    setBusy(true);
    try {
      const { data } = await adminAPI.copyInsightReadsFromLast({
        weekKey,
        category,
      }, { skipErrorToast: true });
      toast.success(
        data.copied
          ? `Copied ${data.copied} from ${weekLabel(data.sourceWeekKey)}`
          : `Nothing new to copy from ${weekLabel(data.sourceWeekKey) || 'previous week'}`,
      );
      await load(weekKey, category);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not copy');
    } finally {
      setBusy(false);
    }
  };

  const weekReads = useMemo(
    () => reads.filter((row) => !weekKey || row.weekKey === weekKey),
    [reads, weekKey],
  );

  const previewReads = useMemo(() => {
    const list = weekReads.filter((row) => (previewPublishedOnly ? row.published : true));
    return {
      weekly: list.filter((row) => row.scope === 'weekly'),
      pages: list.filter((row) => row.scope === 'page'),
      charts: list.filter((row) => row.scope === 'chart'),
    };
  }, [weekReads, previewPublishedOnly]);

  return (
    <div>
      <div className={ADM_TOOLBAR}>
        <h2 className={ADM_TOOLBAR_H2}>Reads CMS</h2>
        <div className={ADM_ACTIONS}>
          <button type="button" className={ADM_BTN} disabled={busy || !weekKey} onClick={copyFromLast}>
            Copy from last week
          </button>
          <button type="button" className={ADM_BTN_PRIMARY} onClick={openCreate}>
            Add read
          </button>
        </div>
      </div>

      <div className={`${ADM_CARD} ${ADM_FORM} mb-4 grid-cols-[repeat(auto-fit,minmax(11rem,1fr))]`}>
        <label className={ADM_LABEL}>
          Week
          <select className={ADM_FIELD} value={weekKey} onChange={(event) => setWeekKey(event.target.value)}>
            {!waves.length ? <option value="">No waves</option> : null}
            {waves.map((item) => (
              <option key={item} value={item}>{weekLabel(item)} · {item}</option>
            )).reverse()}
          </select>
        </label>
        <label className={ADM_LABEL}>
          Category filter
          <select className={ADM_FIELD} value={category} onChange={(event) => setCategory(event.target.value)}>
            {(meta?.categories || [
              { id: 'ALL', label: 'All categories' },
              { id: 'FB', label: 'Functional Beverages' },
              { id: 'PC', label: 'Personal Care' },
            ]).map((item) => (
              <option key={item.id} value={item.id}>{item.label}</option>
            ))}
          </select>
        </label>
        <label className={`${ADM_LABEL} items-end pb-2`}>
          <input className={ADM_FIELD}
            type="checkbox"
            checked={previewPublishedOnly}
            onChange={(event) => setPreviewPublishedOnly(event.target.checked)}
          />
          <span>Preview published only</span>
        </label>
      </div>

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1.4fr)_minmax(18rem,0.9fr)]">
        <div className={`${ADM_CARD} overflow-x-auto`}>
          <table className={ADM_TABLE}>
            <thead>
              <tr>
                <th className={ADM_TH}>Scope</th>
                <th className={ADM_TH}>Target</th>
                <th className={ADM_TH}>Copy</th>
                <th className={ADM_TH}>Status</th>
                <th className={ADM_TH} />
              </tr>
            </thead>
            <tbody>
              {weekReads.map((row) => (
                <tr key={row.id}>
                  <td className={ADM_TD}>
                    <div className="font-semibold text-gray-900">{scopeLabel(row.scope)}</div>
                    <div className="text-xs text-gray-500">{row.categoryLabel}</div>
                  </td>
                  <td className={`${ADM_TD} text-sm`}>
                    {row.scope === 'page' ? row.pageId : null}
                    {row.scope === 'chart' ? row.chartId : null}
                    {row.scope === 'weekly' ? 'Weekly brief' : null}
                    {row.brand ? <div className="text-xs text-gray-500">{row.brand}</div> : null}
                  </td>
                  <td className={ADM_TD}>
                    {row.title ? <div className="font-medium text-gray-900">{row.title}</div> : null}
                    <div className="text-sm text-gray-600 line-clamp-2">{row.body}</div>
                  </td>
                  <td className={ADM_TD}>
                    <span className={row.published ? ADM_PILL_ON : ADM_PILL_OFF}>
                      {row.published ? 'Published' : 'Draft'}
                    </span>
                  </td>
                  <td className={ADM_TD}>
                    <div className={`${ADM_ACTIONS} justify-end`}>
                      <button type="button" className={ADM_BTN} onClick={() => openEdit(row)}>Edit</button>
                      <button type="button" className={ADM_BTN} onClick={() => togglePublished(row)}>
                        {row.published ? 'Unpublish' : 'Publish'}
                      </button>
                      <button type="button" className={ADM_BTN_DANGER} onClick={() => remove(row)}>
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {!weekReads.length ? (
                <tr>
                  <td colSpan={5} className={`${ADM_TD} text-sm text-gray-500`}>
                    No reads for this week yet. Add one or copy from last week.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>

        <aside className={ADM_CARD}>
          <h3 className="mb-1 text-sm font-semibold text-gray-900">Preview as client</h3>
          <p className="mb-3 text-xs text-gray-500">
            How the brand rail / chart notes look for {weekLabel(weekKey)}.
            {previewPublishedOnly ? ' Published only.' : ' Drafts included.'}
          </p>

          <p className="mb-1 text-[0.7rem] font-semibold uppercase tracking-wide text-gray-500">Weekly brief</p>
          {previewReads.weekly.length ? previewReads.weekly.map((row) => (
            <div key={row.id} className="mb-3 rounded-lg border border-gray-200 bg-slate-50 p-3">
              {row.title ? <p className="text-sm font-semibold text-gray-900">{row.title}</p> : null}
              <p className="text-sm text-gray-700 whitespace-pre-wrap">{row.body}</p>
              {!row.published ? <p className="mt-1 text-[0.65rem] uppercase text-amber-700">Draft</p> : null}
            </div>
          )) : (
            <p className="mb-3 text-sm text-gray-500">No weekly brief.</p>
          )}

          <p className="mb-1 text-[0.7rem] font-semibold uppercase tracking-wide text-gray-500">Page notes</p>
          {previewReads.pages.length ? previewReads.pages.map((row) => (
            <div key={row.id} className="mb-3 rounded-lg border border-gray-200 p-3">
              <p className="text-xs uppercase text-gray-500">{row.pageId}</p>
              {row.title ? <p className="text-sm font-semibold text-gray-900">{row.title}</p> : null}
              <p className="text-sm text-gray-700 whitespace-pre-wrap">{row.body}</p>
            </div>
          )) : (
            <p className="mb-3 text-sm text-gray-500">No page notes.</p>
          )}

          <p className="mb-1 text-[0.7rem] font-semibold uppercase tracking-wide text-gray-500">Chart notes</p>
          {previewReads.charts.length ? previewReads.charts.map((row) => (
            <div key={row.id} className="mb-3 rounded-lg border border-gray-200 p-3">
              <p className="text-xs text-gray-500">{row.chartId}</p>
              <p className="text-sm text-gray-700 whitespace-pre-wrap">
                {row.title ? `${row.title} — ${row.body}` : row.body}
              </p>
            </div>
          )) : (
            <p className="text-sm text-gray-500">No chart notes.</p>
          )}
        </aside>
      </div>

      {editing ? (
        <div className={ADM_MODAL} role="dialog" aria-modal="true">
          <div className={ADM_MODAL_CARD}>
            <h3 className="mb-3 text-base font-semibold">{editing.id ? 'Edit read' : 'Add read'}</h3>
            <form className={ADM_FORM} onSubmit={save}>
              <label className={ADM_LABEL}>
                Scope
                <select className={ADM_FIELD}
                  value={form.scope}
                  onChange={(event) => setForm((current) => ({ ...current, scope: event.target.value }))}
                >
                  <option value="weekly">Weekly brief</option>
                  <option value="page">Page note</option>
                  <option value="chart">Chart note</option>
                </select>
              </label>
              <label className={ADM_LABEL}>
                Week
                <select className={ADM_FIELD}
                  required
                  value={form.weekKey}
                  onChange={(event) => setForm((current) => ({ ...current, weekKey: event.target.value }))}
                >
                  <option value="">Select week</option>
                  {waves.map((item) => (
                    <option key={item} value={item}>{weekLabel(item)} · {item}</option>
                  )).reverse()}
                </select>
              </label>
              <label className={ADM_LABEL}>
                Category
                <select className={ADM_FIELD}
                  value={form.category}
                  onChange={(event) => setForm((current) => ({ ...current, category: event.target.value, brand: '' }))}
                >
                  {(meta?.categories || []).map((item) => (
                    <option key={item.id} value={item.id}>{item.label}</option>
                  ))}
                </select>
              </label>
              <label className={ADM_LABEL}>
                Brand (optional)
                <select className={ADM_FIELD}
                  value={form.brand}
                  onChange={(event) => setForm((current) => ({ ...current, brand: event.target.value }))}
                >
                  <option value="">All brands</option>
                  {brandOptions.map((name) => (
                    <option key={name} value={name}>{name}</option>
                  ))}
                </select>
              </label>
              {form.scope === 'page' || form.scope === 'chart' ? (
                <label className={ADM_LABEL}>
                  Page
                  <select className={ADM_FIELD}
                    value={form.pageId}
                    onChange={(event) => {
                      const pageId = event.target.value;
                      const charts = meta?.chartsByPage?.[pageId] || [];
                      setForm((current) => ({
                        ...current,
                        pageId,
                        chartId: charts.some((item) => item.id === current.chartId)
                          ? current.chartId
                          : (charts[0]?.id || ''),
                      }));
                    }}
                  >
                    {(meta?.pages || []).map((item) => (
                      <option key={item.id} value={item.id}>{item.label}</option>
                    ))}
                  </select>
                </label>
              ) : null}
              {form.scope === 'chart' ? (
                <label className={ADM_LABEL}>
                  Chart
                  <select className={ADM_FIELD}
                    required
                    value={form.chartId}
                    onChange={(event) => setForm((current) => ({ ...current, chartId: event.target.value }))}
                  >
                    {chartOptions.map((item) => (
                      <option key={item.id} value={item.id}>{item.label}</option>
                    ))}
                  </select>
                </label>
              ) : null}
              <label className={ADM_LABEL}>
                Title (optional)
                <input className={ADM_FIELD}
                  value={form.title}
                  maxLength={160}
                  onChange={(event) => setForm((current) => ({ ...current, title: event.target.value }))}
                />
              </label>
              <label className={ADM_LABEL}>
                Body
                <textarea className={ADM_TEXTAREA}
                  required
                  value={form.body}
                  maxLength={4000}
                  onChange={(event) => setForm((current) => ({ ...current, body: event.target.value }))}
                />
              </label>
              <label className={ADM_LABEL}>
                Sort order
                <input className={ADM_FIELD}
                  type="number"
                  value={form.sortOrder}
                  onChange={(event) => setForm((current) => ({ ...current, sortOrder: event.target.value }))}
                />
              </label>
              <label className={`${ADM_LABEL} items-center grid-cols-none`}>
                <input className={ADM_FIELD}
                  type="checkbox"
                  checked={form.published}
                  onChange={(event) => setForm((current) => ({ ...current, published: event.target.checked }))}
                />
                <span>Published</span>
              </label>
              <div className={`${ADM_ACTIONS} justify-end`}>
                <button type="button" className={ADM_BTN} onClick={() => setEditing(null)}>Cancel</button>
                <button type="submit" className={ADM_BTN_PRIMARY} disabled={busy}>
                  {busy ? 'Saving…' : 'Save'}
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </div>
  );
}
