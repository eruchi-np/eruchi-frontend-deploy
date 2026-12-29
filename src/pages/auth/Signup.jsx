import React, { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import axios from "axios";
import toast from "react-hot-toast";
import { getPostLoginPath, rememberReturnPath } from "../../utils/auth";
import { useAuth } from "../../context/AuthContext";
import { useNavigate, Link, useSearchParams } from "react-router-dom";
import { zodResolver } from "@hookform/resolvers/zod";
import GoogleOAuthHint from "../../components/auth/GoogleOAuthHint";
import GoogleSignInButton from "../../components/auth/GoogleSignInButton";
import { consumeIncompleteGoogleOAuthAttempt } from "../../utils/googleOAuth";
import OnboardingShell from "../../components/onboarding/OnboardingShell";
import FieldReveal from "../../components/onboarding/FieldReveal";
import { readAcquisition } from "../../utils/acquisition";
import { readVisitorId } from "../../utils/healthEvents";
import { digitsOnly, storeReferralCode } from "../../utils/referral";
import { API_BASE_URL } from "../../utils/apiBase";
import { stashMerchantFeedbackClaim, peekMerchantFeedbackClaim } from "../../utils/merchantFeedbackClaim";
import {
  AUTH_CARD,
  AUTH_COPY,
  AUTH_TITLE_SIGNUP,
  COPY_LINKS,
  DIVIDER,
  DIVIDER_TEXT,
  ERROR_TEXT,
  FIELD_LABEL,
  PASSWORD_TOGGLE,
  PILL_LG,
  PILL_NAVY,
  TEXT_LINK,
  fieldInput,
} from "../../components/onboarding/onboardingStyles";

const CHECKBOX = "mt-[2px] h-[18px] w-[18px] shrink-0 cursor-pointer accent-[#0c1520]";
const TERMS_LABEL = `m-0 cursor-pointer text-[14px] font-medium normal-case leading-[1.5] tracking-normal text-[#8a8f96] ${COPY_LINKS}`;

const formSchema = z
  .object({
    firstName: z.string().min(2, "First Name must be at least 2 characters").max(50),
    lastName: z.string().min(2, "Last Name must be at least 2 characters").max(50),
    password: z
      .string()
      .min(8, "Password must be at least 8 characters")
      .max(128, "Password must be 128 characters or fewer")
      .regex(/[A-Za-z]/, "Password must include a letter")
      .regex(/\d/, "Password must include a number"),
    confirmPassword: z.string().min(1, "Confirm Password is required"),
    email: z.string().email("Invalid email address"),
    dateOfBirth: z
      .string()
      .min(1, "Date of birth is required")
      .refine((val) => {
        const birth = new Date(val);
        if (Number.isNaN(birth.getTime())) return false;
        const today = new Date();
        let age = today.getFullYear() - birth.getFullYear();
        const month = today.getMonth() - birth.getMonth();
        if (month < 0 || (month === 0 && today.getDate() < birth.getDate())) age -= 1;
        return age >= 16;
      }, "You must be at least 16 years old"),
    termsAccepted: z.literal(true, {
      errorMap: () => ({ message: "You must accept the terms, conditions, and privacy policy" }),
    }),
    promotionalEmails: z.boolean().optional(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

const Signup = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const codeFromUrl = digitsOnly(searchParams.get("ref"));
  const { user, loading: authLoading } = useAuth();
  const [signupError, setSignupError] = useState("");
  const [googleOAuthHint, setGoogleOAuthHint] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  useEffect(() => {
    if (!authLoading && user) {
      navigate(getPostLoginPath(user), { replace: true });
    }
  }, [authLoading, user, navigate]);

  useEffect(() => {
    const next = searchParams.get("next");
    if (next) rememberReturnPath(next);
    const oauthError = searchParams.get("error");
    const bouncedBack = consumeIncompleteGoogleOAuthAttempt();
    if (oauthError === "google_auth_failed" || bouncedBack) {
      setGoogleOAuthHint(true);
    }
    const mfClaim = searchParams.get("mf_claim");
    if (mfClaim) {
      stashMerchantFeedbackClaim(mfClaim);
      // Google signup returns through this path, which claims the credits
      rememberReturnPath(`/mf/claim?c=${encodeURIComponent(mfClaim)}`);
    }
  }, [searchParams]);

  const [isLoading, setIsLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
  } = useForm({
    resolver: zodResolver(formSchema),
    mode: "onBlur",
    reValidateMode: "onBlur",
    defaultValues: {
      termsAccepted: true,
      promotionalEmails: true,
    },
  });

  const termsAcceptedValue = watch("termsAccepted");
  const emailValue = watch("email") || "";
  const passwordValue = watch("password") || "";
  const confirmPasswordValue = watch("confirmPassword") || "";
  const showPasswords = emailValue.includes("@");
  const showBirthday =
    showPasswords && passwordValue.length > 0 && passwordValue === confirmPasswordValue;

  useEffect(() => {
    if (codeFromUrl.length === 6) storeReferralCode(codeFromUrl);
  }, [codeFromUrl]);

  const onSubmit = async (data) => {
    setIsLoading(true);
    setSignupError("");

    const emailPrefix = data.email.split("@")[0];
    const safeUsername = emailPrefix.replace(/[^a-zA-Z0-9]/g, "").slice(0, 30).padEnd(3, "0");

    try {
      const acquisition = readAcquisition();
      const visitorId = readVisitorId();
      const mfClaimToken = peekMerchantFeedbackClaim()?.claimToken;
      const payload = {
        username: safeUsername,
        email: data.email,
        password: data.password,
        firstName: data.firstName,
        lastName: data.lastName,
        dateOfBirth: data.dateOfBirth,
        promotionalEmails: data.promotionalEmails === true,
        ...(acquisition ? { acquisition } : {}),
        ...(visitorId ? { visitorId } : {}),
        ...(mfClaimToken ? { mfClaimToken } : {}),
      };

      const response = await axios.post(`${API_BASE_URL}/auth/register`, payload);
      const userEmail = response.data.data.user.email;
      toast.success("Registration successful! Please verify your email.");
      navigate(`/email-verification?email=${encodeURIComponent(userEmail)}`);
    } catch (err) {
      const errorData = err.response?.data;
      let errorMessage = "Registration failed. Please try again.";

      if (errorData?.errors) {
        errorMessage = errorData.errors.map((e) => e.msg).join(", ");
      } else if (errorData?.message) {
        errorMessage = errorData.message;
      }

      setSignupError(errorMessage);
      console.error("Signup failed:", err, errorData);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <OnboardingShell>
      <div className={`onboard-card ${AUTH_CARD}`}>
        <div className="flex flex-col gap-[8px]">
          <h1 data-ob="title" className={AUTH_TITLE_SIGNUP}>
            Ready to earn easy <span className="text-[#3399ff]">rewards</span><span className="text-black">?</span>
          </h1>
          <p data-ob="copy" className={AUTH_COPY}>First step is to create your eRuchi account.</p>
        </div>

        {googleOAuthHint && <GoogleOAuthHint />}
        <GoogleSignInButton />
        <div className={DIVIDER}>
          <span className={DIVIDER_TEXT}>Or register with email</span>
        </div>

        <form className="grid gap-0" onSubmit={handleSubmit(onSubmit)}>
          <div className="grid grid-cols-[1fr_1fr] gap-[16px] max-[720px]:grid-cols-[1fr] max-[720px]:gap-[18px]">
            <div data-ob="field">
              <label htmlFor="firstName" className={FIELD_LABEL}>First name</label>
              <input id="firstName" type="text" placeholder="First name" autoComplete="given-name" className={fieldInput(Boolean(errors.firstName))} {...register("firstName")} />
              {errors.firstName && <p className={ERROR_TEXT}>{errors.firstName.message}</p>}
            </div>

            <div data-ob="field">
              <label htmlFor="lastName" className={FIELD_LABEL}>Last name</label>
              <input id="lastName" type="text" placeholder="Last name" autoComplete="family-name" className={fieldInput(Boolean(errors.lastName))} {...register("lastName")} />
              {errors.lastName && <p className={ERROR_TEXT}>{errors.lastName.message}</p>}
            </div>
          </div>

          <div data-ob="field" className="mt-[18px]">
            <label htmlFor="email" className={FIELD_LABEL}>Email address</label>
            <input id="email" type="email" placeholder="you@example.com" autoComplete="email" className={fieldInput(Boolean(errors.email))} {...register("email")} />
            {errors.email && <p className={ERROR_TEXT}>{errors.email.message}</p>}
          </div>

          <FieldReveal open={showPasswords} openClassName="mt-[18px]">
            <div data-ob="field">
              <label htmlFor="password" className={FIELD_LABEL}>Password</label>
              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Password"
                  autoComplete="new-password"
                  tabIndex={showPasswords ? undefined : -1}
                  className={fieldInput(Boolean(errors.password), true)}
                  {...register("password")}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className={PASSWORD_TOGGLE}
                  tabIndex={showPasswords ? undefined : -1}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
              {errors.password && <p className={ERROR_TEXT}>{errors.password.message}</p>}
            </div>

            <div data-ob="field">
              <label htmlFor="confirmPassword" className={FIELD_LABEL}>Confirm password</label>
              <div className="relative">
                <input
                  id="confirmPassword"
                  type={showConfirmPassword ? "text" : "password"}
                  placeholder="Confirm password"
                  autoComplete="new-password"
                  tabIndex={showPasswords ? undefined : -1}
                  className={fieldInput(Boolean(errors.confirmPassword), true)}
                  {...register("confirmPassword")}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword((prev) => !prev)}
                  className={PASSWORD_TOGGLE}
                  tabIndex={showPasswords ? undefined : -1}
                  aria-label={showConfirmPassword ? "Hide password" : "Show password"}
                >
                  {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
              {errors.confirmPassword && <p className={ERROR_TEXT}>{errors.confirmPassword.message}</p>}
            </div>
          </FieldReveal>

          <FieldReveal open={showBirthday} openClassName="mt-[18px]">
            <div data-ob="field">
              <label htmlFor="dateOfBirth" className={FIELD_LABEL}>Date of birth</label>
              <input
                id="dateOfBirth"
                type="date"
                tabIndex={showBirthday ? undefined : -1}
                className={fieldInput(Boolean(errors.dateOfBirth))}
                {...register("dateOfBirth")}
              />
              {errors.dateOfBirth && <p className={ERROR_TEXT}>{errors.dateOfBirth.message}</p>}
            </div>
          </FieldReveal>

          <div className="mt-[18px] flex flex-col gap-[8px]">
            <div className="flex items-start gap-[12px]">
              <input type="checkbox" id="termsAccepted" className={CHECKBOX} {...register("termsAccepted")} />
              <label htmlFor="termsAccepted" className={TERMS_LABEL}>
                I agree to the{" "}
                <Link to="/terms" target="_blank" rel="noopener noreferrer">
                  Terms and Conditions
                </Link>{" "}
                &{" "}
                <Link to="/privacy-policy" target="_blank" rel="noopener noreferrer">
                  Privacy Policy
                </Link>
              </label>
            </div>
            {errors.termsAccepted && <p className={ERROR_TEXT}>{errors.termsAccepted.message}</p>}
            <div className="flex items-start gap-[12px]">
              <input type="checkbox" id="promotionalEmails" className={CHECKBOX} {...register("promotionalEmails")} />
              <label htmlFor="promotionalEmails" className={TERMS_LABEL}>
                I would like to receive promotional messages from eRuchi
              </label>
            </div>
          </div>

          <div className="m-0 mt-[18px] flex flex-wrap justify-between gap-[8px] pt-[2px] text-[14px]">
            <span />
            <Link to="/login" className={TEXT_LINK}>Already have an account?</Link>
          </div>

          {signupError && <p className="mt-[18px] text-[13px] font-medium text-[#e11d48]">{signupError}</p>}

          <div data-ob="actions" className="mt-[22px] flex flex-wrap gap-[10px]">
            <button
              type="submit"
              className={`${PILL_LG} ${PILL_NAVY} w-full`}
              disabled={isLoading || !termsAcceptedValue}
            >
              {isLoading ? (
                <span className="inline-flex items-center">
                  <Loader2 className="w-4 h-4 animate-spin mr-2" />
                  Loading...
                </span>
              ) : (
                "Register"
              )}
            </button>
          </div>
        </form>
      </div>
    </OnboardingShell>
  );
};

export default Signup;
