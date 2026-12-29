import React, { useState, useEffect } from "react";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { z } from "zod";
import toast from "react-hot-toast";
import { getPostLoginPath, persistAuthSession, rememberReturnPath } from "../../utils/auth";
import {
  stashMerchantFeedbackClaim,
  finishMerchantFeedbackClaim,
} from "../../utils/merchantFeedbackClaim";
import { useAuth } from "../../context/AuthContext";
import { zodResolver } from "@hookform/resolvers/zod";
import axios from "axios";
import { Loader2, Eye, EyeOff } from "lucide-react";
import { businessAPI } from "../../services/api";
import GoogleOAuthHint from "../../components/auth/GoogleOAuthHint";
import GoogleSignInButton from "../../components/auth/GoogleSignInButton";
import AgeGateModal from "../../components/auth/AgeGateModal";
import { consumeAgeGateReminderToken } from "../../utils/ageGate";
import { consumeIncompleteGoogleOAuthAttempt } from "../../utils/googleOAuth";
import { ensureCsrfToken } from "../../utils/csrf";
import { readVisitorId } from "../../utils/healthEvents";
import OnboardingShell from "../../components/onboarding/OnboardingShell";
import { parseStep } from "../../utils/onboardingSchemas";
import { API_BASE_URL } from "../../utils/apiBase";
import {
  AUTH_CARD,
  AUTH_COPY,
  AUTH_TITLE,
  DIVIDER,
  DIVIDER_TEXT,
  ERROR_TEXT,
  FIELD_LABEL,
  PASSWORD_TOGGLE,
  PILL_LG,
  PILL_NAVY,
  PILL_SM,
  TAB_OFF,
  TAB_ON,
  TEXT_LINK,
  fieldInput,
} from "../../components/onboarding/onboardingStyles";

const FORM = "grid gap-[18px]";
const LINKS = "m-0 flex flex-wrap justify-between gap-[8px] pt-[2px] text-[14px]";
const ACTIONS = "mt-[4px] flex flex-wrap gap-[10px]";
const SUBMIT = `${PILL_LG} ${PILL_NAVY} w-full`;

const LOGIN_NETWORK_MESSAGE =
  "Can't reach the login server. Check your connection and try again.";

const loginSchema = z.object({
  username: z
    .string()
    .min(1, "Username or Email is required")
    .max(254, "Username or Email must be less than 254 characters"),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(128, "Password must be 128 characters or fewer"),
});

const businessLoginSchema = z.object({
  email: z.string().trim().email("Enter a valid business email"),
  password: z.string().min(1, "Password is required"),
});

