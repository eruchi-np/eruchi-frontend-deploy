import { ONBOARD_CARD, ONBOARD_KICKER, ONBOARD_COPY, ONBOARD_ERROR, ONBOARD_ACTIONS, ONBOARD_FORM, ONBOARD_LABEL, ONBOARD_INPUT, ONBOARD_INPUT_ERR, TITLE, TAB_ON, TAB_OFF } from "../../components/onboarding/onboardingStyles";
import { HOME_PILL_LG, HOME_PILL_BLUE, HOME_PILL_GHOST, HOME_PILL_NAVY } from "../../components/homepage/homeShellStyles";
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
import { isGoalFlow } from "../../utils/onboardingGate";
import { goToSurveyComplete } from "../../utils/surveyComplete";
import { clearStoredReferralCode, digitsOnly, readStoredReferralCode, storeReferralCode } from "../../utils/referral";

import { API_BASE_URL } from "../../utils/apiBase";

const phoneField = z.string().superRefine((value, ctx) => {
  const message = phoneFormatError(value);
  if (message) ctx.addIssue({ code: z.ZodIssueCode.custom, message });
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
  const goalFlow = isGoalFlow(user);

  const resolver = useCallback(async (values, context, options) => {
    const currentGoal = isGoalFlow(userRef.current);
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
      nationality: user.nationality || "",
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
      // Navigate before refreshUser so ProfileCompletionGuard cannot steal the route.
      goToSurveyComplete(navigate, {
        creditsEarned: BASIC_DETAILS_CREDITS,
        credits: (Number(user?.credits) || 0) + BASIC_DETAILS_CREDITS,
        streakCount: Number(user?.streakCount) || 0,
        previousStreak: Number(user?.streakCount) || 0,
        firstSurvey: true,
        source: "profile",
      });
      refreshUser();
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
      <div className={ONBOARD_CARD}>
        <div className={ONBOARD_KICKER}>
          <CreditRewardBadge amount={BASIC_DETAILS_CREDITS} />
        </div>
        <h1 className={`onboard-title ${TITLE}`}>Just a few more details</h1>
        <p className={ONBOARD_COPY}>
          Add a few more details and we&apos;ll add {BASIC_DETAILS_CREDITS} Ruchi Credits to your
          account.
        </p>

        <form
          className={ONBOARD_FORM}
          onSubmit={handleSubmit(onSubmit, (formErrors) => {
            Object.keys(formErrors).forEach((field) => trackOnboardingError("step2", field));
          })}
        >
          <div className={`onboard-field ${errors.phone ? "is-error" : ""}`}>
            <label className={ONBOARD_LABEL} htmlFor="phone">Phone number</label>
            <Controller
              name="phone"
              control={control}
              render={({ field }) => (
                <input
                  className={errors.phone ? ONBOARD_INPUT_ERR : ONBOARD_INPUT}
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
            {errors.phone && <p className={ONBOARD_ERROR}>{errors.phone.message}</p>}
          </div>

          {goalFlow ? (
            <div className={`onboard-field ${errors.nationality ? "is-error" : ""}`}>
              <label className={ONBOARD_LABEL} htmlFor="nationality">Nationality</label>
              <select className={errors.nationality ? ONBOARD_INPUT_ERR : ONBOARD_INPUT} id="nationality" {...register("nationality")} defaultValue="">
                <option value="">Select nationality</option>
                <option value="Nepali">Nepali</option>
                <option value="Other">Other</option>
              </select>
              {errors.nationality && <p className={ONBOARD_ERROR}>{errors.nationality.message}</p>}
            </div>
          ) : (
            <div className={`onboard-field ${errors.dateOfBirth ? "is-error" : ""}`}>
              <label className={ONBOARD_LABEL} htmlFor="dateOfBirth">Date of birth</label>
              <input className={errors.dateOfBirth ? ONBOARD_INPUT_ERR : ONBOARD_INPUT} id="dateOfBirth" type="date" {...register("dateOfBirth")} />
              {errors.dateOfBirth && <p className={ONBOARD_ERROR}>{errors.dateOfBirth.message}</p>}
            </div>
          )}

          <div className={`onboard-field ${errors.gender ? "is-error" : ""}`}>
            <label className={ONBOARD_LABEL} htmlFor="gender">Gender</label>
            <select className={errors.gender ? ONBOARD_INPUT_ERR : ONBOARD_INPUT} id="gender" {...register("gender")} defaultValue="">
              <option value="" disabled>
                Select gender
              </option>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Other">Other</option>
              <option value="Prefer not to say">Prefer not to say</option>
            </select>
            {errors.gender && <p className={ONBOARD_ERROR}>{errors.gender.message}</p>}
          </div>

          {canEnterReferral && (
            <div className="onboard-referral [&_.onboard-reveal]:mt-0 [&_.onboard-reveal.is-open]:mt-[22px]">
              <div className="onboard-field">
                <label className={ONBOARD_LABEL}>Do you have a referral code?</label>
                <div className="onboard-tabs mb-[8px] flex gap-[8px]" role="group" aria-label="Do you have a referral code?">
                  <button
                    type="button"
                    className={hasReferral === "no" ? `onboard-tab is-on ${TAB_ON}` : `onboard-tab ${TAB_OFF}`}
                    onClick={() => {
                      setHasReferral("no");
                      clearStoredReferralCode();
                    }}
                  >
                    No
                  </button>
                  <button
                    type="button"
                    className={hasReferral === "yes" ? `onboard-tab is-on ${TAB_ON}` : `onboard-tab ${TAB_OFF}`}
                    onClick={() => setHasReferral("yes")}
                  >
                    Yes
                  </button>
                </div>
              </div>
              <FieldReveal open={hasReferral === "yes"}>
                <div className={`onboard-field ${submitError && digitsOnly(referralCode).length !== 6 ? "is-error" : ""}`}>
                  <label className={ONBOARD_LABEL} htmlFor="referralCode">Referral code</label>
                  <input
                    className={submitError && digitsOnly(referralCode).length !== 6 ? ONBOARD_INPUT_ERR : ONBOARD_INPUT}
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
                  <p className="onboard-hint mb-0 mt-[8px] text-[13px] leading-[1.45] text-[#8a8f96]">You get 10 extra credits with this code.</p>
                </div>
              </FieldReveal>
            </div>
          )}

          {submitError && <p className={ONBOARD_ERROR}>{submitError}</p>}

          <div className={ONBOARD_ACTIONS}>
            <button
              type="submit"
              className={`${HOME_PILL_LG} ${HOME_PILL_NAVY}`}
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
