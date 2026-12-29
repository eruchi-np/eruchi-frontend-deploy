import { ONBOARD_CARD, ONBOARD_KICKER, ONBOARD_COPY, ONBOARD_STEP_COPY, ONBOARD_STEP_H2, ONBOARD_ERROR, ONBOARD_ACTIONS, ONBOARD_FORM, ONBOARD_LABEL, ONBOARD_INPUT, ONBOARD_INPUT_ERR, ONBOARD_STEP_META, ONBOARD_PROGRESS, ONBOARD_PILLS, ONBOARD_PILL_OFF, ONBOARD_PILL_ON, ONBOARD_CHECK_OFF, ONBOARD_CHECK_ON, ONBOARD_FOLLOWUP, TITLE, TAB_ON, TAB_OFF } from "../onboarding/onboardingStyles";
import { HOME_PILL, HOME_PILL_SM, HOME_PILL_LG, HOME_PILL_LIME, HOME_PILL_BLUE, HOME_PILL_GHOST, HOME_PILL_NAVY } from "../homepage/homeShellStyles";
const norm = (value) => {
  if (Array.isArray(value)) return [...value].map(String).sort().join('\u0001');
  if (value === null) return '\0null';
  if (value === undefined) return '';
  return String(value);
};

export const valuesMatch = (saved, current) => norm(saved) === norm(current);

export const hasSavedValue = (value) => {
  if (Array.isArray(value)) return value.length > 0;
  if (value === null) return true;
  return value !== undefined && String(value).trim() !== '';
};

const ConfirmSame = ({ saved, value, confirmed, onConfirm }) => {
  if (!hasSavedValue(saved)) return null;
  if (!valuesMatch(saved, value)) {
    return <p className="text-sm text-[var(--muted)] mt-2">Updated</p>;
  }
  if (confirmed) {
    return <p className="confirm-same-done mb-0 mt-[8px] text-[13px] font-medium text-[#8a8f96]">Same confirmed</p>;
  }
  return (
    <button
      type="button"
      onClick={onConfirm}
      className={`${HOME_PILL_SM} ${HOME_PILL_BLUE} confirm-same mt-[12px] w-auto self-start`}
    >
      Confirm same
    </button>
  );
};

export default ConfirmSame;
