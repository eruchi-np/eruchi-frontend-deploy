import React, { useState, useEffect, useLayoutEffect, useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { useForm, Controller } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import axios from "axios";
import toast from "react-hot-toast";
import { Loader2 } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import OnboardingShell from "../../components/onboarding/OnboardingShell";
import CreditRewardBadge from "../../components/onboarding/CreditRewardBadge";
import FieldReveal from "../../components/onboarding/FieldReveal";
import { BASIC_DETAILS_CREDITS } from "../../utils/onboardingCredits";
import {
  caretAfterNepalPhoneFormat,
  formatNepalPhone,
  localPhoneDigits,
  phoneDigits,
  phoneFormatError,
} from "../../utils/phoneFormat";
import { trackOnboardingError, trackOnboardingSubmit, trackOnboardingView } from "../../utils/healthEvents";
import { getPostLoginPath } from "../../utils/auth";
import { clearStoredReferralCode, digitsOnly, readStoredReferralCode, storeReferralCode } from "../../utils/referral";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

const schema = z.object({
  phone: z.string().superRefine((value, ctx) => {
    const message = phoneFormatError(value);
    if (message) ctx.addIssue({ code: z.ZodIssueCode.custom, message });
  }),
  dateOfBirth: z
    .string()
    .min(1, "Date of birth is required")
    .refine((val) => {
      const birth = new Date(val);
      if (Number.isNaN(birth.getTime())) return false;
      const today = new Date();
      let age = today.getFullYear() - birth.getFullYear();
      const m = today.getMonth() - birth.getMonth();
      if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) age -= 1;
      return age >= 16;
    }, "You must be at least 16 years old"),
  gender: z
    .string()
    .min(1, "Please select your gender")
    .refine(
      (value) => ["Male", "Female", "Other", "Prefer not to say"].includes(value),
      "Please select your gender"
    ),
});

const genderField = z
  .string()
  .min(1, "Please select your gender")
  .refine(
    (value) => ["Male", "Female", "Other", "Prefer not to say"].includes(value),
    "Please select your gender"
  );

const dateOfBirthField = z
  .string()
  .min(1, "Date of birth is required")
  .refine((val) => {
    const birth = new Date(val);
    if (Number.isNaN(birth.getTime())) return false;
    const today = new Date();
    let age = today.getFullYear() - birth.getFullYear();
    const m = today.getMonth() - birth.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) age -= 1;
    return age >= 16;
  }, "You must be at least 16 years old");

const buildSchema = (goalFlow) =>
  z.object({
    phone: phoneField,
    gender: genderField,
    ...(goalFlow
      ? {
          nationality: z.enum(["Nepali", "Other"], {
            errorMap: () => ({ message: "Please select your nationality" }),
          }),
        }
      : { dateOfBirth: dateOfBirthField }),
  });

