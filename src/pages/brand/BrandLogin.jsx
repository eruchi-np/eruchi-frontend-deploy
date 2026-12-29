import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import { brandAPI } from '../../services/api';
import BrandAuthLayout from './BrandAuthLayout';
import BrandGoogleButton from './BrandGoogleButton';
import {
  AUTH_ACTIONS,
  AUTH_BTN_PRIMARY,
  AUTH_FIELD,
  AUTH_FORM,
  AUTH_ERROR,
  AUTH_INPUT,
  AUTH_INPUT_PW,
  AUTH_LABEL,
  AUTH_LINK_FORGOT,
  AUTH_OR,
  PW_TOGGLE,
  PW_WRAP,
} from './ruchiStyles';
import { identifyBrandClient, trackRuchi, RuchiEvents } from './ruchiAnalytics';

export default function BrandLogin() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const finishLogin = (client) => {
    identifyBrandClient(client);
    trackRuchi(RuchiEvents.LOGIN, {
      brand: client?.brand || null,
      category: client?.category || null,
      viewer: Boolean(client?.viewer),
    });
    navigate('/brand/dashboard', { replace: true });
  };

  const onSubmit = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      const { data } = await brandAPI.login({ email, password }, { skipAuthRedirect: true, skipErrorToast: true });
      finishLogin(data?.client);
    } catch (err) {
      trackRuchi(RuchiEvents.ERROR, { where: 'login', message: err.response?.data?.message || 'login_failed' });
      setError(err.response?.data?.message || 'Could not sign in');
    } finally {
      setBusy(false);
    }
  };

  const onGoogle = async (credential) => {
    setBusy(true);
    setError('');
    try {
      const { data } = await brandAPI.googleLogin({ credential }, { skipAuthRedirect: true, skipErrorToast: true });
      finishLogin(data?.client);
    } catch (err) {
      trackRuchi(RuchiEvents.ERROR, { where: 'google_login', message: err.response?.data?.message || 'google_failed' });
      setError(err.response?.data?.message || 'Google sign-in failed');
    } finally {
      setBusy(false);
    }
  };

  return (
    <BrandAuthLayout
      brandOnForm
      title="Sign in"
      copy="Brand clients use email and password. Google is for eRuchi admins only."
      sideTitle="Your category, every week"
      sideCopy="See your brand against peers — awareness, purchase, usage, and switching."
      footer={(
        <>
          Need to set a password? <Link to="/brand/signup">Create an account</Link>
        </>
      )}
    >
      <form className={AUTH_FORM} onSubmit={onSubmit}>
        <div className={AUTH_FIELD}>
          <label htmlFor="brand-email" className={AUTH_LABEL}>Email</label>
          <input
            id="brand-email"
            className={AUTH_INPUT}
            type="email"
            autoComplete="username"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="you@company.com"
            required
          />
        </div>
        <div className={AUTH_FIELD}>
          <label htmlFor="brand-password" className={AUTH_LABEL}>Password</label>
          <div className={PW_WRAP}>
            <input
              id="brand-password"
              className={AUTH_INPUT_PW}
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
            />
            <button
              type="button"
              className={PW_TOGGLE}
              onClick={() => setShowPassword((value) => !value)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
            </button>
          </div>
          <Link to="/brand/forgot-password" className={AUTH_LINK_FORGOT}>
            Forgot password?
          </Link>
        </div>
        {error ? <p className={AUTH_ERROR} role="alert">{error}</p> : null}
        <div className={AUTH_ACTIONS}>
          <button type="submit" className={`${AUTH_BTN_PRIMARY} w-full`} disabled={busy}>
            {busy ? 'Signing in…' : 'Sign in'}
          </button>
        </div>
      </form>

      <div className={AUTH_OR} role="separator">
        <span>or</span>
      </div>

      <BrandGoogleButton onCredential={onGoogle} disabled={busy} />
    </BrandAuthLayout>
  );
}
