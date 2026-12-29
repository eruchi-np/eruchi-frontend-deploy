import React, { useEffect, useState } from 'react';
import { Download, X } from 'lucide-react';
import { useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { isStaffAdmin } from '../../utils/adminRoles';
import { isAndroidDevice, isIosDevice, isStandaloneDisplay } from '../../utils/oneSignal';
import { initPush } from '../../utils/pushClient';
import { healthSessionId, trackHealthEvent } from '../../utils/healthEvents';
import {
  evaluatePwaInstallPending,
  setPwaSurfaceActive,
  wasPushSlidedownOpened,
} from '../../utils/promptSurface';
import {
  PROMPT_ACTIONS,
  PROMPT_CARD,
  PROMPT_CLOSE,
  PROMPT_COPY,
  PROMPT_ICON,
  PROMPT_PRIMARY,
  PROMPT_SECONDARY,
  PROMPT_SENTENCE,
  PROMPT_TITLE,
} from './notificationStyles';

const DISMISS_KEY = 'eruchi_pwa_prompt_dismissed_at';
const DISMISS_MS = 14 * 24 * 60 * 60 * 1000;
const SURVEY_COMPLETE_PATH = '/survey-complete';

let deferredInstall = null;
const listeners = new Set();

const publishInstall = (event) => {
  deferredInstall = event;
  listeners.forEach((fn) => fn(event));
};

/** Fires when the browser install offer arrives or is cleared. */
export function onDeferredInstallChange(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    publishInstall(event);
  });
  window.addEventListener('appinstalled', () => {
    publishInstall(null);
  });
}

const wasDismissed = () => {
  try {
    const at = Number(localStorage.getItem(DISMISS_KEY));
    return Number.isFinite(at) && Date.now() - at < DISMISS_MS;
  } catch {
    return false;
  }
};

/** Sync check for OneSignalBridge — install card would own the screen. */
export function isPwaInstallPromptPending({ user, pathname } = {}) {
  return evaluatePwaInstallPending({
    hasDeferredInstall: Boolean(deferredInstall),
    dismissed: wasDismissed(),
    standalone: isStandaloneDisplay(),
    user,
    isStaff: Boolean(user && isStaffAdmin(user.role)),
    profileComplete: Boolean(user?.isProfileComplete),
    pathname,
    surveyCompletePath: SURVEY_COMPLETE_PATH,
    isAndroid: isAndroidDevice(),
    pushSlidedownOpened: wasPushSlidedownOpened(),
  });
}

const rememberDismiss = () => {
  try {
    localStorage.setItem(DISMISS_KEY, String(Date.now()));
  } catch {
    // ignore
  }
};

const platform = () => {
  if (isAndroidDevice()) return 'android';
  if (isIosDevice()) return 'ios';
  return 'desktop';
};

const trackPwa = (event) => {
  const sessionId = healthSessionId();
  trackHealthEvent(event, {
    eventId: `${event}:${sessionId}`,
    detail: { sessionId, platform: platform() },
  });
};

const ANDROID_INSTALL_COPY = 'Improve your eRuchi experience by installing our web-app.';

/**
 * Install card for browsers that offer Add to Home Screen.
 * The worker registers on load so Chrome can offer install during PC1.
 * The card itself stays hidden until PC1 is finished.
 * Survey complete keeps the notification card, so this card stays off that page.
 */
export default function PwaPrompt() {
  const { user, loading } = useAuth();
  const { pathname } = useLocation();
  const [promptEvent, setPromptEvent] = useState(deferredInstall);
  const [hidden, setHidden] = useState(false);
  const [busy, setBusy] = useState(false);
  const [trackedShow, setTrackedShow] = useState(false);

  useEffect(() => {
    initPush();
  }, []);

  useEffect(() => {
    const onChange = (event) => setPromptEvent(event);
    listeners.add(onChange);
    return () => listeners.delete(onChange);
  }, []);

  const pushOwnsThisScreen = pathname === SURVEY_COMPLETE_PATH;
  const visible = Boolean(
    !hidden
    && !loading
    && user
    && user.isProfileComplete
    && !isStaffAdmin(user.role)
    && !isStandaloneDisplay()
    && promptEvent
    && !wasDismissed()
    && !pushOwnsThisScreen
    && !wasPushSlidedownOpened()
  );

  useEffect(() => {
    setPwaSurfaceActive(visible);
    return () => setPwaSurfaceActive(false);
  }, [visible]);

  useEffect(() => {
    if (!visible || trackedShow) return;
    setTrackedShow(true);
    trackPwa('pwa_prompt_shown');
  }, [visible, trackedShow]);

  if (!visible) return null;

  const android = isAndroidDevice();

  const close = () => {
    rememberDismiss();
    setHidden(true);
    trackPwa('pwa_prompt_dismissed');
  };

  const onInstall = async () => {
    if (!promptEvent) return;
    setBusy(true);
    try {
      await promptEvent.prompt();
      const choice = await promptEvent.userChoice;
      publishInstall(null);
      if (choice?.outcome === 'accepted') trackPwa('pwa_prompt_accepted');
      setHidden(true);
    } catch {
      setHidden(true);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className={PROMPT_CARD} role="dialog" aria-labelledby="pwa-prompt-title">
      <button
        type="button"
        className={PROMPT_CLOSE}
        onClick={close}
        aria-label="Dismiss"
      >
        <X size={16} />
      </button>
      <div className={PROMPT_ICON} aria-hidden="true">
        <Download size={22} />
      </div>
      <h2
        id="pwa-prompt-title"
        className={android ? PROMPT_SENTENCE : PROMPT_TITLE}
      >
        {android ? ANDROID_INSTALL_COPY : 'Add eRuchi to your home screen'}
      </h2>
      {!android && (
        <p className={PROMPT_COPY}>Open surveys and rewards from an app icon. You can remove it any time.</p>
      )}
      <div className={PROMPT_ACTIONS}>
        <button
          type="button"
          className={PROMPT_SECONDARY}
          onClick={close}
          disabled={busy}
        >
          {android ? 'Later' : 'Not now'}
        </button>
        <button
          type="button"
          className={PROMPT_PRIMARY}
          onClick={onInstall}
          disabled={busy}
        >
          {busy ? 'Working…' : 'Install'}
        </button>
      </div>
    </div>
  );
}