const CompleteBasicInfo = () => {
  const { user, refreshUser, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const storedReferral = readStoredReferralCode();
  const [hasReferral, setHasReferral] = useState(storedReferral ? "yes" : "no");
  const [referralCode, setReferralCode] = useState(storedReferral);
  const canEnterReferral = !user?.referralStatus;
  const hydratedUserIdRef = useRef(null);
  const phoneInputRef = useRef(null);
  const phoneCaretRef = useRef(null);
  const userRef = useRef(user);
  userRef.current = user;
  const goalFlow = user?.onboardingFlow === "goal";

  const resolver = useCallback(async (values, context, options) => {
    const currentGoal = userRef.current?.onboardingFlow === "goal";
    return zodResolver(buildSchema(currentGoal))(values, context, options);
  }, []);

  const {
    register,
    handleSubmit,
    control,
    watch,
    formState: { errors },
    reset,
  } = useForm({
    resolver,
    mode: "onBlur",
    reValidateMode: "onBlur",
    defaultValues: {
      phone: formatNepalPhone(user?.phone || ""),
      dateOfBirth: user?.dateOfBirth
        ? new Date(user.dateOfBirth).toISOString().split("T")[0]
        : "",
      nationality: user?.nationality || "",
      gender: user?.gender || "",
    },
  });

  const phoneValue = watch("phone");

  useEffect(() => {
    if (authLoading || !user) return;
    trackOnboardingView("step2");
  }, [authLoading, user?.id]);

  useEffect(() => {
    if (authLoading) return;

    if (!user) {
      hydratedUserIdRef.current = null;
      navigate("/login", { replace: true });
      return;
    }

    if (user.isRegistrationComplete) {
      navigate(getPostLoginPath(user), { replace: true });
    }
  }, [user, authLoading, navigate]);

  useEffect(() => {
    if (authLoading || !user) return;
    const userId = String(user.id || "");
    if (!userId || hydratedUserIdRef.current === userId) return;
    hydratedUserIdRef.current = userId;
    reset({
      phone: formatNepalPhone(user.phone || ""),
      dateOfBirth: user.dateOfBirth
        ? new Date(user.dateOfBirth).toISOString().split("T")[0]
        : "",
      gender: user.gender || "",
    });
  }, [user, authLoading, reset]);

  useLayoutEffect(() => {
    const input = phoneInputRef.current;
    const caret = phoneCaretRef.current;
    if (!input || caret == null || document.activeElement !== input) return;
    input.setSelectionRange(caret, caret);
    phoneCaretRef.current = null;
  }, [phoneValue]);

  const onSubmit = async (data) => {
    setSubmitting(true);
    setSubmitError("");

    if (!user) {
      setSubmitError("Authentication required. Redirecting to login...");
      navigate("/login", { replace: true });
      setSubmitting(false);
      return;
    }

    const enteredCode = digitsOnly(referralCode);
    if (canEnterReferral && hasReferral === "yes" && enteredCode.length !== 6) {
      setSubmitError("Enter the 6-digit referral code.");
      setSubmitting(false);
      return;
    }

    try {
      await axios.put(
        `${API_BASE_URL}/users/me/basic-profile`,
        {
          phone: localPhoneDigits(data.phone),
          ...(goalFlow
            ? { nationality: data.nationality }
            : { dateOfBirth: data.dateOfBirth }),
          gender: data.gender,
          ...(canEnterReferral && hasReferral === "yes" ? { referralCode: enteredCode } : {}),
        },
        { withCredentials: true }
      );
      clearStoredReferralCode();

      toast.success(`Saved — ${BASIC_DETAILS_CREDITS} Ruchi Credits added.`);
      trackOnboardingSubmit("step2");
      await refreshUser();
      navigate(goalFlow ? "/standalone-surveys" : "/complete-profile", { replace: true });
    } catch (err) {
      console.error("[ERROR] Failed to update basic profile:", err);

      if (err.response?.status === 401) {
        setSubmitError("Session expired. Please log in again.");
        localStorage.removeItem("access_token");
        localStorage.removeItem("auth_method");
        navigate("/login", { replace: true });
      } else {
        setSubmitError(
          err.response?.data?.message ||
            err.response?.data?.errors?.[0]?.msg ||
            "Could not save your information. Please try again."
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (authLoading) {
    return (
      <OnboardingShell footer={false}>
        <div className="min-h-[40vh] flex items-center justify-center">
          <Loader2 className="w-10 h-10 animate-spin text-[var(--navy)]" />
        </div>
      </OnboardingShell>
    );
  }

  return (
    <OnboardingShell footer={false}>
      <div className="onboard-card">
        <div className="onboard-kicker">
          <CreditRewardBadge amount={BASIC_DETAILS_CREDITS} />
        </div>
        <h1 className="onboard-title">Just a few more details</h1>
        <p className="onboard-copy">
          Add a few more details and we&apos;ll add {BASIC_DETAILS_CREDITS} Ruchi Credits to your
          account.
        </p>

        <form
          className="onboard-form"
          onSubmit={handleSubmit(onSubmit, (formErrors) => {
            Object.keys(formErrors).forEach((field) => trackOnboardingError("step2", field));
          })}
        >
          <div className={`onboard-field ${errors.phone ? "is-error" : ""}`}>
            <label htmlFor="phone">Phone number</label>
            <Controller
              name="phone"
              control={control}
              render={({ field }) => (
                <input
                  id="phone"
                  type="tel"
                  inputMode="tel"
                  autoComplete="off"
                  autoCorrect="off"
                  spellCheck={false}
                  placeholder="98XXXXXXXX"
                  value={field.value}
                  onChange={(event) => {
                    const input = event.target;
                    const caret = input.selectionStart ?? input.value.length;
                    const digitsBefore = phoneDigits(input.value.slice(0, caret)).length;
                    const next = formatNepalPhone(input.value);
                    phoneCaretRef.current = caretAfterNepalPhoneFormat(next, digitsBefore);
                    field.onChange(next);
                  }}
                  onBlur={field.onBlur}
                  name={field.name}
                  ref={(element) => {
                    phoneInputRef.current = element;
                    field.ref(element);
                  }}
                />
              )}
            />
            {errors.phone && <p className="onboard-error">{errors.phone.message}</p>}
          </div>

          {goalFlow ? (
            <div className={`onboard-field ${errors.nationality ? "is-error" : ""}`}>
              <label htmlFor="nationality">Nationality</label>
              <select id="nationality" {...register("nationality")} defaultValue="">
                <option value="">Select nationality</option>
                <option value="Nepali">Nepali</option>
                <option value="Other">Other</option>
              </select>
              {errors.nationality && <p className="onboard-error">{errors.nationality.message}</p>}
            </div>
          ) : (
            <div className={`onboard-field ${errors.dateOfBirth ? "is-error" : ""}`}>
              <label htmlFor="dateOfBirth">Date of birth</label>
              <input id="dateOfBirth" type="date" {...register("dateOfBirth")} />
              {errors.dateOfBirth && <p className="onboard-error">{errors.dateOfBirth.message}</p>}
            </div>
          )}

          <div className={`onboard-field ${errors.gender ? "is-error" : ""}`}>
            <label htmlFor="gender">Gender</label>
            <select id="gender" {...register("gender")} defaultValue="">
              <option value="" disabled>
                Select gender
              </option>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Other">Other</option>
              <option value="Prefer not to say">Prefer not to say</option>
            </select>
            {errors.gender && <p className="onboard-error">{errors.gender.message}</p>}
          </div>

          {canEnterReferral && (
            <div className="onboard-referral">
              <div className="onboard-field">
                <label>Do you have a referral code?</label>
                <div className="onboard-tabs" role="group" aria-label="Do you have a referral code?">
                  <button
                    type="button"
                    className={`onboard-tab ${hasReferral === "no" ? "is-on" : ""}`}
                    onClick={() => {
                      setHasReferral("no");
                      clearStoredReferralCode();
                    }}
                  >
                    No
                  </button>
                  <button
                    type="button"
                    className={`onboard-tab ${hasReferral === "yes" ? "is-on" : ""}`}
                    onClick={() => setHasReferral("yes")}
                  >
                    Yes
                  </button>
                </div>
              </div>
              <FieldReveal open={hasReferral === "yes"}>
                <div className={`onboard-field ${submitError && digitsOnly(referralCode).length !== 6 ? "is-error" : ""}`}>
                  <label htmlFor="referralCode">Referral code</label>
                  <input
                    id="referralCode"
                    type="text"
                    inputMode="numeric"
                    autoComplete="off"
                    maxLength={6}
                    placeholder="6-digit code"
                    tabIndex={hasReferral === "yes" ? undefined : -1}
                    value={referralCode}
                    onChange={(event) => {
                      const next = digitsOnly(event.target.value);
                      setReferralCode(next);
                      storeReferralCode(next);
                    }}
                  />
                  <p className="onboard-hint">You get 10 extra credits with this code.</p>
                </div>
              </FieldReveal>
            </div>
          )}

          {submitError && <p className="onboard-error">{submitError}</p>}

          <div className="onboard-actions">
            <button
              type="submit"
              className="home-pill home-pill-lg home-pill-navy"
              disabled={submitting}
            >
              {submitting ? (
                <span className="inline-flex items-center">
                  <Loader2 className="w-4 h-4 animate-spin mr-2" />
                  Saving...
                </span>
              ) : (
                "Save & Continue"
              )}
            </button>
          </div>
        </form>
      </div>
    </OnboardingShell>
  );
};

export default CompleteBasicInfo;
