// Tailwind class strings for the survey-complete page.
// Values are the rendered values of the old shop.css / onboarding.css rules.

import { PILL_NAVY, PILL_SM } from "../../../components/onboarding/onboardingStyles";

export const PILL_NAVY_SM = `${PILL_SM} ${PILL_NAVY}`;
export const PILL_GHOST_SM = `${PILL_SM} bg-transparent text-[#0c1520] hover:bg-[#f4f6f8]`;

// Hero (first survey: centered ring + copy).
export const HERO_FIRST =
  "relative z-[1] flex w-full flex-col items-center justify-center gap-[18px] px-0 pb-[20px] pt-[8px] text-center max-[1024px]:gap-[32px]";
export const HERO_FIRST_COPY = "max-w-[420px] text-center";
export const HERO_FIRST_H1 =
  "mb-[10px] mt-0 text-[clamp(34px,5vw,62px)] font-bold leading-[1.08] tracking-[-0.038em] text-white max-[1024px]:text-[clamp(26px,7vw,36px)]";
export const HERO_FIRST_P =
  "mx-auto mb-0 mt-0 max-w-[340px] text-[clamp(14px,1.2vw,17px)] font-normal leading-[1.6] text-[rgba(255,255,255,0.92)] max-[1024px]:text-[15px]";

// Hero (standard: earned ring beside copy, then streak and goal).
export const HERO_STD = "relative z-[1] block w-full text-left";
export const HERO_STD_MAIN =
  "flex min-w-0 max-w-[720px] flex-col items-stretch gap-[20px] max-[1024px]:max-w-none max-[1024px]:gap-[16px] [&_.goal-panel]:m-0";
export const HERO_STD_TOP =
  "grid w-full grid-cols-[auto_minmax(0,1fr)] items-center gap-x-[20px] gap-y-[16px] max-[1024px]:gap-x-[14px] max-[1024px]:gap-y-[12px]";
export const HERO_STD_COPY = "max-w-none text-left";
export const HERO_STD_H1 =
  "mb-[18px] mt-0 text-[clamp(34px,5vw,62px)] font-bold leading-[1.08] tracking-[-0.038em] text-white max-[1024px]:mb-[8px] max-[1024px]:text-[clamp(24px,6.5vw,34px)]";
export const HERO_STD_P =
  "mb-[28px] mt-0 max-w-[420px] text-[clamp(14px,1.2vw,17px)] font-normal leading-[1.6] text-[rgba(255,255,255,0.92)] max-[1024px]:m-0 max-[1024px]:max-w-none max-[1024px]:text-[14px]";

// Sheet and catalog.
export const CATALOG =
  "mx-auto max-w-[1180px] px-[28px] pb-[56px] pt-[8px] max-[640px]:px-[16px] max-[640px]:pb-[40px] max-[640px]:pt-[4px]";
export const TITLE_ROW = "flex items-center gap-[14px]";
export const DOTS = "grid shrink-0 grid-cols-[repeat(4,6px)] gap-[4px]";
export const DOT = "h-[6px] w-[6px] rounded-[50%] bg-[#16365c] [transform-origin:center]";
export const HEADING =
  "m-0 text-[clamp(28px,4vw,42px)] font-bold tracking-[-0.035em] text-[#0c1520]";
// A section that is the first child of the catalog gets a smaller heading.
export const FIRST_H2 =
  "[&:first-child_h2]:mb-[8px] [&:first-child_h2]:text-[clamp(28px,4vw,36px)] [&:first-child_h2]:tracking-[-0.03em]";
export const HEAD_COPY =
  "mb-0 ml-[34px] mt-[8px] max-w-[420px] text-[15px] leading-[1.55] text-[#8a8f96] max-[1024px]:ml-0";
export const HEAD =
  "mb-[28px] grid grid-cols-[minmax(0,1fr)_minmax(220px,300px)] items-start gap-x-[40px] gap-y-[12px] max-[1024px]:grid-cols-1";

// Streak bonuses (first survey only).
export const BONUS_H2 =
  "mb-[8px] mt-0 text-[clamp(28px,4vw,36px)] font-bold tracking-[-0.03em] text-[#0c1520]";
export const BONUS_COPY =
  "mb-[4px] mt-0 max-w-none text-[15px] leading-[1.55] text-[#8a8f96]";
export const BONUS_ROW =
  "mb-[20px] mt-[12px] flex overflow-hidden rounded-[16px] border border-solid border-[#e4e8ee]";
export const BONUS_CELL =
  "flex-1 border-0 border-l border-solid border-[#e4e8ee] px-[8px] py-[12px] text-center first:border-l-0";
export const BONUS_LABEL = "block text-[12px] not-italic text-[#5b6470]";
export const BONUS_VALUE = "mx-0 my-[4px] block text-[20px] text-[#0c1520]";

// Recommended rewards.
export const REC_COPY =
  "mb-[22px] ml-[34px] mt-[8px] max-w-[420px] text-[15px] leading-[1.55] text-[#8a8f96] max-[1024px]:ml-0";
export const REC_GRID =
  "grid grid-cols-[repeat(4,minmax(0,1fr))] gap-[22px] max-[1024px]:grid-cols-[repeat(2,minmax(0,1fr))] max-[640px]:grid-cols-1";
export const STATUS = "px-[16px] py-[72px] text-center";
export const STATUS_H3 = "mb-[8px] mt-0 text-[20px] font-semibold";
export const STATUS_P = "mx-auto mb-[20px] mt-0 max-w-[360px] text-[14px] text-[#8a8f96]";
