import React, { useState, Children, useRef, useLayoutEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export default function Stepper({
  children,
  initialStep = 1,
  onStepChange = () => {},
  onFinalStepCompleted = () => {},
  onBeforeNext = null, // FIX: was silently ignored before via ...rest spread
  stepCircleContainerClassName = '',
  stepContainerClassName = '',
  contentClassName = '',
  footerClassName = '',
  backButtonProps = {},
  nextButtonProps = {},
  backButtonText = 'Back',
  nextButtonText = 'Continue',
  completeButtonText = 'Complete',
  footerNote = null,
  disableStepIndicators = false,
  renderStepIndicator,
  ...rest
}) {
  const [currentStep, setCurrentStep] = useState(initialStep);
  const [direction, setDirection] = useState(0);
  const stepsArray = Children.toArray(children);
  const totalSteps = stepsArray.length;
  const isCompleted = currentStep > totalSteps;
  const isLastStep = currentStep === totalSteps;

  const updateStep = newStep => {
    setCurrentStep(newStep);
    window.scrollTo({ top: 0, behavior: 'instant' });
    if (newStep > totalSteps) {
      onFinalStepCompleted();
    } else {
      onStepChange(newStep);
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setDirection(-1);
      updateStep(currentStep - 1);
    }
  };

  const handleNext = () => {
    if (!isLastStep) {
      // FIX: run validation before advancing; abort if it returns false
      if (onBeforeNext && !onBeforeNext(currentStep)) return;
      setDirection(1);
      updateStep(currentStep + 1);
    }
  };

  const handleComplete = () => {
    // FIX: run validation on the final step before triggering onFinalStepCompleted
    if (onBeforeNext && !onBeforeNext(currentStep)) return;
    setDirection(1);
    onFinalStepCompleted();
  };

  return (
    <div className="outer-container flex w-full flex-col" {...rest}>
      <div className={`step-circle-container w-full ${stepCircleContainerClassName}`}>
        <div className={`step-indicator-row flex w-full items-start justify-between !pb-[2rem] !px-0 !pt-[1rem] ${stepContainerClassName}`}>
          {stepsArray.map((_, index) => {
            const stepNumber = index + 1;
            const isNotLastStep = index < totalSteps - 1;
            return (
              <React.Fragment key={stepNumber}>
                {renderStepIndicator ? (
                  renderStepIndicator({
                    step: stepNumber,
                    currentStep,
                    onStepClick: clicked => {
                      setDirection(clicked > currentStep ? 1 : -1);
                      updateStep(clicked);
                    }
                  })
                ) : (
                  <StepIndicator
                    step={stepNumber}
                    disableStepIndicators={disableStepIndicators}
                    currentStep={currentStep}
                    onClickStep={clicked => {
                      setDirection(clicked > currentStep ? 1 : -1);
                      updateStep(clicked);
                    }}
                  />
                )}
                {isNotLastStep && <StepConnector isComplete={currentStep > stepNumber} />}
              </React.Fragment>
            );
          })}
        </div>

        <StepContentWrapper
          isCompleted={isCompleted}
          currentStep={currentStep}
          direction={direction}
          className={`step-content-default relative w-full ${contentClassName}`}
        >
          {stepsArray[currentStep - 1]}
        </StepContentWrapper>

        {!isCompleted && (
          <div className={`footer-container mt-[1rem] pt-[2rem] ${footerClassName}`}>
            {footerNote ? <div className="footer-note mb-[12px] w-full [&_.onboard-error]:m-0">{footerNote}</div> : null}
            <div className={`footer-nav flex w-full flex-wrap gap-[0.75rem] ${currentStep !== 1 ? 'spread justify-between' : 'end justify-end'}`}>
              {currentStep !== 1 && (
                <button
                  type="button"
                  onClick={handleBack}
                  className={`back-button cursor-pointer rounded-[0.375rem] border border-solid border-[#d1d5db] bg-white px-[1rem] py-[0.5rem] font-medium text-[#4b5563] transition-all duration-200 hover:bg-[#f9fafb] hover:text-[#1f2937] ${currentStep === 1 ? 'inactive pointer-events-none opacity-50' : ''}`}
                  {...backButtonProps}
                >
                  {backButtonText}
                </button>
              )}
              <button
                type="button"
                onClick={isLastStep ? handleComplete : handleNext}
                className="next-button flex cursor-pointer items-center justify-center rounded-[0.375rem] border-0 bg-[#3b82f6] px-[1.25rem] py-[0.5rem] font-medium text-white transition-all duration-200 hover:bg-[#2563eb]"
                {...nextButtonProps}
              >
                {isLastStep ? completeButtonText : nextButtonText}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function StepContentWrapper({ isCompleted, currentStep, direction, children, className }) {
  const [parentHeight, setParentHeight] = useState(0);

  return (
    <motion.div
      className={className}
      style={{ position: 'relative', overflow: 'hidden' }}
      animate={{ height: isCompleted ? 0 : parentHeight }}
      transition={{ type: 'spring', duration: 0.4, bounce: 0 }}
    >
      <AnimatePresence initial={false} mode="sync" custom={direction}>
        {!isCompleted && (
          <SlideTransition key={currentStep} direction={direction} onHeightReady={h => setParentHeight(h)}>
            {children}
          </SlideTransition>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

function SlideTransition({ children, direction, onHeightReady }) {
  const containerRef = useRef(null);

  useLayoutEffect(() => {
    if (containerRef.current) onHeightReady(containerRef.current.offsetHeight);
  }, [children, onHeightReady]);

  return (
    <motion.div
      ref={containerRef}
      custom={direction}
      variants={stepVariants}
      initial="enter"
      animate="center"
      exit="exit"
      transition={{ duration: 0.4, ease: 'easeInOut' }}
      style={{ position: 'absolute', left: 0, right: 0, top: 0 }}
    >
      {children}
    </motion.div>
  );
}

const stepVariants = {
  enter: dir => ({
    x: dir >= 0 ? '100%' : '-100%',
    opacity: 0
  }),
  center: {
    x: '0%',
    opacity: 1
  },
  exit: dir => ({
    x: dir >= 0 ? '-100%' : '100%',
    opacity: 0
  })
};

export function Step({ children }) {
  return <div className="step-default w-full">{children}</div>;
}

function StepIndicator({ step, currentStep, onClickStep, disableStepIndicators }) {
  const status = currentStep === step ? 'active' : currentStep < step ? 'inactive' : 'complete';

  const handleClick = () => {
    if (step !== currentStep && !disableStepIndicators) onClickStep(step);
  };

  return (
    <motion.div onClick={handleClick} className="step-indicator relative cursor-pointer [outline:none]" style={disableStepIndicators ? { pointerEvents: 'none' } : {}} animate={status} initial={false}>
      <motion.div
        variants={{
          inactive: { scale: 1, backgroundColor: '#e5e7eb', color: '#9ca3af' },
          active: { scale: 1, backgroundColor: '#3b82f6', color: '#ffffff' },
          complete: { scale: 1, backgroundColor: '#2ed6fd', color: '#ffffff' }
        }}
        transition={{ duration: 0.3 }}
        className="step-indicator-inner flex h-[2.25rem] w-[2.25rem] items-center justify-center rounded-[9999px] font-semibold"
      >
        {status === 'complete' ? (
          <CheckIcon className="check-icon h-[1.1rem] w-[1.1rem] text-white" />
        ) : (
          <span className="step-number text-[0.875rem]">{step}</span>
        )}
      </motion.div>
    </motion.div>
  );
}

function StepConnector({ isComplete }) {
  const lineVariants = {
    incomplete: { width: 0, backgroundColor: 'transparent' },
    complete: { width: '100%', backgroundColor: '#2ed6fd' }
  };

  return (
    <div className="step-connector relative mx-[0.75rem] mb-0 mt-[1rem] h-[4px] flex-1 overflow-hidden rounded-[9999px] bg-gray-200">
      <motion.div
        className="step-connector-inner absolute left-0 top-0 h-full"
        variants={lineVariants}
        initial={false}
        animate={isComplete ? 'complete' : 'incomplete'}
        transition={{ duration: 0.4 }}
      />
    </div>
  );
}

function CheckIcon(props) {
  return (
    <svg {...props} fill="none" stroke="currentColor" strokeWidth={3} viewBox="0 0 24 24">
      <motion.path
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ delay: 0.1, type: 'tween', ease: 'easeOut', duration: 0.3 }}
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M5 13l4 4L19 7"
      />
    </svg>
  );
}