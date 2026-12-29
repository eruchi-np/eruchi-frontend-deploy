import React, { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import { brandAPI } from '../../services/api';
import BrandAuthLayout from './BrandAuthLayout';
import {
  AUTH_ACTIONS,
  AUTH_BTN_PRIMARY,
  AUTH_ERROR,
  AUTH_FIELD,
  AUTH_FORM,
  AUTH_INPUT_PW,
  AUTH_LABEL,
  PW_TOGGLE,
  PW_WRAP,
} from './ruchiStyles';

export default function BrandResetPassword() {
  const { resetToken } = useParams();
  const navigate = useNavigate();
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const onSubmit = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      await brandAPI.resetPassword(resetToken, { password }, { skipAuthRedirect: true, skipErrorToast: true });
      navigate('/brand/login', { replace: true });
    } catch (err) {
      const msg = err.response?.data?.message || 'Could not update password';
      if (/expir/i.test(msg)) {
        navigate('/brand/reset-password/expired', { replace: true });
        return;
      }
      setError(msg);
    } finally {
      setBusy(false);
    }
  };

  return (
    <BrandAuthLayout
      title="Choose a new password"
      copy="Pick a new password for your brand dashboard."
      footer={(
        <>
          Back to <Link to="/brand/login">sign in</Link>
        </>
      )}
    >
      <form className={AUTH_FORM} onSubmit={onSubmit}>
        <div className={AUTH_FIELD}>
          <label htmlFor="brand-reset-password" className={AUTH_LABEL}>New password</label>
          <div className={PW_WRAP}>
            <input
              id="brand-reset-password"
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
          <button type="submit" className={`${AUTH_BTN_PRIMARY} w-full`} disabled={busy}>{busy ? 'Saving…' : 'Update password'}</button>
        </div>
      </form>
    </BrandAuthLayout>
  );
}
