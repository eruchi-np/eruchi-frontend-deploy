import React from 'react';
import { LOGO_RAIL } from './ruchiStyles';

/** Swap later by replacing files under `public/brand/`. */
const LOGO_SRC = '/brand/ruchi-insights-logo.png';
const LOGO_ON_DARK_SRC = '/brand/ruchi-insights-logo-on-dark.png';

export default function RuchiLogo({ className = LOGO_RAIL, alt = 'Ruchi Insights', onDark = false }) {
  return (
    <img
      src={onDark ? LOGO_ON_DARK_SRC : LOGO_SRC}
      alt={alt}
      className={className}
      width={240}
      height={80}
      decoding="async"
    />
  );
}
