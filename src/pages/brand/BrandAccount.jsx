import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import { brandAPI } from '../../services/api';
import RuchiLogo from './RuchiLogo';
import { trackRuchi, RuchiEvents } from './ruchiAnalytics';
import './ruchiTokens.css';
import {
  ACCOUNT_BANNER_BAD,
  ACCOUNT_BANNER_OK,
  ACCOUNT_CHIP,
  ACCOUNT_CHIPS,
  ACCOUNT_DD,
  ACCOUNT_DT,
  ACCOUNT_FACTS,
  ACCOUNT_FORM,
  ACCOUNT_H1,
  ACCOUNT_H2,
  ACCOUNT_HEADER,
  ACCOUNT_INPUT,
  ACCOUNT_INPUT_PW,
  ACCOUNT_LABEL,
  ACCOUNT_LEAD,
  ACCOUNT_LOGO,
  ACCOUNT_LOGOUT,
  ACCOUNT_MAIN,
  ACCOUNT_NAV,
  ACCOUNT_NAV_BTN,
  ACCOUNT_NAV_BTN_ACTIVE,
  ACCOUNT_NAV_EXT,
  ACCOUNT_PAGE,
  ACCOUNT_PANEL,
  ACCOUNT_QUICK,
  ACCOUNT_RAIL,
  ACCOUNT_SAVE,
  AUTH_BTN,
  AUTH_BTN_PRIMARY,
  PW_TOGGLE_PLAIN,
  PW_WRAP,
  RAIL_LABEL,
} from './ruchiStyles';

