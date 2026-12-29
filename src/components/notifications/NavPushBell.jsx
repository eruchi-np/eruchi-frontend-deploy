import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, BellOff, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import {
  clearPushPromptDismiss,
  canOpenSurveys,
  isPushConfigured,
  isPushOptedIn,
  isPushPilotEligible,
  requestPushSubscription,
} from '../../utils/pushClient';
import { healthSessionId, trackHealthEvent } from '../../utils/healthEvents';
import { userAPI } from '../../services/api';
import {
  BELL_DARK,
  BELL_LIGHT,
  BELL_WRAP,
  PANEL,
  PANEL_CLOSE,
  PANEL_EMPTY,
  PANEL_ENABLE,
  PANEL_ENABLE_ACTIONS,
  PANEL_ENABLE_COPY,
  PANEL_HEAD,
  PANEL_ITEM,
  PANEL_ITEM_BODY,
  PANEL_ITEM_META,
  PANEL_ITEM_TITLE,
  PANEL_LINK,
  PANEL_LIST,
  PANEL_SECONDARY,
  PANEL_TITLE,
  PROMPT_PRIMARY,
} from './notificationStyles';

function formatWhen(iso) {
  if (!iso) return '';
  try {
    return new Intl.DateTimeFormat(undefined, {
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    }).format(new Date(iso));
  } catch {
    return '';
  }
}

/**
 * Android-only top-bar bell:
 * - Not subscribed → ask to enable push
 * - Subscribed → show survey reminder history
 */
export default function NavPushBell({ light = false }) {
  const navigate = useNavigate();
  const { user, loading } = useAuth();
  const activated = canOpenSurveys(user);
  const rootRef = useRef(null);
  const [ready, setReady] = useState(false);
  const [optedIn, setOptedIn] = useState(false);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [items, setItems] = useState([]);
  const [loadingList, setLoadingList] = useState(false);

  const refreshOptIn = useCallback(async () => {
    if (loading || !activated || !isPushConfigured() || !isPushPilotEligible()) {
      setReady(!loading);
      setOptedIn(false);
      return;
    }
    const opt = await isPushOptedIn();
    setOptedIn(opt);
    setReady(true);
  }, [activated, loading]);

  useEffect(() => {
    refreshOptIn();
  }, [refreshOptIn]);

  useEffect(() => {
    if (!open) return undefined;
    const onDoc = (e) => {
      if (rootRef.current && !rootRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    const onKey = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onDoc);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDoc);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const loadList = useCallback(async () => {
    setLoadingList(true);
    try {
      const res = await userAPI.getNotifications({ limit: 20, skipErrorToast: true });
      const rows = res?.data?.data || res?.data || [];
      setItems(Array.isArray(rows) ? rows : []);
    } catch {
      setItems([]);
    } finally {
      setLoadingList(false);
    }
  }, []);

  useEffect(() => {
    if (open && optedIn) loadList();
  }, [open, optedIn, loadList]);

  if (!activated || !ready || !isPushConfigured() || !isPushPilotEligible()) return null;

  const onBellClick = () => setOpen((v) => !v);

  const onEnable = async () => {
    setBusy(true);
    try {
      clearPushPromptDismiss();
      const result = await requestPushSubscription();
      if (result.ok) {
        trackHealthEvent('push_prompt_accepted', {
          detail: {
            sessionId: healthSessionId(),
            platform: 'android',
            source: 'nav_bell',
          },
        });
        setOptedIn(true);
        toast.success('Notifications enabled');
        loadList();
        return;
      }
      if (result.reason === 'denied' || result.reason === 'declined') {
        toast.error('Permission was not granted');
        return;
      }
      toast.error('Could not enable notifications');
    } finally {
      setBusy(false);
      refreshOptIn();
    }
  };

  const openItem = (href) => {
    setOpen(false);
    navigate(href || '/standalone-surveys');
  };

  return (
    <div className={BELL_WRAP} ref={rootRef}>
      <button
        type="button"
        className={light ? BELL_LIGHT : BELL_DARK}
        aria-label={optedIn ? 'Survey reminders' : 'Enable notifications'}
        aria-expanded={open}
        onClick={onBellClick}
      >
        {optedIn ? <Bell size={20} strokeWidth={2.2} /> : <BellOff size={20} strokeWidth={2.2} />}
      </button>

      {open ? (
        <div className={PANEL} role="dialog" aria-label="Notifications">
          <div className={PANEL_HEAD}>
            <strong className={PANEL_TITLE}>{optedIn ? 'Reminders' : 'Notifications'}</strong>
            <button
              type="button"
              className={PANEL_CLOSE}
              aria-label="Close"
              onClick={() => setOpen(false)}
            >
              <X size={16} />
            </button>
          </div>

          {!optedIn ? (
            <div className={PANEL_ENABLE}>
              <p className={PANEL_ENABLE_COPY}>
                Turn on push to get survey reminders on this phone — even when
                you&apos;re not on the site.
              </p>
              <div className={PANEL_ENABLE_ACTIONS}>
                <button
                  type="button"
                  className={PANEL_SECONDARY}
                  onClick={() => setOpen(false)}
                  disabled={busy}
                >
                  Not now
                </button>
                <button
                  type="button"
                  className={PROMPT_PRIMARY}
                  onClick={onEnable}
                  disabled={busy}
                >
                  {busy ? 'Working…' : 'Enable'}
                </button>
              </div>
              <button
                type="button"
                className={PANEL_LINK}
                onClick={() => {
                  setOpen(false);
                  navigate('/profile#push-notifications');
                }}
              >
                Manage in Profile
              </button>
            </div>
          ) : (
            <div>
              {loadingList ? (
                <p className={PANEL_EMPTY}>Loading…</p>
              ) : items.length === 0 ? (
                <p className={PANEL_EMPTY}>
                  No survey reminders yet. When we send one, it will show up here.
                </p>
              ) : (
                <ul className={PANEL_LIST}>
                  {items.map((item) => (
                    <li key={item.id}>
                      <button
                        type="button"
                        className={PANEL_ITEM}
                        onClick={() => openItem(item.href)}
                      >
                        <span className={PANEL_ITEM_TITLE}>{item.title}</span>
                        <span className={PANEL_ITEM_BODY}>{item.body}</span>
                        <span className={PANEL_ITEM_META}>{formatWhen(item.sentAt)}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>
      ) : null}
    </div>
  );
}
