import React, { useEffect, useState } from 'react';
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
  ADM_TABLE,
  ADM_TD,
  ADM_TEXTAREA,
  ADM_TH,
  ADM_TOOLBAR,
  ADM_TOOLBAR_H2,
} from './insightsAdminStyles';

const emptyForm = {
  name: '',
  domains: '',
  approvedEmails: '',
  notes: '',
  active: true,
};

const toLines = (text) => String(text || '')
  .split(/[\n,]+/)
  .map((item) => item.trim())
  .filter(Boolean);

export default function InsightsCompanies() {
  const adminAPI = useInsightsApi();
  const [companies, setCompanies] = useState([]);
  const [busy, setBusy] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const load = () => adminAPI.listInsightCompanies({ skipErrorToast: true })
    .then(({ data }) => setCompanies(data.companies || []))
    .catch(() => toast.error('Could not load companies'));

  useEffect(() => { load(); }, []);

  const openCreate = () => {
    setEditing({ id: null });
    setForm(emptyForm);
  };

  const openEdit = (company) => {
    setEditing(company);
    setForm({
      name: company.name || '',
      domains: (company.domains || []).join('\n'),
      approvedEmails: (company.approvedEmails || []).join('\n'),
      notes: company.notes || '',
      active: company.active !== false,
    });
  };

  const save = async (event) => {
    event.preventDefault();
    setBusy(true);
    const payload = {
      name: form.name.trim(),
      domains: toLines(form.domains),
      approvedEmails: toLines(form.approvedEmails).slice(0, 10),
      notes: form.notes,
      active: form.active,
    };
    try {
      if (editing?.id) {
        await adminAPI.updateInsightCompany(editing.id, payload, { skipErrorToast: true });
        toast.success('Company updated');
      } else {
        await adminAPI.createInsightCompany(payload, { skipErrorToast: true });
        toast.success('Company created');
      }
      setEditing(null);
      await load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not save company');
    } finally {
      setBusy(false);
    }
  };

  const remove = async (company) => {
    if (!window.confirm(`Delete ${company.name}? Brands stay, but unlink from this company.`)) return;
    try {
      await adminAPI.deleteInsightCompany(company.id, { skipErrorToast: true });
      toast.success('Company deleted');
      await load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not delete');
    }
  };

  const toggleActive = async (company) => {
    try {
      await adminAPI.updateInsightCompany(company.id, { active: !company.active }, { skipErrorToast: true });
      await load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not update status');
    }
  };

  return (
    <div>
      <div className={ADM_TOOLBAR}>
        <h2 className={ADM_TOOLBAR_H2}>Companies</h2>
        <div className={ADM_ACTIONS}>
          <button type="button" className={ADM_BTN_PRIMARY} onClick={openCreate}>Add company</button>
        </div>
      </div>

      <div className={`${ADM_CARD} overflow-x-auto`}>
        <table className={ADM_TABLE}>
          <thead>
            <tr>
              <th className={ADM_TH}>Name</th>
              <th className={ADM_TH}>Domains</th>
              <th className={ADM_TH}>Approved emails</th>
              <th className={ADM_TH}>Status</th>
              <th className={ADM_TH} />
            </tr>
          </thead>
          <tbody>
            {companies.map((company) => (
              <tr key={company.id}>
                <td className={ADM_TD}>
                  <div className="font-semibold text-gray-900">{company.name}</div>
                  {company.notes ? <div className="mt-1 text-xs text-gray-500">{company.notes}</div> : null}
                </td>
                <td className={`${ADM_TD} text-xs text-gray-600`}>{(company.domains || []).join(', ') || '—'}</td>
                <td className={`${ADM_TD} text-xs text-gray-600`}>{(company.approvedEmails || []).join(', ') || '—'}</td>
                <td className={ADM_TD}>
                  <span className={company.active ? ADM_PILL_ON : ADM_PILL_OFF}>
                    {company.active ? 'Active' : 'Inactive'}
                  </span>
                </td>
                <td className={ADM_TD}>
                  <div className={`${ADM_ACTIONS} justify-end`}>
                    <button type="button" className={ADM_BTN} onClick={() => openEdit(company)}>Edit</button>
                    <button type="button" className={ADM_BTN} onClick={() => toggleActive(company)}>
                      {company.active ? 'Deactivate' : 'Activate'}
                    </button>
                    <button type="button" className={ADM_BTN_DANGER} onClick={() => remove(company)}>Delete</button>
                  </div>
                </td>
              </tr>
            ))}
            {!companies.length ? (
              <tr>
                <td colSpan={5} className={`${ADM_TD} text-sm text-gray-500`}>No companies yet.</td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>

      {editing ? (
        <div className={ADM_MODAL}>
          <div className={ADM_MODAL_CARD}>
            <div className={ADM_TOOLBAR}>
              <h2 className={ADM_TOOLBAR_H2}>{editing.id ? 'Edit company' : 'Add company'}</h2>
              <button type="button" className={ADM_BTN} onClick={() => setEditing(null)}>Close</button>
            </div>
            <form className={ADM_FORM} onSubmit={save}>
              <label className={ADM_LABEL}>
                Name
                <input className={ADM_FIELD} value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} required />
              </label>
              <label className={ADM_LABEL}>
                Domains (one per line, max useful for invite matching)
                <textarea className={ADM_TEXTAREA} value={form.domains} onChange={(e) => setForm((f) => ({ ...f, domains: e.target.value }))} placeholder="acme.com" />
              </label>
              <label className={ADM_LABEL}>
                Approved emails (max 10, one per line)
                <textarea className={ADM_TEXTAREA} value={form.approvedEmails} onChange={(e) => setForm((f) => ({ ...f, approvedEmails: e.target.value }))} placeholder="name@acme.com" />
              </label>
              <label className={ADM_LABEL}>
                Notes
                <textarea className={ADM_TEXTAREA} value={form.notes} onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))} />
              </label>
              <label className={ADM_LABEL_ROW}>
                <input className={ADM_FIELD} type="checkbox" checked={form.active} onChange={(e) => setForm((f) => ({ ...f, active: e.target.checked }))} />
                Active (deactivating also deactivates linked brands)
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
