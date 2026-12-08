import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { getPostLoginPath } from '../../utils/auth';
import { isGoalFlow } from '../../utils/onboardingGate';

const ProfileCompletionGuard = ({ children }) => {
  const { user, loading } = useAuth?.() || {};

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  }

  // Already complete and still on this route (bookmark / back). Leave the live
  // PC1 → survey-complete handoff to CompleteProfile so this guard does not race it.
  if (user?.isProfileComplete) {
    if (!user.first_survey_completed) {
      return (
        <Navigate
          to="/standalone-surveys"
          replace
          state={{
            scrollToCatalog: true,
            ...(isGoalFlow(user) ? {} : { firstSurveyNudge: true }),
          }}
        />
      );
    }
    return <Navigate to={getPostLoginPath(user)} replace />;
  }

  // Otherwise, allow access to CompleteProfile page
  return children;
};

export default ProfileCompletionGuard;