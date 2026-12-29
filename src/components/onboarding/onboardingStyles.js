// Tailwind class strings shared by the onboarding and auth pages.
// Values are the rendered values of the old onboarding.css / home-pill rules.

const PILL_BASE =
  "inline-flex cursor-pointer appearance-none items-center justify-center rounded-[999px] border-0 text-[12px] font-bold uppercase leading-none tracking-[0.12em] no-underline transition-[transform,box-shadow,background-color,color] duration-[250ms] [transition-timing-function:ease] hover:-translate-y-px active:translate-y-0 active:scale-[0.98] disabled:translate-y-0 disabled:scale-100 disabled:cursor-default disabled:bg-[#e6e8eb] disabled:text-[#8b939c] disabled:shadow-none";

export const PILL_SM = `${PILL_BASE} h-[42px] px-[22px]`;
export const PILL_LG = `${PILL_BASE} h-[50px] px-[28px]`;
export const PILL_NAVY = "bg-[#0c1520] text-white";
export const PILL_BLUE =
  "bg-[#3399ff] text-[#0c1520] hover:shadow-[0_10px_24px_rgba(51,153,255,0.28)]";

export const FIELD_LABEL =
  "mb-[8px] block text-[11px] font-bold uppercase tracking-[0.14em] text-[#8a8f96]";

const FIELD_INPUT_BASE =
  "h-[56px] w-full border-0 border-b-[1.5px] border-solid bg-transparent pl-[4px] text-[17px] font-medium text-[#0c1520] [outline:none] transition-[border-color] duration-200 [transition-timing-function:ease]";

export const fieldInput = (hasError, withToggle = false) =>
  [
    FIELD_INPUT_BASE,
    withToggle ? "pr-[44px]" : "pr-[4px]",
    hasError ? "border-b-[#e11d48]" : "border-b-[#e4e8ee] focus:border-b-[#0c1520]",
  ].join(" ");

export const ERROR_TEXT = "mt-[8px] text-[13px] font-medium text-[#e11d48]";

export const PASSWORD_TOGGLE =
  "absolute right-0 top-1/2 -translate-y-1/2 cursor-pointer border-0 bg-transparent p-[8px] text-[#8a8f96]";

export const TEXT_LINK = "font-semibold text-[#0c1520] underline underline-offset-[3px]";
export const COPY_LINKS =
  "[&_a]:font-semibold [&_a]:text-[#0c1520] [&_a]:underline [&_a]:underline-offset-[3px]";

export const TITLE =
  "m-0 mb-[12px] text-[length:clamp(32px,4.6vw,52px)] font-bold leading-[1.08] tracking-[-0.038em] text-[#0c1520]";
export const AUTH_TITLE =
  "m-0 text-[length:clamp(28px,4vw,40px)] font-bold leading-[1.12] tracking-[-0.038em] text-[#0c1520]";
export const AUTH_TITLE_SIGNUP =
  "m-0 text-[length:clamp(26px,3.2vw,34px)] font-bold leading-[1.12] tracking-[-0.038em] text-[#0c1520]";
export const AUTH_COPY = "m-0 text-[15px] leading-[1.55] text-[#8a8f96]";

export const AUTH_CARD =
  "mx-auto flex max-w-[480px] flex-col gap-[22px] bg-white pt-[12px] max-[720px]:gap-[18px] max-[720px]:pt-[4px]";

const TAB =
  "h-[42px] flex-1 cursor-pointer rounded-[999px] border-[1.5px] border-solid text-[13px] font-bold";
export const TAB_ON = `${TAB} border-[#0c1520] bg-[#0c1520] text-white`;
export const TAB_OFF = `${TAB} border-[#e4e8ee] bg-white text-[#0c1520]`;

export const DIVIDER =
  "relative my-[4px] text-center before:absolute before:inset-x-0 before:top-1/2 before:border-t before:border-solid before:border-[#eef1f4] before:content-['']";
