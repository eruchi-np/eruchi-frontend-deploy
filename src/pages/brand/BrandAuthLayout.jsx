import React, { useEffect, useRef } from 'react';
import './ruchiTokens.css';
import RuchiLogo from './RuchiLogo';
import { initRuchiAuthCinema } from './ruchiAuthCinema';
import {
  AUTH_BARS,
  AUTH_FOOT,
  AUTH_FORM_BRAND,
  AUTH_GLOW,
  AUTH_GLOW_ALT,
  AUTH_H1,
  AUTH_H1_SECONDARY,
  AUTH_MAIN,
  AUTH_MOTIF,
  AUTH_PANEL,
  AUTH_ROOT,
  AUTH_SIDE,
  AUTH_SIDE_BRAND,
  AUTH_SIDE_LEDE,
  AUTH_SIDE_LOGO,
  AUTH_SIDE_POINT,
  AUTH_SIDE_POINTS,
  AUTH_SIDE_TITLE,
  AUTH_SIDE_TOP,
  AUTH_SUB,
  LOGO_AUTH_FORM,
  LOGO_AUTH_SIDE,
} from './ruchiStyles';

export default function BrandAuthLayout({
  title,
  copy,
  children,
  footer,
  sideTitle = 'Weekly brand tracking for your category',
  sideCopy = 'Awareness, purchase, usage, and switching — updated every week.',
  sidePoints = null,
  brandOnForm = false,
}) {
  const points = Array.isArray(sidePoints) ? sidePoints : null;
  const sideRef = useRef(null);

  useEffect(() => initRuchiAuthCinema(sideRef.current), []);

  return (
    <div className={`ruchi-insights ${AUTH_ROOT}`}>
      <aside className={AUTH_SIDE} aria-label="Ruchi Insights" ref={sideRef}>
        <div className={AUTH_GLOW} aria-hidden="true" />
        <div className={AUTH_GLOW_ALT} aria-hidden="true" />
        <div className={AUTH_MOTIF} aria-hidden="true">
          {AUTH_BARS.map((bar, index) => (
            <span key={bar} className={bar} data-ri-bar={index + 1} />
          ))}
        </div>
        <div className={AUTH_SIDE_TOP}>
          <div className={AUTH_SIDE_LOGO}>
            <RuchiLogo className={LOGO_AUTH_SIDE} onDark />
          </div>
          <div className={AUTH_SIDE_BRAND}>
            {sideTitle ? <h2 className={AUTH_SIDE_TITLE}>{sideTitle}</h2> : null}
            {sideCopy ? <p className={AUTH_SIDE_LEDE}>{sideCopy}</p> : null}
            {points?.length ? (
              <ul className={AUTH_SIDE_POINTS}>
                {points.map((item) => (
                  <li key={item} className={AUTH_SIDE_POINT}>{item}</li>
                ))}
              </ul>
            ) : null}
          </div>
        </div>
      </aside>
      <main className={AUTH_MAIN}>
        <div className={AUTH_PANEL}>
          {brandOnForm ? (
            <div className={AUTH_FORM_BRAND}>
              <RuchiLogo className={LOGO_AUTH_FORM} />
            </div>
          ) : null}
          {title ? <h1 className={brandOnForm ? AUTH_H1_SECONDARY : AUTH_H1}>{title}</h1> : null}
          {copy ? <p className={AUTH_SUB}>{copy}</p> : null}
          {children}
          {footer ? <p className={AUTH_FOOT}>{footer}</p> : null}
        </div>
      </main>
    </div>
  );
}
