import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import { brandAPI } from '../../services/api';
import BrandAuthLayout from './BrandAuthLayout';
import {
  AUTH_ACTIONS,
  AUTH_BTN_PRIMARY,
  AUTH_ERROR,
  AUTH_FIELD,
  AUTH_FORM,
  AUTH_INPUT,
  AUTH_INPUT_PW,
  AUTH_LABEL,
  PW_TOGGLE,
  PW_WRAP,
} from './ruchiStyles';

export default function BrandSignup() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const onSubmit = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      await brandAPI.signup({ email, password }, { skipAuthRedirect: true, skipErrorToast: true });
      navigate('/brand/dashboard', { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || 'Could not create the account');
    } finally {
      setBusy(false);
    }
  };

  return (
    <BrandAuthLayout
      brandOnForm
      title="Create account"
      copy="Use the email your Insights admin allowlisted, then set your password."
      sideTitle="Join your category dashboard"
      sideCopy="Once your brand is assigned, weekly tracking opens here."
      footer={(
        <>
          Already set a password? <Link to="/brand/login">Sign in</Link>
        </>
      )}
    >
      <form className={AUTH_FORM} onSubmit={onSubmit}>
        <div className={AUTH_FIELD}>
          <label htmlFor="brand-email" className={AUTH_LABEL}>Email</label>
          <input id="brand-email" className={AUTH_INPUT} type="email" autoComplete="username" value={email} onChange={(event) => setEmail(event.target.value)} required />
        </div>
        <div className={AUTH_FIELD}>
          <label htmlFor="brand-password" className={AUTH_LABEL}>Password</label>
          <div className={PW_WRAP}>
            <input
              id="brand-password"
              className={AUTH_INPUT_PW}
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
            />
            <button type="button" className={PW_TOGGLE} onClick={() => setShowPassword((value) => !value)} aria-label={showPassword ? 'Hide password' : 'Show password'}>
              {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
            </button>
          </div>
        </div>
        {error ? <p className={AUTH_ERROR}>{error}</p> : null}
        <div className={AUTH_ACTIONS}>
          <button type="submit" className={`${AUTH_BTN_PRIMARY} w-full`} disabled={busy}>{busy ? 'Saving…' : 'Set password'}</button>
        </div>
      </form>
    </BrandAuthLayout>
  );
}