export default function BrandAccount({ client }) {
  const navigate = useNavigate();
  const isStaff = Boolean(client?.viewer);
  const [name, setName] = useState(client?.name || '');
  const [title, setTitle] = useState(client?.title || '');
  const [currentPassword, setCurrentPassword] = useState('');
  const [password, setPassword] = useState('');
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNext, setShowNext] = useState(false);
  const [busy, setBusy] = useState(false);
  const [profileBusy, setProfileBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const logout = async () => {
    trackRuchi(RuchiEvents.LOGOUT);
    await brandAPI.logout({ skipErrorToast: true, skipAuthRedirect: true });
    navigate('/brand/login', { replace: true });
  };

  const onSaveProfile = async (event) => {
    event.preventDefault();
    setProfileBusy(true);
    setError('');
    setMessage('');
    try {
      await brandAPI.updateProfile({ name, title }, { skipAuthRedirect: true, skipErrorToast: true });
      setMessage('Profile updated.');
    } catch (err) {
      setError(err.response?.data?.message || 'Could not update profile');
    } finally {
      setProfileBusy(false);
    }
  };

  const onChangePassword = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError('');
    setMessage('');
    try {
      await brandAPI.changePassword(
        { currentPassword, password },
        { skipAuthRedirect: true, skipErrorToast: true },
      );
      setCurrentPassword('');
      setPassword('');
      setMessage('Password updated.');
    } catch (err) {
      setError(err.response?.data?.message || 'Could not update password');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className={`ruchi-insights ${ACCOUNT_PAGE}`}>
      <aside className={ACCOUNT_RAIL} aria-label="Account navigation">
        <button type="button" className={ACCOUNT_LOGO} onClick={() => navigate('/brand/dashboard')}>
          <RuchiLogo />
        </button>
        <nav className={ACCOUNT_NAV}>
          <button type="button" className={ACCOUNT_NAV_BTN_ACTIVE}>Account</button>
          <button type="button" className={ACCOUNT_NAV_BTN} onClick={() => navigate('/brand/dashboard')}>Dashboard</button>
          {isStaff ? (
            <>
              <button type="button" className={ACCOUNT_NAV_BTN} onClick={() => navigate('/brand/insights')}>Insights CMS</button>
              <button type="button" className={ACCOUNT_NAV_BTN} onClick={() => navigate('/brand/dashboard')}>Metrics</button>
              <a className={ACCOUNT_NAV_EXT} href="https://eruchi.com.np/login" target="_blank" rel="noreferrer">
                Full eRuchi admin
              </a>
            </>
          ) : null}
        </nav>
        <button type="button" className={ACCOUNT_LOGOUT} onClick={logout}>
          Logout
        </button>
      </aside>

      <main className={ACCOUNT_MAIN}>
        <header className={ACCOUNT_HEADER}>
          <div>
            <p className={RAIL_LABEL}>{isStaff ? 'Staff' : 'Brand portal'}</p>
            <h1 className={ACCOUNT_H1}>Account</h1>
            <p className={ACCOUNT_LEAD}>
              {isStaff
                ? 'Read-only metrics and insights access for your eRuchi admin login.'
                : 'Update your profile details and password for this brand login.'}
            </p>
          </div>
          {!isStaff && (client?.brand || client?.categoryLabel) ? (
            <div className={ACCOUNT_CHIPS}>
              {client?.brand ? <span className={ACCOUNT_CHIP}>{client.brand}</span> : null}
              {client?.categoryLabel || client?.category ? (
                <span className={ACCOUNT_CHIP}>{client.categoryLabel || client.category}</span>
              ) : null}
            </div>
          ) : null}
        </header>

        {error ? <p className={ACCOUNT_BANNER_BAD} role="alert">{error}</p> : null}
        {message ? <p className={ACCOUNT_BANNER_OK} role="status">{message}</p> : null}

        <section className={ACCOUNT_PANEL}>
          <h2 className={ACCOUNT_H2}>Signed in as</h2>
          <dl className={ACCOUNT_FACTS}>
            <div>
              <dt className={ACCOUNT_DT}>Email</dt>
              <dd className={ACCOUNT_DD}>{client?.email || '—'}</dd>
            </div>
            {isStaff ? (
              <div>
                <dt className={ACCOUNT_DT}>Access</dt>
                <dd className={ACCOUNT_DD}>Metrics & insights viewer</dd>
              </div>
            ) : (
              <>
                <div>
                  <dt className={ACCOUNT_DT}>Brand</dt>
                  <dd className={ACCOUNT_DD}>{client?.brand || '—'}</dd>
                </div>
                <div>
                  <dt className={ACCOUNT_DT}>Category</dt>
                  <dd className={ACCOUNT_DD}>{client?.categoryLabel || client?.category || '—'}</dd>
                </div>
              </>
            )}
          </dl>
        </section>

        {isStaff ? (
          <section className={ACCOUNT_PANEL}>
            <h2 className={ACCOUNT_H2}>Quick links</h2>
            <div className={ACCOUNT_QUICK}>
              <button type="button" className={AUTH_BTN_PRIMARY} onClick={() => navigate('/brand/dashboard')}>
                Metrics
              </button>
              <button type="button" className={AUTH_BTN} onClick={() => navigate('/brand/insights')}>
                Insights CMS
              </button>
              <a className={AUTH_BTN} href="https://eruchi.com.np/login" target="_blank" rel="noreferrer">
                Full eRuchi admin
              </a>
            </div>
          </section>
        ) : (
          <>
            <section className={ACCOUNT_PANEL}>
              <h2 className={ACCOUNT_H2}>Profile</h2>
              <form className={ACCOUNT_FORM} onSubmit={onSaveProfile}>
                <label className={ACCOUNT_LABEL}>
                  Name
                  <input
                    id="brand-name"
                    className={ACCOUNT_INPUT}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    autoComplete="name"
                    placeholder="Your name"
                  />
                </label>
                <label className={ACCOUNT_LABEL}>
                  Title
                  <input
                    id="brand-title"
                    className={ACCOUNT_INPUT}
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    autoComplete="organization-title"
                    placeholder="e.g. Brand manager"
                  />
                </label>
                <button type="submit" className={ACCOUNT_SAVE} disabled={profileBusy}>
                  {profileBusy ? 'Saving…' : 'Save profile'}
                </button>
              </form>
            </section>

            <section className={ACCOUNT_PANEL}>
              <h2 className={ACCOUNT_H2}>Password</h2>
              <form className={ACCOUNT_FORM} onSubmit={onChangePassword}>
                <label className={ACCOUNT_LABEL}>
                  Current password
                  <div className={PW_WRAP}>
                    <input
                      id="brand-current-password"
                      className={ACCOUNT_INPUT_PW}
                      type={showCurrent ? 'text' : 'password'}
                      autoComplete="current-password"
                      value={currentPassword}
                      onChange={(event) => setCurrentPassword(event.target.value)}
                      required
                    />
                    <button
                      type="button"
                      className={PW_TOGGLE_PLAIN}
                      onClick={() => setShowCurrent((value) => !value)}
                      aria-label={showCurrent ? 'Hide password' : 'Show password'}
                    >
                      {showCurrent ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </div>
                </label>
                <label className={ACCOUNT_LABEL}>
                  New password
                  <div className={PW_WRAP}>
                    <input
                      id="brand-new-password"
                      className={ACCOUNT_INPUT_PW}
                      type={showNext ? 'text' : 'password'}
                      autoComplete="new-password"
                      value={password}
                      onChange={(event) => setPassword(event.target.value)}
                      required
                      minLength={8}
                    />
                    <button
                      type="button"
                      className={PW_TOGGLE_PLAIN}
                      onClick={() => setShowNext((value) => !value)}
                      aria-label={showNext ? 'Hide password' : 'Show password'}
                    >
                      {showNext ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </div>
                </label>
                <button type="submit" className={ACCOUNT_SAVE} disabled={busy}>
                  {busy ? 'Saving…' : 'Update password'}
                </button>
              </form>
            </section>
          </>
        )}
      </main>
    </div>
  );
}
