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
  ADM_LABEL_ROW,
  ADM_MODAL,
  ADM_MODAL_CARD,
  ADM_PILL_OFF,
  ADM_PILL_ON,
  ADM_SWATCH,
  ADM_TABLE,
  ADM_TD,
  ADM_TH,
  ADM_TOOLBAR,
  ADM_TOOLBAR_H2,
} from './insightsAdminStyles';

const CATALOG_COLORS = {
  'Red Bull': '#DB0A40',
  'X-treme': '#6B2D8B',
  'Max Tiger': '#F5A623',
  Monster: '#8BC53F',
  Sting: '#F5C518',
  Dove: '#003591',
  Pantene: '#C9A227',
  Himalaya: '#006B3F',
  "L'Oréal": '#1A1A1A',
  "Pond's": '#E8A0BF',
  Nivea: '#001489',
  Garnier: '#009639',
  Sunsilk: '#7B2D8E',
  'Clinic Plus': '#E31837',
  Mamaearth: '#7CB342',
  Biotique: '#2E7D32',
  Parachute: '#1565C0',
};

const emptyForm = {
  name: '',
  category: 'FB',
  companyId: '',
  logoUrl: '',
  color: '#DB0A40',
  sortOrder: 0,
  active: true,
};

export default function InsightsBrands() {
  const adminAPI = useInsightsApi();
  const [brands, setBrands] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [category, setCategory] = useState('ALL');
  const [busy, setBusy] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const companyName = useMemo(() => {
    const map = new Map(companies.map((item) => [item.id, item.name]));
    return (id) => (id ? map.get(id) || '—' : '—');
  }, [companies]);

  const load = async () => {
    try {
      const [brandRes, companyRes] = await Promise.all([
        adminAPI.listInsightBrands(
          category === 'ALL' ? {} : { category },
          { skipErrorToast: true },
        ),
        adminAPI.listInsightCompanies({ skipErrorToast: true }),
      ]);
      setBrands(brandRes.data.brands || []);
      setCompanies(companyRes.data.companies || []);
    } catch {
      toast.error('Could not load brands');
    }
  };

  useEffect(() => { load(); }, [category]);

  const openCreate = () => {
    setEditing({ id: null });
    setForm({ ...emptyForm, category: category === 'PC' ? 'PC' : 'FB' });
  };

  const openEdit = (brand) => {
    setEditing(brand);
    setForm({
      name: brand.name || '',
      category: brand.category || 'FB',
      companyId: brand.companyId || '',
      logoUrl: brand.logoUrl || '',
      color: brand.color || '#3399ff',
      sortOrder: brand.sortOrder || 0,
      active: brand.active !== false,
    });
  };

  const save = async (event) => {
    event.preventDefault();
    setBusy(true);
    const payload = {
      name: form.name.trim(),
      category: form.category,
      companyId: form.companyId || null,
      logoUrl: form.logoUrl.trim(),
      color: form.color,
      sortOrder: Number(form.sortOrder) || 0,
      active: form.active,
    };
    try {
      if (editing?.id) {
        await adminAPI.updateInsightBrand(editing.id, payload, { skipErrorToast: true });
        toast.success('Brand updated');
      } else {
        await adminAPI.createInsightBrand(payload, { skipErrorToast: true });
        toast.success('Brand created');
      }
      setEditing(null);
      await load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not save brand');
    } finally {
      setBusy(false);
    }
  };

  const remove = async (brand) => {
    if (!window.confirm(`Delete ${brand.name}?`)) return;
    try {
      await adminAPI.deleteInsightBrand(brand.id, { skipErrorToast: true });
      toast.success('Brand deleted');
      await load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not delete');
    }
  };

  const toggleActive = async (brand) => {
    try {
      await adminAPI.updateInsightBrand(brand.id, { active: !brand.active }, { skipErrorToast: true });
      await load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not update status');
    }
  };

  const seed = async () => {
    setBusy(true);
    try {
      const { data } = await adminAPI.seedInsightBrands({ skipErrorToast: true });
      toast.success(`Seeded catalog (${data.upserted || 0} new, ${data.modified || 0} colors refreshed)`);
      setBrands(data.brands || []);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not seed brands');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <div className={ADM_TOOLBAR}>
        <h2 className={ADM_TOOLBAR_H2}>Brands</h2>
        <div className={ADM_ACTIONS}>
          <select
            className="rounded-full border border-gray-200 bg-white px-3 py-2 text-sm"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            <option value="ALL">All categories</option>
            <option value="FB">Functional Beverages</option>
            <option value="PC">Personal Care</option>
          </select>
          <button type="button" className={ADM_BTN} onClick={seed} disabled={busy}>Seed from catalog</button>
          <button type="button" className={ADM_BTN_PRIMARY} onClick={openCreate}>Add brand</button>
        </div>
      </div>

      <div className={`${ADM_CARD} overflow-x-auto`}>
        <table className={ADM_TABLE}>
          <thead>
            <tr>
              <th className={ADM_TH}>Brand</th>
              <th className={ADM_TH}>Category</th>
              <th className={ADM_TH}>Company</th>
              <th className={ADM_TH}>Order</th>
              <th className={ADM_TH}>Status</th>
              <th className={ADM_TH} />
            </tr>
          </thead>
          <tbody>
            {brands.map((brand) => (
              <tr key={brand.id}>
                <td className={ADM_TD}>
                  <div className="flex items-center gap-2 font-semibold text-gray-900">
                    <span className={ADM_SWATCH} style={{ background: brand.color || '#3399ff' }} />
                    {brand.name}
                  </div>
                  {brand.logoUrl ? <div className="mt-1 truncate text-xs text-gray-500">{brand.logoUrl}</div> : null}
                </td>
                <td className={ADM_TD}>{brand.categoryLabel || brand.category}</td>
                <td className={ADM_TD}>{companyName(brand.companyId)}</td>
                <td className={ADM_TD}>{brand.sortOrder}</td>
                <td className={ADM_TD}>
                  <span className={brand.active ? ADM_PILL_ON : ADM_PILL_OFF}>
                    {brand.active ? 'Active' : 'Inactive'}
                  </span>
                </td>
                <td className={ADM_TD}>
                  <div className={`${ADM_ACTIONS} justify-end`}>
                    <button type="button" className={ADM_BTN} onClick={() => openEdit(brand)}>Edit</button>
                    <button type="button" className={ADM_BTN} onClick={() => toggleActive(brand)}>
                      {brand.active ? 'Deactivate' : 'Activate'}
                    </button>
                    <button type="button" className={ADM_BTN_DANGER} onClick={() => remove(brand)}>Delete</button>
                  </div>
                </td>
              </tr>
            ))}
            {!brands.length ? (
              <tr>
                <td colSpan={6} className={`${ADM_TD} text-sm text-gray-500`}>
                  No brands yet. Seed from the live catalog or add one.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>

      {editing ? (
        <div className={ADM_MODAL}>
          <div className={ADM_MODAL_CARD}>
            <div className={ADM_TOOLBAR}>
              <h2 className={ADM_TOOLBAR_H2}>{editing.id ? 'Edit brand' : 'Add brand'}</h2>
              <button type="button" className={ADM_BTN} onClick={() => setEditing(null)}>Close</button>
            </div>
            <form className={ADM_FORM} onSubmit={save}>
              <label className={ADM_LABEL}>
                Name
                <input className={ADM_FIELD}
                  value={form.name}
                  onChange={(e) => {
                    const name = e.target.value;
                    setForm((f) => ({
                      ...f,
                      name,
                      color: CATALOG_COLORS[name] || f.color,
                    }));
                  }}
                  required
                />
              </label>
              <label className={ADM_LABEL}>
                Category
                <select className={ADM_FIELD} value={form.category} onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}>
                  <option value="FB">Functional Beverages</option>
                  <option value="PC">Personal Care</option>
                </select>
              </label>
              <label className={ADM_LABEL}>
                Company
                <select className={ADM_FIELD} value={form.companyId} onChange={(e) => setForm((f) => ({ ...f, companyId: e.target.value }))}>
                  <option value="">Unassigned</option>
                  {companies.map((company) => (
                    <option key={company.id} value={company.id}>{company.name}</option>
                  ))}
                </select>
              </label>
              <label className={ADM_LABEL}>
                Logo URL
                <input className={ADM_FIELD} value={form.logoUrl} onChange={(e) => setForm((f) => ({ ...f, logoUrl: e.target.value }))} placeholder="https://…" />
              </label>
              <label className={ADM_LABEL}>
                Color
                <input className={ADM_FIELD} type="color" value={form.color} onChange={(e) => setForm((f) => ({ ...f, color: e.target.value }))} />
              </label>
              <label className={ADM_LABEL}>
                Sort order
                <input className={ADM_FIELD} type="number" value={form.sortOrder} onChange={(e) => setForm((f) => ({ ...f, sortOrder: e.target.value }))} />
              </label>
              <label className={ADM_LABEL_ROW}>
                <input className={ADM_FIELD} type="checkbox" checked={form.active} onChange={(e) => setForm((f) => ({ ...f, active: e.target.checked }))} />
                Active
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
