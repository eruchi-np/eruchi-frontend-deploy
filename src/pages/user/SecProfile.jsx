import React from 'react';
import { useNavigate } from 'react-router-dom';
import SecSurvey from '../../components/sec/SecSurvey';
import OnboardingShell from '../../components/onboarding/OnboardingShell';
import CreditRewardBadge from '../../components/onboarding/CreditRewardBadge';
import { useAuth } from '../../context/AuthContext';
import { goToSurveyComplete } from '../../utils/surveyComplete';

const COPY = {
  first: {
    title: 'About your household',
    body: 'A few quick questions about your home, work and education.',
    credits: 25,
  },
  refresh: {
    title: 'About your household',
    body: 'Check that your household details are still right.',
    credits: 15,
  },
  edit: {
    title: 'About your household',
    body: 'Update your household answers. Edits do not earn credits.',
    credits: 0,
  },
};

const SecProfile = ({ mode = 'first' }) => {
  const navigate = useNavigate();
  const { refreshUser, user } = useAuth();
  const copy = COPY[mode] || COPY.first;

  const done = async (awarded = 0) => {
    if (mode === 'edit') {
      await refreshUser();
      navigate('/edit-profiles', { replace: true });
      return;
    }
    const earned = Number(awarded) || copy.credits || 0;
    if (mode === 'first') {
      // Same Profile-done survey-complete as PC1 / Step 2.
      goToSurveyComplete(navigate, {
        creditsEarned: earned,
        previousStreak: Number(user?.streakCount) || 0,
        streakCount: Number(user?.streakCount) || 0,
        credits: (Number(user?.credits) || 0) + earned,
        streakBonus: 0,
        firstSurvey: true,
        source: 'profile',
      });
      refreshUser();
      return;
    }
    goToSurveyComplete(navigate, {
      creditsEarned: earned,
      previousStreak: Number(user?.streakCount) || 0,
      streakCount: Number(user?.streakCount) || 0,
      credits: (Number(user?.credits) || 0) + earned,
      streakBonus: 0,
      kind: 'normal',
      firstSurvey: false,
      source: 'survey',
    });
    refreshUser();
  };

  return (
    <OnboardingShell footer={false}>
      <div className="onboard-card">
        {copy.credits > 0 ? (
          <div className="onboard-kicker">
            <CreditRewardBadge amount={copy.credits} />
          </div>
        ) : null}
        <h1 className="onboard-title">{copy.title}</h1>
        <p className="onboard-copy">{copy.body}</p>
        <SecSurvey mode={mode} onComplete={done} />
      </div>
    </OnboardingShell>
  );
};

export default SecProfile;
