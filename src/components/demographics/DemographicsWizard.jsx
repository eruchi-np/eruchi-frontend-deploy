import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import useDemographics, { clearDemographicsDraft } from "../../hooks/useDemographics";
import Stepper, { Step } from "../layout/Stepper";
import AboutYou from "./steps/SamplerProfile";
import AddressInfo from "./steps/AddressInfo";
import HouseholdDurables from "./steps/HouseholdDurables";
import { userAPI } from "../../services/api";
import toast from "react-hot-toast";
import { demographicsStepSchema, parseStep } from "../../utils/onboardingSchemas";
import { REFRESH_STORAGE_KEY, loadDraft } from "../../utils/demographicsDraft";
import { hasSavedValue, valuesMatch } from "./ConfirmSame";
import { trackOnboardingError, trackOnboardingSubmit, trackOnboardingView } from "../../utils/healthEvents";
import { PROFILE_COMPLETION_1_CREDITS } from "../../utils/onboardingCredits";
import { useAuth } from "../../context/AuthContext";
import { ONBOARD_CARD, ONBOARD_KICKER, ONBOARD_COPY, ONBOARD_STEP_COPY, ONBOARD_STEP_H2, ONBOARD_ERROR, ONBOARD_ACTIONS, ONBOARD_FORM, ONBOARD_LABEL, ONBOARD_INPUT, ONBOARD_INPUT_ERR, ONBOARD_STEP_META, ONBOARD_PROGRESS, ONBOARD_PILLS, ONBOARD_PILL_OFF, ONBOARD_PILL_ON, ONBOARD_CHECK_OFF, ONBOARD_CHECK_ON, ONBOARD_FOLLOWUP, TITLE, TAB_ON, TAB_OFF } from "../onboarding/onboardingStyles";
import { HOME_PILL, HOME_PILL_SM, HOME_PILL_LG, HOME_PILL_LIME, HOME_PILL_BLUE, HOME_PILL_GHOST, HOME_PILL_NAVY } from "../homepage/homeShellStyles";

const headingVariants = {
  enter: (dir) => ({
    x: dir >= 0 ? "100%" : "-100%",
    opacity: 0,
  }),
  center: {
    x: "0%",
    opacity: 1,
  },
  exit: (dir) => ({
    x: dir >= 0 ? "-100%" : "100%",
    opacity: 0,
  }),
};

const registrationHeadings = {
  1: {
    title: "Complete your profile",
    body: `Tell us more about you — earn ${PROFILE_COMPLETION_1_CREDITS} Ruchi Credits, and we'll match you to more relevant surveys.`,
  },
  2: {
    title: "Almost there",
    body: "This helps us personalize your experience.",
  },
  3: {
    title: "Final step!",
    body: `Ready to start getting exclusive discounts? Complete this step and earn ${PROFILE_COMPLETION_1_CREDITS} Ruchi Credits!`,
  },
};

function HeadingSlide({ step, direction, onHeight, play }) {
  const ref = useRef(null);
  const copy = registrationHeadings[step] || registrationHeadings[1];

  useLayoutEffect(() => {
    if (ref.current) onHeight(ref.current.offsetHeight);
  }, [onHeight, step]);

  return (
    <motion.div
      ref={ref}
      custom={direction}
      variants={headingVariants}
      initial={play ? "enter" : false}
      animate="center"
      exit="exit"
      transition={{ duration: 0.4, ease: "easeInOut" }}
      style={{ position: "absolute", left: 0, right: 0, top: 0 }}
    >
      <h1 className={`onboard-title ${TITLE}`}>{copy.title}</h1>
      <p className={ONBOARD_COPY}>{copy.body}</p>
    </motion.div>
  );
}

function RegistrationHeading({ step, direction }) {
  const [height, setHeight] = useState(0);
  const played = useRef(false);
  const play = played.current;

  useEffect(() => {
    played.current = true;
  }, []);

  return (
    <motion.div
      className="onboard-lead-clip relative overflow-hidden"
      animate={{ height }}
      transition={play ? { type: "spring", duration: 0.4, bounce: 0 } : { duration: 0 }}
    >
      <AnimatePresence initial={false} mode="sync" custom={direction}>
        <HeadingSlide key={step} step={step} direction={direction} onHeight={setHeight} play={play} />
      </AnimatePresence>
    </motion.div>
  );
}

