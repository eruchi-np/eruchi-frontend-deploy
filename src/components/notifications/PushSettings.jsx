import React, { useCallback, useEffect, useState } from 'react';
import { Bell, BellOff } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import {
  clearPushPromptDismiss,
  getPushPermission,
  canOpenSurveys,
  isPushConfigured,
  isPushOptedIn,
  isPushPilotEligible,
  isWebPushSupported,
  optInPush,
  optOutPush,
  requestPushSubscription,
} from '../../utils/pushClient';
import { healthSessionId, trackHealthEvent } from '../../utils/healthEvents';
import { reportPushOptIn } from '../../utils/pushOptIn';
import { PILL_BLUE, PILL_LG, PILL_NAVY } from '../onboarding/onboardingStyles';
import { SETTINGS_GLYPH } from './notificationStyles';

/**
 * Profile push toggle — Android, accounts that can open Surveys.
 * Stays hidden until OneSignal can boot, so a failed init never blank-hides it.
 */
export default function PushSettings() {
  const { user, loading } = useAuth();
  const activated = canOpenSurveys(user);
  const [ready, setReady] = useState(false);
  const [supported, setSupported] = useState(false);
  const [optedIn, setOptedIn] = useState(false);
  const [permission, setPermission] = useState('default');
  const [busy, setBusy] = useState(false);

  const refresh = useCallback(async () => {
    if (loading || !activated || !isPushConfigured() || !isPushPilotEligible()) {
      setReady(!loading);
      setSupported(false);
      return;
    }
    const [sup, opt, perm] = await Promise.all([
      isWebPushSupported(),
      isPushOptedIn(),
      getPushPermission(),
    ]);
    setSupported(sup);
    setOptedIn(opt);
    setPermission(perm);
    setReady(true);
  }, [activated, loading]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  useEffect(() => {
    if (!ready) return;
    if (typeof window === 'undefined') return;
    if (window.location.hash !== '#push-notifications') return;
    const el = document.getElementById('push-notifications');
    if (!el) return;
    requestAnimationFrame(() => {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
  }, [ready]);

  if (!activated || !isPushConfigured() || !isPushPilotEligible() || !ready) return null;

  const unavailable = !supported;
  const blocked = permission === 'denied';

  const onToggle = async () => {
    if (unavailable) {
      toast.error('Push is unavailable in this browser right now');
      return;
    }
    setBusy(true);
    try {
      if (optedIn) {
        const ok = await optOutPush();
        if (ok) {
          setOptedIn(false);
          reportPushOptIn(false);
          toast.success('Notifications turned off');
        } else {
          toast.error('Could not turn off notifications');
        }
        return;
      }

      clearPushPromptDismiss();
      const result =
        permission === 'granted'
          ? await optInPush()
          : await requestPushSubscription();

      if (result.ok) {
        trackHealthEvent('push_prompt_accepted', {
          detail: {
            sessionId: healthSessionId(),
            platform: 'android',
            source: 'profile',
          },
        });
        setOptedIn(true);
        setPermission('granted');
        reportPushOptIn(true);
        toast.success('Notifications enabled');
        return;
      }
      if (result.reason === 'denied' || result.reason === 'declined') {
        setPermission(await getPushPermission());
        toast.error('Permission was not granted');
        return;
      }
      toast.error('Could not enable notifications');
    } finally {
      setBusy(false);
      refresh();
    }
  };

  let help =
    'Get reminders for surveys and rewards.';
  if (unavailable) {
    help = 'Push isn’t available in this browser yet. Open eRuchi in Chrome on Android.';
  } else if (optedIn) {
    help = 'You will get reminders for surveys and rewards.';
  } else if (blocked) {
    help = 'Blocked in browser settings — re-enable there to use push.';
  }

  return (
    <section
      id="push-notifications"
      className="profile-section pb-[48px] pt-[8px]"
      aria-labelledby="push-notifications-title"
    >
      <div className="profile-section-head mb-[22px] flex items-start justify-between gap-[16px]">
        <div className="profile-section-title flex items-start gap-[12px]">
          <div className={SETTINGS_GLYPH} aria-hidden="true">
            {optedIn ? <Bell size={18} /> : <BellOff size={18} />}
          </div>
          <div>
            <h2 id="push-notifications-title" className="m-0 text-[clamp(22px,2.4vw,28px)] font-bold tracking-[-0.03em] text-[#0c1520]">Push notifications</h2>
            <p className="mb-0 mt-[4px] text-[13px] text-[#8a8f96]">{help}</p>
          </div>
        </div>
      </div>

      <div className="profile-section-cta mt-[22px] flex justify-center">
        <button
          type="button"
          className={`${PILL_LG} ${optedIn ? PILL_BLUE : PILL_NAVY}`}
          onClick={onToggle}
          disabled={busy || unavailable || blocked}
        >
          {busy
            ? 'Working…'
            : unavailable
              ? 'Unavailable here'
              : optedIn
                ? 'Turn off notifications'
                : 'Enable notifications'}
        </button>
      </div>
    </section>
  );
}
