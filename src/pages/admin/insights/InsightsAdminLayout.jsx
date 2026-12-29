import React from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { brandAPI } from '../../../services/api';
import { trackRuchi, RuchiEvents } from '../../brand/ruchiAnalytics';
import { InsightsShellProvider, useInsightsShell } from './insightsApiContext.jsx';
import {
  ADM_BTN,
  ADM_LOGOUT,
  ADM_MAIN,
  ADM_NAV,
  ADM_NAV_LINK_ACTIVE,
  ADM_NAV_LINK_IDLE,
  ADM_RAIL,
  ADM_RAIL_BRAND,
  ADM_RAIL_FOOTER,
  ADM_RAIL_H1,
  ADM_RAIL_P,
  ADM_ROOT,
  ADM_SHELL,
  ADM_TOPNAV,
  ADM_TOPNAV_BRAND,
  ADM_TOPNAV_LINKS,
  ADM_TOPNAV_LINK_ACTIVE,
  ADM_TOPNAV_LINK_IDLE,
  ADM_TOPNAV_SPAN,
  ADM_TOPNAV_STRONG,
} from './insightsAdminStyles';

function InsightsAdminChrome() {
  const navigate = useNavigate();
  const { basePath, metricsPath, backTo, backLabel, fullAdminUrl, staffPortal } = useInsightsShell();

  const links = [
    { to: basePath, end: true, label: 'Overview' },
    { to: `${basePath}/companies`, label: 'Companies' },
    { to: `${basePath}/brands`, label: 'Brands' },
    { to: `${basePath}/users`, label: 'Users / invites' },
    { to: `${basePath}/weeks`, label: 'Weeks' },
    { to: `${basePath}/reads`, label: 'Reads CMS' },
    { to: `${basePath}/usage`, label: 'Usage' },
  ];

  const logout = async () => {
    trackRuchi(RuchiEvents.LOGOUT);
    await brandAPI.logout({ skipErrorToast: true, skipAuthRedirect: true });
    navigate('/brand/login', { replace: true });
  };

  return (
    <div className={ADM_ROOT}>
      {staffPortal ? (
        <div className={ADM_TOPNAV}>
          <div className={ADM_TOPNAV_BRAND}>
            <strong className={ADM_TOPNAV_STRONG}>Ruchi Insights</strong>
            <span className={ADM_TOPNAV_SPAN}>CMS</span>
          </div>
          <nav className={ADM_TOPNAV_LINKS} aria-label="Staff portal">
            <NavLink to={basePath} end className={({ isActive }) => (isActive ? ADM_TOPNAV_LINK_ACTIVE : ADM_TOPNAV_LINK_IDLE)}>
              Insights CMS
            </NavLink>
            <NavLink to={metricsPath} className={({ isActive }) => (isActive ? ADM_TOPNAV_LINK_ACTIVE : ADM_TOPNAV_LINK_IDLE)}>
              Metrics
            </NavLink>
            {fullAdminUrl ? (
              <a className={ADM_TOPNAV_LINK_IDLE} href={fullAdminUrl} target="_blank" rel="noreferrer">
                Full eRuchi admin
              </a>
            ) : null}
          </nav>
          <button type="button" className={ADM_BTN} onClick={() => navigate('/brand/account')}>
            Account
          </button>
        </div>
      ) : null}
      <div className={ADM_SHELL}>
        <aside className={ADM_RAIL}>
          <div className={ADM_RAIL_BRAND}>
            <h1 className={ADM_RAIL_H1}>Ruchi Insights</h1>
            <p className={ADM_RAIL_P}>{staffPortal ? 'CMS' : 'Admin'}</p>
          </div>
          <nav className={ADM_NAV} aria-label="Insights admin">
            {links.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={Boolean(link.end)}
                className={({ isActive }) => (isActive ? ADM_NAV_LINK_ACTIVE : ADM_NAV_LINK_IDLE)}
              >
                {link.label}
              </NavLink>
            ))}
          </nav>
          <div className={ADM_RAIL_FOOTER}>
            <button type="button" className={ADM_BTN} onClick={() => navigate(backTo)}>
              {backLabel}
            </button>
            {staffPortal ? (
              <button type="button" className={ADM_LOGOUT} onClick={logout}>
                Logout
              </button>
            ) : null}
          </div>
        </aside>
        <main className={ADM_MAIN}>
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default function InsightsAdminLayout({ shell = null }) {
  if (!shell) {
    return (
      <InsightsShellProvider>
        <InsightsAdminChrome />
      </InsightsShellProvider>
    );
  }
  return (
    <InsightsShellProvider {...shell}>
      <InsightsAdminChrome />
    </InsightsShellProvider>
  );
}