const DemographicsWizard = ({ onComplete, mode = "registration" }) => {
  const { user } = useAuth();
  const isRefresh = mode === "refresh";
  const storageKey = isRefresh ? REFRESH_STORAGE_KEY : undefined;
  const { formData, updateFormData, replaceFormData, errors: hookErrors, currentStep, goToStep } =
    useDemographics({ storageKey });
  const [localErrors, setLocalErrors] = useState({});
  const [submitError, setSubmitError] = useState("");
  const [errorTick, setErrorTick] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [saved, setSaved] = useState(null);
  const [confirmed, setConfirmed] = useState({});
  const [seedState, setSeedState] = useState(isRefresh ? "loading" : "ready");
  const submittingRef = useRef(false);
  const errorRef = useRef(null);

  const fieldsByStep = {
    1: ["firstLanguage", "education", "maritalStatus", "occupation"],
    2: ["municipality", "wardNumber"],
    3: ["durableGoods", "mainHouseholdEarner", "earnerEducation"],
  };

  const stepLabels = ["About You", "Address", "Household & Durables"];
  const stepRef = useRef(currentStep);
  const [slideDirection, setSlideDirection] = useState(0);
  const handleStepChange = (step) => {
    setSlideDirection(step > stepRef.current ? 1 : -1);
    stepRef.current = step;
    goToStep(step);
  };

  useEffect(() => {
    trackOnboardingView("pc1");
  }, []);

  useEffect(() => {
    if (!isRefresh) return undefined;
    let cancel = false;
    userAPI.getProfile({ skipErrorToast: true }).then((res) => {
      if (cancel) return;
      const profile = res.data?.data?.user || {};
      const seeded = {
        firstLanguage: profile.firstLanguage === undefined ? "" : profile.firstLanguage,
        education: profile.educationLevel || "",
        maritalStatus: profile.maritalStatus || "",
        occupation: profile.occupation || "",
        municipality: profile.address?.municipality || "",
        wardNumber: profile.address?.wardNumber ? String(profile.address.wardNumber) : "",
        durableGoods: profile.householdDurables || [],
        mainHouseholdEarner: profile.mainIncomeSource || "",
        earnerEducation: profile.mainIncomeSourceEducation || "",
      };
      setSaved(seeded);
      if (!loadDraft(storageKey)) replaceFormData(seeded);
      setSeedState("ready");
    }).catch(() => {
      if (!cancel) setSeedState("ready");
    });
    return () => {
      cancel = true;
    };
  }, [isRefresh]);

  const checkStepValidation = (step) => {
    const schema = demographicsStepSchema[step];
    if (!schema) return true;

    const nextErrors = parseStep(schema, {
      ...formData,
      durableGoods: formData.durableGoods || [],
    });
    setLocalErrors(nextErrors);
    Object.keys(nextErrors).forEach((field) => trackOnboardingError("pc1", field));
    return Object.keys(nextErrors).length === 0;
  };

  const clearFieldError = (field) => {
    setLocalErrors((prev) => (prev[field] ? { ...prev, [field]: "" } : prev));
  };

  const fieldStillNeedsConfirm = (field) => {
    if (field === "earnerEducation" && (!formData.mainHouseholdEarner || formData.mainHouseholdEarner === "Me")) {
      return false;
    }
    if (!saved || !hasSavedValue(saved[field])) return false;
    if (!valuesMatch(saved[field], formData[field])) return false;
    return !confirmed[field];
  };

  const unconfirmedOnStep = (step) =>
    (fieldsByStep[step] || []).filter(fieldStillNeedsConfirm);

  const handleFieldChange = (field, value) => {
    clearFieldError(field);
    setSubmitError("");
    setConfirmed((prev) => ({ ...prev, [field]: false }));
    updateFormData(field, value);
  };

  const confirmField = (field) => {
    setSubmitError("");
    clearFieldError(field);
    setConfirmed((prev) => ({ ...prev, [field]: true }));
  };

  const revealError = (message) => {
    setSubmitError(message);
    setErrorTick((tick) => tick + 1);
  };

  useEffect(() => {
    if (!submitError) return;
    errorRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [submitError, errorTick]);

  const handleComplete = async () => {
    if (submittingRef.current) return;
    if (!checkStepValidation(3)) {
      revealError("Update the answers marked on this step.");
      return;
    }
    const pending = [1, 2, 3].flatMap(unconfirmedOnStep);
    if (pending.length) {
      setLocalErrors((prev) => {
        const next = { ...prev };
        pending.forEach((field) => {
          next[field] = "Confirm same or update this answer.";
        });
        return next;
      });
      revealError("Confirm same or update each answer before you submit.");
      return;
    }
    submittingRef.current = true;
    setSubmitting(true);
    setSubmitError("");

    const payload = {
      // null = "Other" (allowed by backend enum); don't coerce to ""
      firstLanguage:
        formData.firstLanguage === null
          ? null
          : String(formData.firstLanguage || "").trim(),
      educationLevel: (formData.education || "").trim(),
      maritalStatus: (formData.maritalStatus || "").trim(),
      occupation: (formData.occupation || "").trim(),
      nationality: user?.nationality || "Nepali",

      address: {
        municipality: formData.municipality,
        wardNumber: parseInt(formData.wardNumber, 10),
      },

      householdDurables: formData.durableGoods || [],
      mainIncomeSource: (formData.mainHouseholdEarner || "").trim(),
      mainIncomeSourceEducation: formData.earnerEducation ? formData.earnerEducation.trim() : null,
      ...(isRefresh ? { profileSurvey: true } : {}),
    };

    let saved = false;
    try {
      const response = await userAPI.updateDemographics(payload, { skipErrorToast: true });

      if (response.data.success) {
        const awarded = Number(response.data.creditsAwarded) || 0;
        toast.success(
          isRefresh
            ? awarded
              ? `${awarded} Ruchi Credits added. One more short survey.`
              : "Saved. One more short survey."
            : "Saved. A few last questions."
        );
        clearDemographicsDraft(storageKey);
        trackOnboardingSubmit("pc1");
        saved = true;
        onComplete(awarded);
      } else {
        revealError(response.data.message || "Failed to save profile. Please try again.");
      }
    } catch (error) {
      console.error("Error:", error.response?.data);
      const data = error.response?.data;
      revealError(
        data?.message ||
          data?.errors?.[0]?.msg ||
          data?.errors?.[0]?.message ||
          (!error.response
            ? "Network error. Check your connection."
            : "Failed to save profile. Please try again.")
      );
    } finally {
      if (!saved) {
        submittingRef.current = false;
        setSubmitting(false);
      }
    }
  };

  const renderCustomIndicator = ({ step, currentStep: activeStep, onStepClick }) => {
    const isActive = activeStep === step;
    const isCompleted = activeStep > step;

    return (
      <div
        onClick={() => step < activeStep && onStepClick(step)}
        className={`flex flex-col items-center flex-1 self-start transition-all duration-300 ${
          step < activeStep ? "cursor-pointer" : "pointer-events-none"
        }`}
      >
        <div
          className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-sm border-2 transition-all duration-300 ${
            isActive
              ? "bg-[var(--navy)] border-[var(--navy)] text-white shadow-md scale-105"
              : isCompleted
              ? "bg-[#2ed6fd] border-[#2ed6fd] text-white"
              : "bg-white border-gray-300 text-gray-400"
          }`}
        >
          {isCompleted ? (
            <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" strokeWidth="3" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
            </svg>
          ) : (
            step
          )}
        </div>
        {isActive && (
          <span className="mt-2 text-xs font-semibold text-center tracking-wide text-[var(--navy)]">
            {stepLabels[step - 1]}
          </span>
        )}
      </div>
    );
  };

  const combinedErrors = { ...hookErrors, ...localErrors };
  const confirmProps = {
    saved: isRefresh ? saved : null,
    confirmed,
    onConfirm: confirmField,
  };

  if (seedState === "loading") {
    return <p className="onboard-copy">Loading your current answers...</p>;
  }

  return (
    <div className="w-full onboard-step">
      {!isRefresh && <RegistrationHeading step={currentStep} direction={slideDirection} />}
      <Stepper
        initialStep={currentStep}
        onStepChange={handleStepChange}
        onBeforeNext={(step) => {
          if (!checkStepValidation(step)) {
            revealError("Update the answers marked on this step.");
            return false;
          }
          const pending = unconfirmedOnStep(step);
          if (pending.length) {
            setLocalErrors((prev) => {
              const next = { ...prev };
              pending.forEach((field) => {
                next[field] = "Confirm same or update this answer.";
              });
              return next;
            });
            revealError("Confirm same or update each answer on this step.");
            return false;
          }
          setSubmitError("");
          return true;
        }}
        footerNote={submitError ? (
          <p ref={errorRef} className={ONBOARD_ERROR} role="alert">{submitError}</p>
        ) : null}
        onFinalStepCompleted={handleComplete}
        renderStepIndicator={renderCustomIndicator}
        stepContainerClassName="max-w-3xl mx-auto px-4"
        contentClassName="mt-6"
        backButtonText="Back"
        nextButtonText="Next"
        completeButtonText={isRefresh ? "Submit" : "Complete"}
        nextButtonProps={{
          disabled: submitting,
          className: `${HOME_PILL_SM} ${HOME_PILL_BLUE}`,
        }}
        backButtonProps={{
          className: `${HOME_PILL_SM} profile-btn-outline border-[1.5px] border-solid border-[#d8dde3] bg-white text-[#0c1520]`,
        }}
      >
        <Step>
          <AboutYou
            formData={formData}
            updateFormData={handleFieldChange}
            errors={combinedErrors}
            {...confirmProps}
          />
        </Step>
        <Step>
          <AddressInfo
            formData={formData}
            updateFormData={handleFieldChange}
            errors={combinedErrors}
            {...confirmProps}
          />
        </Step>
        <Step>
          <HouseholdDurables
            formData={formData}
            updateFormData={handleFieldChange}
            errors={combinedErrors}
            {...confirmProps}
          />
        </Step>
      </Stepper>
    </div>
  );
};

export default DemographicsWizard;
