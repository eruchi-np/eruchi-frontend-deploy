import React, { useState } from "react";
import { Link, useSearchParams, useNavigate } from "react-router-dom";
import axios from "axios";
import toast from "react-hot-toast";
import { Loader2 } from "lucide-react";
import OnboardingShell from "../../components/onboarding/OnboardingShell";
import { COPY_LINKS, PILL_LG, PILL_NAVY, TITLE } from "../../components/onboarding/onboardingStyles";
import { API_BASE_URL } from "../../utils/apiBase";

const EmailVerificationPending = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const email = searchParams.get("email");
  const [isResending, setIsResending] = useState(false);

  if (!email) {
    navigate("/signup");
    return null;
  }

  const handleResend = async () => {
    setIsResending(true);
    try {
      await axios.post(`${API_BASE_URL}/auth/resend-verification`, { email });
      toast.success("Verification email resent successfully!");
    } catch (error) {
      const errorMessage = error.response?.data?.message || "Failed to resend verification email.";
      toast.error(errorMessage);
    } finally {
      setIsResending(false);
    }
  };

  return (
    <OnboardingShell footer={false}>
      <div className="onboard-card bg-white">
        <h1 data-ob="title" className={TITLE}>Verify your email</h1>
        <p data-ob="copy" className={COPY_LINKS}>
          We&apos;ve sent a verification email to <strong>{email}</strong>. Check your inbox (and
          spam folder) and click the link to verify your account.
        </p>
        <div data-ob="actions" className="mt-[12px] flex flex-wrap gap-[10px]">
          <button
            type="button"
            onClick={handleResend}
            disabled={isResending}
            className={`${PILL_LG} ${PILL_NAVY}`}
          >
            {isResending ? (
              <span className="inline-flex items-center">
                <Loader2 className="w-4 h-4 animate-spin mr-2" />
                Resending...
              </span>
            ) : (
              "Resend verification email"
            )}
          </button>
        </div>
        <p className={`mb-0 mt-[24px] ${COPY_LINKS}`}>
          Already verified? <Link to="/login">Login here</Link>
        </p>
      </div>
    </OnboardingShell>
  );
};

export default EmailVerificationPending;
