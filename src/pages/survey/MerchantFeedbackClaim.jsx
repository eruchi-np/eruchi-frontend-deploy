import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  stashMerchantFeedbackClaim,
  finishMerchantFeedbackClaim,
} from '../../utils/merchantFeedbackClaim';
import { getPostLoginPath } from '../../utils/auth';

/**
 * After login from the guest thanks screen: claim credits then survey-complete
 * (or continue onboarding if the account is still incomplete).
 */
export default function MerchantFeedbackClaim() {
  const { user, loading: authLoading } = useAuth();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [message, setMessage] = useState('Claiming your reward…');

  useEffect(() => {
    if (authLoading) return undefined;
    if (!user) {
      navigate('/login', { replace: true });
      return undefined;
    }

    let cancelled = false;
    const run = async () => {
      const fromQuery = searchParams.get('c');
      if (fromQuery) stashMerchantFeedbackClaim(fromQuery);

      const claimed = await finishMerchantFeedbackClaim(navigate, user);
      if (cancelled || claimed) return;
      navigate(getPostLoginPath(user), { replace: true });
    };

    run().catch(() => {
      if (!cancelled) {
        setMessage('Could not claim this reward.');
        setTimeout(() => navigate(getPostLoginPath(user), { replace: true }), 1500);
      }
    });

    return () => { cancelled = true; };
  }, [authLoading, user, navigate, searchParams]);

  return (
    <div className="min-h-[50vh] flex items-center justify-center px-4">
      <p className="text-sm text-gray-600">{message}</p>
    </div>
  );
}
