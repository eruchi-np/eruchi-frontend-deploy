import React from 'react';
import { Link } from 'react-router-dom';
import BrandAuthLayout from './BrandAuthLayout';
import {
  AUTH_ACTIONS,
  AUTH_BTN_PRIMARY,
  AUTH_H1,
  AUTH_MSG,
  AUTH_SUB,
} from './ruchiStyles';

export default function BrandActivateInvalid() {
  return (
    <BrandAuthLayout title={null} copy={null}>
      <div className={AUTH_MSG}>
        <h1 className={`${AUTH_H1} mb-2`}>This invite link no longer works</h1>
        <p className={AUTH_SUB}>
          It may have expired, been revoked, or already used. Ask your company contact for a new invite, or sign in if you already activated.
        </p>
        <div className={`${AUTH_ACTIONS} justify-center`}>
          <Link to="/brand/login" className={`${AUTH_BTN_PRIMARY} w-full`}>Sign in</Link>
        </div>
      </div>
    </BrandAuthLayout>
  );
}