const Login = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const { user, loading: authLoading } = useAuth();
  const [activeTab, setActiveTab] = useState("user");
  const [loginError, setLoginError] = useState("");
  const [googleOAuthHint, setGoogleOAuthHint] = useState(false);
  const [ageGate, setAgeGate] = useState(null);

  useEffect(() => {
    if (location.state?.from) rememberReturnPath(location.state.from);
    const next = searchParams.get("next");
    if (next) rememberReturnPath(next);
  }, [location.state, searchParams]);

  useEffect(() => {
    const oauthError = searchParams.get("error");
    const reminderToken = searchParams.get("rt") || consumeAgeGateReminderToken();
    const bouncedBack = consumeIncompleteGoogleOAuthAttempt();
    if (oauthError === "age_restricted" || reminderToken) {
      setAgeGate({ reminderToken: reminderToken || "" });
      return;
    }
    if (oauthError === "google_auth_failed" || bouncedBack) {
      setGoogleOAuthHint(true);
    } else if (oauthError) {
      setLoginError("Sign-in failed. Please try again.");
    }
  }, [searchParams]);

  useEffect(() => {
    if (localStorage.getItem("is_business") === "true") {
      navigate("/business/scan", { replace: true });
      return;
    }
    // Limited one-tap sessions may open /login to upgrade to full access.
    if (!authLoading && user && !user.limitedSession) {
      navigate(
        getPostLoginPath(user, location.state?.from || searchParams.get("next")),
        { replace: true }
      );
    }
  }, [navigate, user, authLoading, location.state, searchParams]);

  const [isLoading, setIsLoading] = useState(false);
  const [needsVerification, setNeedsVerification] = useState(false);
  const [attemptedEmail, setAttemptedEmail] = useState("");
  const [isResending, setIsResending] = useState(false);
  const [resendError, setResendError] = useState("");

  const [bizEmail, setBizEmail] = useState("");
  const [bizPassword, setBizPassword] = useState("");
  const [bizLoading, setBizLoading] = useState(false);
  const [bizError, setBizError] = useState("");
  const [bizFieldErrors, setBizFieldErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [showBizPassword, setShowBizPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(loginSchema),
    mode: "onBlur",
    reValidateMode: "onBlur",
  });

  const onSubmit = async (data) => {
    setIsLoading(true);
    setNeedsVerification(false);
    setLoginError("");
    setAttemptedEmail(data.username);

    try {
      try {
        await ensureCsrfToken();
      } catch {
        setLoginError(LOGIN_NETWORK_MESSAGE);
        return;
      }

      const visitorId = readVisitorId();
      const response = await axios.post(
        `${API_BASE_URL}/auth/login`,
        {
          email: data.username,
          password: data.password,
          ...(visitorId ? { visitorId } : {}),
        },
        { withCredentials: true }
      );

      const userData = response?.data?.data?.user;

      persistAuthSession(userData);
      toast.success("Login successful!");
      const next = location.state?.from || searchParams.get("next");
      if (typeof next === "string" && next.includes("/mf/claim")) {
        try {
          const claimUrl = new URL(next, window.location.origin);
          const claimToken = claimUrl.searchParams.get("c");
          if (claimToken) stashMerchantFeedbackClaim(claimToken);
        } catch {
          // ignore bad next
        }
      }
      const claimed = await finishMerchantFeedbackClaim(navigate, userData);
      if (!claimed) {
        navigate(getPostLoginPath(userData, next), { replace: true });
      }
    } catch (error) {
      if (!error.response) {
        setLoginError(LOGIN_NETWORK_MESSAGE);
        return;
      }

      if (error.response?.data?.code === "AGE_RESTRICTED") {
        setAgeGate({
          reminderToken: error.response?.data?.data?.reminderToken || "",
        });
        return;
      }

      const errorMessage =
        error.response?.data?.message ||
        error.response?.data?.errors?.[0]?.msg ||
        "Login failed. Please check your email and password.";

      if (errorMessage.includes("verify your email")) {
        setNeedsVerification(true);
      } else {
        setLoginError(errorMessage);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleResend = async () => {
    setIsResending(true);
    setResendError("");
    try {
      await axios.post(`${API_BASE_URL}/auth/resend-verification`, { email: attemptedEmail });
      toast.success("Verification email resent!");
    } catch (error) {
      setResendError(error.response?.data?.message || "Failed to resend verification email.");
    } finally {
      setIsResending(false);
    }
  };

  const handleBusinessLogin = async (e) => {
    e.preventDefault();
    const fieldErrors = parseStep(businessLoginSchema, {
      email: bizEmail,
      password: bizPassword,
    });
    if (Object.keys(fieldErrors).length) {
      setBizFieldErrors(fieldErrors);
      setBizError("");
      return;
    }

    setBizFieldErrors({});
    setBizError("");
    setBizLoading(true);
    try {
      const response = await businessAPI.login(
        { email: bizEmail, password: bizPassword },
        { skipErrorToast: true, skipAuthRedirect: true }
      );

      localStorage.setItem("is_business", "true");
      localStorage.setItem("business_name", response.data.business.name);
      window.dispatchEvent(new Event("authChange"));

      const step = response.data.business.onboardingStep;
      navigate(step && step !== "done" ? "/business/onboarding" : "/business/scan");
    } catch (err) {
      setBizError(
        !err.response
          ? LOGIN_NETWORK_MESSAGE
          : err.response?.data?.message || "Invalid credentials"
      );
    } finally {
      setBizLoading(false);
    }
  };

  return (
    <OnboardingShell>
      {ageGate && (
        <AgeGateModal
          reminderToken={ageGate.reminderToken}
          onClose={() => setAgeGate(null)}
        />
      )}
      <div className={`onboard-card ${AUTH_CARD}`}>
        <div className="flex flex-col gap-[8px]">
          <h1 data-ob="title" className={AUTH_TITLE}>Please sign in to continue</h1>
          <p data-ob="copy" className={AUTH_COPY}>Use your personal account or a business login.</p>
        </div>

        <div className="m-0 flex gap-[8px]">
          <button
            type="button"
            onClick={() => setActiveTab("user")}
            className={activeTab === "user" ? TAB_ON : TAB_OFF}
          >
            Personal
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("business")}
            className={activeTab === "business" ? TAB_ON : TAB_OFF}
          >
            Business
          </button>
        </div>

        {activeTab === "user" && (
          <>
            {googleOAuthHint && <GoogleOAuthHint />}
            <GoogleSignInButton />

            <div className={DIVIDER}>
              <span className={DIVIDER_TEXT}>Or continue with email</span>
            </div>

            <form className={FORM} onSubmit={handleSubmit(onSubmit)}>
              <div data-ob="field">
                <label htmlFor="username" className={FIELD_LABEL}>Username or email</label>
                <input
                  id="username"
                  type="text"
                  placeholder="you@example.com"
                  autoComplete="username"
                  className={fieldInput(Boolean(errors.username))}
                  {...register("username")}
                />
                {errors.username && <p className={ERROR_TEXT}>{errors.username.message}</p>}
              </div>

              <div data-ob="field">
                <label htmlFor="password" className={FIELD_LABEL}>Password</label>
                <div className="relative">
                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Password"
                    autoComplete="current-password"
                    className={fieldInput(Boolean(errors.password), true)}
                    {...register("password")}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className={PASSWORD_TOGGLE}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
                {errors.password && <p className={ERROR_TEXT}>{errors.password.message}</p>}
              </div>

              {loginError && <p className={ERROR_TEXT}>{loginError}</p>}

              {needsVerification && (
                <div className="rounded-[16px] bg-[#fff8e6] px-[16px] py-[14px] text-[#0c1520]">
                  <p className="mb-3">Please verify your email to login.</p>
                  <button
                    type="button"
                    onClick={handleResend}
                    disabled={isResending}
                    className={`${PILL_SM} ${PILL_NAVY}`}
                  >
                    {isResending ? (
                      <span className="inline-flex items-center">
                        <Loader2 className="w-4 h-4 animate-spin mr-2" />
                        Resending...
                      </span>
                    ) : (
                      "Resend Verification Email"
                    )}
                  </button>
                  {resendError && <p className={ERROR_TEXT}>{resendError}</p>}
                </div>
              )}

              <div className={LINKS}>
                <Link to="/reset-password" className={TEXT_LINK}>Forgot password?</Link>
                <Link to="/signup" className={TEXT_LINK}>Don&apos;t have an account?</Link>
              </div>

              <div data-ob="actions" className={ACTIONS}>
                <button
                  type="submit"
                  className={SUBMIT}
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <span className="inline-flex items-center">
                      <Loader2 className="w-4 h-4 animate-spin mr-2" />
                      Loading...
                    </span>
                  ) : (
                    "Login"
                  )}
                </button>
              </div>
            </form>
          </>
        )}

        {activeTab === "business" && (
          <form className={FORM} onSubmit={handleBusinessLogin}>
            <div data-ob="field">
              <label htmlFor="bizEmail" className={FIELD_LABEL}>Business email</label>
              <input
                id="bizEmail"
                type="email"
                placeholder="business@example.com"
                className={fieldInput(Boolean(bizFieldErrors.email))}
                value={bizEmail}
                onChange={(e) => {
                  setBizEmail(e.target.value);
                  setBizFieldErrors((prev) => ({ ...prev, email: "" }));
                }}
              />
              {bizFieldErrors.email && <p className={ERROR_TEXT}>{bizFieldErrors.email}</p>}
            </div>

            <div data-ob="field">
              <label htmlFor="bizPassword" className={FIELD_LABEL}>Password</label>
              <div className="relative">
                <input
                  id="bizPassword"
                  type={showBizPassword ? "text" : "password"}
                  placeholder="Password"
                  className={fieldInput(Boolean(bizFieldErrors.password), true)}
                  value={bizPassword}
                  onChange={(e) => {
                    setBizPassword(e.target.value);
                    setBizFieldErrors((prev) => ({ ...prev, password: "" }));
                  }}
                />
                <button
                  type="button"
                  onClick={() => setShowBizPassword((prev) => !prev)}
                  className={PASSWORD_TOGGLE}
                  aria-label={showBizPassword ? "Hide password" : "Show password"}
                >
                  {showBizPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
              {bizFieldErrors.password && <p className={ERROR_TEXT}>{bizFieldErrors.password}</p>}
            </div>

            {bizError && (
              <p className={ERROR_TEXT}>
                {bizError}
              </p>
            )}

            <div data-ob="actions" className={ACTIONS}>
              <button
                type="submit"
                className={SUBMIT}
                disabled={bizLoading}
              >
                {bizLoading ? (
                  <span className="inline-flex items-center">
                    <Loader2 className="w-4 h-4 animate-spin mr-2" />
                    Loading...
                  </span>
                ) : (
                  "Login"
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </OnboardingShell>
  );
};

export default Login;
