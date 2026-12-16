import React, { useEffect, useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { businessAPI } from '../../services/api';
import { rememberReturnPath } from '../../utils/auth';

const BusinessProtectedRoute = ({ children }) => {
  const [status, setStatus] = useState('loading'); // 'loading' | 'authed' | 'onboarding' | 'unauthed'
  const location = useLocation();

  useEffect(() => {
    const check = async () => {
      try {
        await businessAPI.getDashboard({ skipAuthRedirect: true, skipErrorToast: true });
        setStatus('authed');
      } catch (err) {
        if (err.response?.data?.code === 'MERCHANT_ONBOARDING') {
          setStatus('onboarding');
          return;
        }
        localStorage.removeItem('is_business');
        localStorage.removeItem('business_name');
        setStatus('unauthed');
      }
    };
    check();
  }, []);

  if (status === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <Loader2 className="w-10 h-10 animate-spin text-gray-400" />
      </div>
    );
  }

  if (status === 'onboarding') {
    return <Navigate to="/business/onboarding" replace />;
  }

  if (status === 'unauthed') {
    rememberReturnPath(location);
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
};

export default BusinessProtectedRoute;