export const DIVIDER_TEXT =
  "relative z-[1] bg-white px-[12px] text-[12px] font-semibold text-[#8a8f96]";

export const ONBOARD_CARD = "onboard-card bg-white";
export const ONBOARD_KICKER = "onboard-kicker mb-[14px] flex flex-wrap items-center gap-[12px]";
export const ONBOARD_COPY = "onboard-copy [&_a]:font-semibold [&_a]:text-[#0c1520] [&_a]:underline [&_a]:underline-offset-[3px]";
export const ONBOARD_STEP_COPY = `${ONBOARD_COPY} mb-[24px] text-[14px]`;
export const ONBOARD_STEP_H2 = "mb-[22px] mt-0 text-[22px] font-bold tracking-[-0.03em] text-[#0c1520]";
export const ONBOARD_ERROR = "onboard-error mb-0 mt-[8px] text-[13px] font-medium text-[#e11d48]";
export const ONBOARD_ACTIONS = "onboard-actions mt-[12px] flex flex-wrap gap-[10px]";
export const ONBOARD_FORM = "onboard-form grid gap-[22px]";
export const ONBOARD_LABEL = FIELD_LABEL;
export const ONBOARD_INPUT =
  "h-[56px] w-full border-0 border-b-[1.5px] border-solid border-b-[#e4e8ee] bg-transparent px-[4px] text-[17px] font-medium text-[#0c1520] [outline:none] [transition:border-color_0.2s_ease] focus:border-b-[#0c1520]";
export const ONBOARD_INPUT_ERR =
  "h-[56px] w-full border-0 border-b-[1.5px] border-solid border-b-[#e11d48] bg-transparent px-[4px] text-[17px] font-medium text-[#0c1520] [outline:none] [transition:border-color_0.2s_ease]";
export const ONBOARD_STEP_META =
  "onboard-step-meta mt-[28px] flex items-center justify-between border-t border-solid border-[#eef1f4] pt-[18px] text-[12px] font-bold uppercase tracking-[0.1em] text-[#8a8f96] [&_strong]:font-extrabold [&_strong]:text-[#0c1520]";
export const ONBOARD_PROGRESS =
  "onboard-progress mt-[10px] h-[4px] w-full overflow-hidden rounded-[999px] bg-[#eef1f4] [&_span]:block [&_span]:h-full [&_span]:rounded-[inherit] [&_span]:bg-[#3399ff]";
export const ONBOARD_PILLS = "onboard-pills mt-[14px] grid grid-cols-2 gap-[10px] max-[720px]:grid-cols-1";
const ONBOARD_PILL =
  "onboard-pill flex min-h-[52px] cursor-pointer items-center gap-[10px] rounded-[16px] border-[1.5px] border-solid px-[16px] py-[12px] text-left text-[14px] font-semibold [transition:transform_0.2s_ease,border-color_0.2s_ease,background-color_0.2s_ease]";
export const ONBOARD_PILL_OFF = `${ONBOARD_PILL} border-[#e4e8ee] bg-white text-[#0c1520] hover:-translate-y-px hover:border-[#cfd6de]`;
export const ONBOARD_PILL_ON = `${ONBOARD_PILL} is-on border-[#0c1520] bg-[#0c1520] text-white hover:-translate-y-px`;
export const ONBOARD_CHECK_OFF =
  "onboard-check inline-flex h-[16px] w-[16px] shrink-0 items-center justify-center rounded-[4px] border-[1.5px] border-solid border-[#cfd6de]";
export const ONBOARD_CHECK_ON =
  "onboard-check inline-flex h-[16px] w-[16px] shrink-0 items-center justify-center rounded-[4px] border-[1.5px] border-solid border-[#c8f53a] bg-[#c8f53a] text-[#0c1520]";
export const ONBOARD_FOLLOWUP =
  "onboard-followup rounded-[20px] border-[1.5px] border-solid border-[#e4e8ee] bg-white px-[20px] py-[18px]";
