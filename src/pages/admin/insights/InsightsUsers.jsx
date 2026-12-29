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
  ADM_TH,
  ADM_TOOLBAR,
  ADM_TOOLBAR_H2,
} from './insightsAdminStyles';

export default function InsightsUsers() {
  const adminAPI = useInsightsApi();
  const [users, setUsers] = useState([]);
  const [invites, setInvites] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [brands, setBrands] = useState([]);
  const [busy, setBusy] = useState(false);
  const [linkModal, setLinkModal] = useState(null);
  const [editUser, setEditUser] = useState(null);
  const [editForm, setEditForm] = useState({ brand: '', category: 'FB' });
  const [form, setForm] = useState({
    companyId: '',
    email: '',
    brand: '',
    category: 'FB',
    sendEmail: true,
  });

  /** Prefer brands linked to the company; otherwise unlinked catalog brands (not another company's). */
  const companyBrands = useMemo(() => {
    const byCat = brands.filter((item) => !form.category || item.category === form.category);
    const linked = form.companyId
      ? byCat.filter((item) => item.companyId === form.companyId)
      : [];
    if (linked.length) return linked;
    return byCat.filter((item) => !item.companyId);
  }, [brands, form.companyId, form.category]);

  const editBrands = useMemo(() => {
    const companyId = editUser?.companyId || '';
    const byCat = brands.filter((item) => !editForm.category || item.category === editForm.category);
    const linked = companyId
      ? byCat.filter((item) => item.companyId === companyId)
      : [];
    if (linked.length) return linked;
    return byCat.filter((item) => !item.companyId);
  }, [brands, editUser?.companyId, editForm.category]);

  const load = async () => {
    try {
      const [usersRes, invitesRes, companiesRes, brandsRes] = await Promise.all([
        adminAPI.listInsightUsers({ skipErrorToast: true }),
        adminAPI.listInsightInvites({}, { skipErrorToast: true }),
        adminAPI.listInsightCompanies({ skipErrorToast: true }),
        adminAPI.listInsightBrands({}, { skipErrorToast: true }),
      ]);
      setUsers(usersRes.data.users || []);
      setInvites(invitesRes.data.invites || []);
      setCompanies(companiesRes.data.companies || []);
      setBrands(brandsRes.data.brands || []);
    } catch {
      toast.error('Could not load users / invites');
    }
  };

  useEffect(() => { load(); }, []);

  const openAllowlist = () => {
    setForm({
      companyId: companies[0]?.id || '',
      email: '',
      brand: '',
      category: 'FB',
      sendEmail: true,
    });
    setLinkModal({ kind: 'create' });
  };

  const createAllowedUser = async (event) => {
    event.preventDefault();
    if (!form.email.trim()) {
      toast.error('Enter an email');
      return;
    }
    setBusy(true);
    try {
      const { data } = await adminAPI.createInsightUser({
        email: form.email.trim(),
        companyId: form.companyId || undefined,
        brand: form.brand || undefined,
        category: form.brand ? form.category : undefined,
        sendEmail: Boolean(form.sendEmail),
      }, { skipErrorToast: true });
      setLinkModal(null);
      await load();
      if (data.emailed) toast.success('Email allowlisted and notified');
      else if (data.emailError) toast.success('Email allowlisted (notify email failed)');
      else toast.success('Email allowlisted — they can set a password on Create account');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not allowlist email');
    } finally {
      setBusy(false);
    }
  };

  const createReset = async (user) => {
    if (!user.passwordSet) {
      toast.error('They have not set a password yet — share Create account instead');
      return;
    }
    setBusy(true);
    try {
      const { data } = await adminAPI.createResetInvite({
        userId: user.id,
        sendEmail: true,
      }, { skipErrorToast: true });
      setLinkModal({ kind: 'result', url: data.url, label: 'Reset link' });
      await load();
      if (data.emailed) toast.success('Reset link emailed');
      else if (data.emailError) toast.success('Reset link ready (email failed — copy it)');
      else toast.success('Reset link ready');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not create reset link');
    } finally {
      setBusy(false);
    }
  };

  const revoke = async (invite) => {
    try {
      await adminAPI.revokeInsightInvite(invite.id, { skipErrorToast: true });
      toast.success('Invite revoked');
      await load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not revoke');
    }
  };

  const toggleUser = async (user) => {
    try {
      await adminAPI.updateInsightUser(user.id, { active: !user.active }, { skipErrorToast: true });
      await load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not update user');
    }
  };

  const openEditBrand = (user) => {
    setEditUser(user);
    setEditForm({
      brand: user.brand || '',
      category: user.category === 'PC' ? 'PC' : 'FB',
    });
  };

  const saveUserBrand = async (event) => {
    event.preventDefault();
    if (!editUser) return;
    setBusy(true);
    try {
      await adminAPI.updateInsightUser(editUser.id, {
        brand: editForm.brand || '',
        category: editForm.brand ? editForm.category : null,
      }, { skipErrorToast: true });
      toast.success(editForm.brand ? 'Brand assigned' : 'Brand cleared');
      setEditUser(null);
      await load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not update brand');
    } finally {
      setBusy(false);
    }
  };

  const copy = async (url) => {
    try {
      await navigator.clipboard.writeText(url);
      toast.success('Copied');
    } catch {
      toast.error('Could not copy');
    }
  };

  return (
    <div>
      <div className={ADM_TOOLBAR}>
        <h2 className={ADM_TOOLBAR_H2}>Users / invites</h2>
        <div className={ADM_ACTIONS}>
          <button type="button" className={ADM_BTN_PRIMARY} onClick={openAllowlist}>
            Add allowed email
          </button>
        </div>
      </div>

      <div className={`${ADM_CARD} overflow-x-auto mb-4`}>
        <h3 className="mb-3 text-sm font-semibold text-gray-900">Portal users</h3>
        <table className={ADM_TABLE}>
          <thead>
            <tr>
              <th className={ADM_TH}>User</th>
              <th className={ADM_TH}>Brand</th>
              <th className={ADM_TH}>Company</th>
              <th className={ADM_TH}>Status</th>
              <th className={ADM_TH} />
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user.id}>
                <td className={ADM_TD}>
                  <div className="font-semibold text-gray-900">{user.name || '—'}</div>
                  <div className="text-xs text-gray-500">{user.email}</div>
                  {user.title ? <div className="text-xs text-gray-400">{user.title}</div> : null}
                </td>
                <td className={ADM_TD}>
                  <div>{user.brand || 'Unassigned'}</div>
                  <div className="text-xs text-gray-500">{user.categoryLabel || '—'}</div>
                </td>
                <td className={ADM_TD}>{user.companyName || '—'}</td>
                <td className={ADM_TD}>
                  <span className={user.active ? ADM_PILL_ON : ADM_PILL_OFF}>
                    {!user.active ? 'Deactivated' : (user.passwordSet ? 'Active' : 'Pending password')}
                  </span>
                </td>
                <td className={ADM_TD}>
                  <div className={`${ADM_ACTIONS} justify-end`}>
                    <button type="button" className={ADM_BTN} onClick={() => openEditBrand(user)}>
                      Set brand
                    </button>
                    <button type="button" className={ADM_BTN} disabled={busy} onClick={() => createReset(user)}>
                      Reset link
                    </button>
                    <button type="button" className={ADM_BTN} onClick={() => toggleUser(user)}>
                      {user.active ? 'Deactivate' : 'Activate'}
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {!users.length ? (
              <tr>
                <td colSpan={5} className={`${ADM_TD} text-sm text-gray-500`}>No portal users yet.</td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>

      <div className={`${ADM_CARD} overflow-x-auto`}>
        <h3 className="mb-3 text-sm font-semibold text-gray-900">Reset invites</h3>
        <table className={ADM_TABLE}>
          <thead>
            <tr>
              <th className={ADM_TH}>Type</th>
              <th className={ADM_TH}>Company / email</th>
              <th className={ADM_TH}>Brand</th>
              <th className={ADM_TH}>Status</th>
              <th className={ADM_TH}>Expires</th>
              <th className={ADM_TH} />
            </tr>
          </thead>
          <tbody>
            {invites.filter((invite) => invite.type === 'reset').map((invite) => (
              <tr key={invite.id}>
                <td className={`${ADM_TD} capitalize`}>{invite.type}</td>
                <td className={ADM_TD}>
                  <div>{invite.companyName || '—'}</div>
                  <div className="text-xs text-gray-500">{invite.email || '—'}</div>
                </td>
                <td className={ADM_TD}>{invite.brand || '—'}</td>
                <td className={ADM_TD}>
                  <span className={invite.status === 'active' ? ADM_PILL_ON : ADM_PILL_OFF}>
                    {invite.status}
                  </span>
                </td>
                <td className={`${ADM_TD} text-xs text-gray-500`}>
                  {invite.expiresAt ? new Date(invite.expiresAt).toLocaleString() : '—'}
                </td>
                <td className={ADM_TD}>
                  {invite.status === 'active' ? (
                    <button type="button" className={ADM_BTN_DANGER} onClick={() => revoke(invite)}>
                      Revoke
                    </button>
                  ) : null}
                </td>
              </tr>
            ))}
            {!invites.filter((invite) => invite.type === 'reset').length ? (
              <tr>
                <td colSpan={6} className={`${ADM_TD} text-sm text-gray-500`}>No reset invites yet.</td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>

      {linkModal?.kind === 'create' ? (
        <div className={ADM_MODAL}>
          <div className={ADM_MODAL_CARD}>
            <div className={ADM_TOOLBAR}>
              <h2 className={ADM_TOOLBAR_H2}>Add allowed email</h2>
              <button type="button" className={ADM_BTN} onClick={() => setLinkModal(null)}>Close</button>
            </div>
            <p className="mb-3 text-sm text-gray-600">
              They open Create account, enter this email, and set a password.
            </p>
            <form className={ADM_FORM} onSubmit={createAllowedUser}>
              <label className={ADM_LABEL}>
                Email
                <input className={ADM_FIELD}
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                  placeholder="name@company.com"
                  required
                />
              </label>
              <label className={ADM_LABEL}>
                Company (optional)
                <select className={ADM_FIELD}
                  value={form.companyId}
                  onChange={(e) => setForm((f) => ({ ...f, companyId: e.target.value, brand: '' }))}
                >
                  <option value="">None yet</option>
                  {companies.map((company) => (
                    <option key={company.id} value={company.id}>{company.name}</option>
                  ))}
                </select>
              </label>
              <label className={ADM_LABEL}>
                Category
                <select className={ADM_FIELD} value={form.category} onChange={(e) => setForm((f) => ({ ...f, category: e.target.value, brand: '' }))}>
                  <option value="FB">Functional Beverages</option>
                  <option value="PC">Personal Care</option>
                </select>
              </label>
              <label className={ADM_LABEL}>
                Primary brand (optional)
                <select className={ADM_FIELD} value={form.brand} onChange={(e) => setForm((f) => ({ ...f, brand: e.target.value }))}>
                  <option value="">Assign later</option>
                  {companyBrands.map((brand) => (
                    <option key={`${brand.category}-${brand.name}`} value={brand.name}>{brand.name}</option>
                  ))}
                </select>
              </label>
              <label className={`${ADM_LABEL} items-center grid-cols-none`}>
                <input className={ADM_FIELD}
                  type="checkbox"
                  checked={Boolean(form.sendEmail)}
                  onChange={(e) => setForm((f) => ({ ...f, sendEmail: e.target.checked }))}
                />
                <span>Email them the Create account link</span>
              </label>
              <div className={`${ADM_ACTIONS} justify-end`}>
                <button type="button" className={ADM_BTN} onClick={() => setLinkModal(null)}>Cancel</button>
                <button type="submit" className={ADM_BTN_PRIMARY} disabled={busy}>
                  {busy ? 'Saving…' : 'Allowlist email'}
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}

      {linkModal?.kind === 'result' ? (
        <div className={ADM_MODAL}>
          <div className={ADM_MODAL_CARD}>
            <div className={ADM_TOOLBAR}>
              <h2 className={ADM_TOOLBAR_H2}>{linkModal.label}</h2>
              <button type="button" className={ADM_BTN} onClick={() => setLinkModal(null)}>Close</button>
            </div>
            <p className="mb-2 text-sm text-gray-600">Copy and share this one-time link now. It is not shown again.</p>
            <textarea className="w-full rounded-lg border border-gray-200 p-3 text-xs" readOnly rows={4} value={linkModal.url} />
            <div className={`${ADM_ACTIONS} mt-3 justify-end`}>
              <button type="button" className={ADM_BTN_PRIMARY} onClick={() => copy(linkModal.url)}>
                Copy link
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {editUser ? (
        <div className={ADM_MODAL}>
          <div className={ADM_MODAL_CARD}>
            <div className={ADM_TOOLBAR}>
              <h2 className={ADM_TOOLBAR_H2}>Set brand</h2>
              <button type="button" className={ADM_BTN} onClick={() => setEditUser(null)}>Close</button>
            </div>
            <p className="mb-3 text-sm text-gray-600">{editUser.email}</p>
            <form className={ADM_FORM} onSubmit={saveUserBrand}>
              <label className={ADM_LABEL}>
                Category
                <select className={ADM_FIELD}
                  value={editForm.category}
                  onChange={(e) => setEditForm((f) => ({ ...f, category: e.target.value, brand: '' }))}
                >
                  <option value="FB">Functional Beverages</option>
                  <option value="PC">Personal Care</option>
                </select>
              </label>
              <label className={ADM_LABEL}>
                Brand
                <select className={ADM_FIELD}
                  value={editForm.brand}
                  onChange={(e) => setEditForm((f) => ({ ...f, brand: e.target.value }))}
                >
                  <option value="">Unassigned</option>
                  {editBrands.map((brand) => (
                    <option key={`${brand.category}-${brand.name}`} value={brand.name}>{brand.name}</option>
                  ))}
                </select>
              </label>
              <div className={`${ADM_ACTIONS} justify-end`}>
                <button type="button" className={ADM_BTN} onClick={() => setEditUser(null)}>Cancel</button>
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
