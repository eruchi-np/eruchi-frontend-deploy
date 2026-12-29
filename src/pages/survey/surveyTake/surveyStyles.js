// Tailwind class strings for the survey take page.
// Values are the rendered values of the old surveyFlow.css rules.
// Colors: navy #0c1520, line #d8dde3, surf #f4f6f8, surf2 #eceff2, tint #f5fbff,
// muted #5b6168, ctrl #7b828a, err #c0262d, blue #3399ff, azure #2ed6fd.

const FONT = "font-[Inter,'Helvetica_Neue',Helvetica,Arial,sans-serif]";
const EASE = "cubic-bezier(.22,.61,.36,1)";

// html, body and #root use overflow-x: hidden, which traps a sticky header.
// clip still cuts a sideways page scroll and lets the header stick.
const HTML_CLIP =
  "[html:has(&)]:overflow-x-clip [html:has(&)_body]:overflow-x-clip [html:has(&)_#root]:overflow-x-clip";

export const SF_PAGE = `sf-page bg-white text-[#0c1520] antialiased ${FONT} ${HTML_CLIP}`;
export const SF_PAGE_FULL = `${SF_PAGE} relative overflow-x-clip [--mx-stick-top:0px] max-[900px]:[--mx-stick-top:64px]`;

export const RISE = `animate-[sf-rise_.45s_${EASE}_both] motion-reduce:animate-none`;

export const SPIN =
  "h-[18px] w-[18px] animate-[spin_.8s_linear_infinite] rounded-full border-[2.5px] border-[rgba(12,21,32,.25)] border-t-[#0c1520]";

// visually hidden but still focusable radio and checkbox inputs
export const SR = "pointer-events-none absolute h-px w-px opacity-0";

const FOCUS_RING = "[&:has(input:focus-visible)]:[outline:3px_solid_#3399ff]";

// ---------- buttons ----------
const BTN_BASE =
  "inline-flex h-[56px] items-center justify-center gap-[10px] whitespace-nowrap rounded-full border-0 px-[32px] text-[17px] font-bold leading-none tracking-[-0.01em] disabled:cursor-not-allowed max-[900px]:w-full focus-visible:[outline:3px_solid_#3399ff] focus-visible:[outline-offset:3px]";
const BTN_MOVE =
  "hover:scale-[1.03] active:scale-[.97] [transition:transform_.15s,background_.15s,box-shadow_.15s]";

export const BTN_PRI = `${BTN_BASE} ${BTN_MOVE} bg-[#2ed6fd] text-[#0c1520]`;
export const BTN_NAVY = `${BTN_BASE} ${BTN_MOVE} bg-[#0c1520] text-white`;
export const BTN_ICON = "h-[20px] w-[20px] fill-none stroke-current [stroke-linecap:round] [stroke-linejoin:round] [stroke-width:2.2]";

// confirm dialog buttons
const DLG_BTN =
  "inline-flex h-[56px] min-h-[56px] items-center justify-center gap-[10px] whitespace-nowrap rounded-full border-0 px-[24px] text-[17px] font-bold leading-none tracking-[-0.01em] disabled:cursor-not-allowed max-[900px]:w-full max-[640px]:flex-none focus-visible:[outline:3px_solid_#3399ff] focus-visible:[outline-offset:3px] [transition:transform_.15s,background_.15s]";
export const DLG_BTN_GHOST = `${DLG_BTN} bg-white text-[#0c1520] shadow-[inset_0_0_0_1.5px_#0c1520] hover:scale-[1.03] active:scale-[.97] disabled:scale-100 disabled:text-[#6d747c] disabled:shadow-[inset_0_0_0_1.5px_#d8dde3]`;
export const DLG_BTN_PRI = `${DLG_BTN} flex-[1_1_auto] bg-[#2ed6fd] text-[#0c1520] hover:scale-[1.03] active:scale-[.97]`;
export const DLG_BTN_BUSY = `${DLG_BTN} flex-[1_1_auto] cursor-progress bg-[#b8eefc] text-[#0c1520] disabled:cursor-progress`;

// ---------- header band ----------
export const BAND = "relative overflow-hidden bg-[#16365c] text-white";
export const BAND_SKY =
  "absolute inset-0 h-full w-full object-cover object-[50%_0] max-[900px]:inset-auto max-[900px]:left-1/2 max-[900px]:top-0 max-[900px]:h-auto max-[900px]:w-[230%] max-[900px]:max-w-none max-[900px]:-translate-x-1/2";
export const BAND_VEIL = "absolute inset-0 bg-[rgba(12,21,32,.46)]";
export const BAND_IN = "relative mx-auto max-w-[1180px] px-[24px]";
export const HDR =
  "mt-[24px] flex h-[64px] items-center justify-between rounded-full bg-white pl-[26px] pr-[10px] text-[#0c1520] max-[900px]:hidden";
export const HDR_BTN =
  "inline-flex h-[44px] items-center gap-[8px] rounded-full border-0 bg-[#f4f6f8] px-[20px] text-[15px] font-semibold leading-none text-[#0c1520] [transition:transform_.15s,background_.15s] hover:scale-[1.03] hover:bg-[#eceff2] active:scale-[.97]";

export const HERO = `pb-[128px] pt-[52px] max-[900px]:pb-[96px] max-[900px]:pt-[28px] ${RISE}`;
export const HERO_H = "flex items-start gap-[20px] max-[900px]:gap-[14px]";
export const HERO_DOTS =
  "mt-[12px] h-[30px] w-[30px] flex-none text-white [background:radial-gradient(circle,currentColor_0_2.6px,transparent_3px)_0_0/10px_10px] max-[900px]:mt-[8px] max-[900px]:h-[20px] max-[900px]:w-[20px] max-[900px]:[background-size:6.67px_6.67px]";
export const HERO_TITLE =
  "m-0 max-w-[780px] text-[52px] font-bold leading-[1.04] tracking-[-0.035em] [text-wrap:balance] max-[900px]:text-[32px] max-[900px]:leading-[1.08]";
export const HERO_COPY =
  "ml-[50px] mt-[18px] max-w-[700px] text-[18px] leading-[1.55] [text-wrap:pretty] max-[900px]:ml-[34px] max-[900px]:mt-[14px] max-[900px]:text-[16px]";
export const CHIPS = "ml-[50px] mt-[28px] flex flex-wrap gap-[10px] max-[900px]:ml-[34px] max-[900px]:mt-[22px] max-[900px]:gap-[8px]";
const CHIP_BASE =
  "inline-flex h-[40px] items-center gap-[8px] rounded-full border-[1.5px] px-[16px] text-[14px] leading-none max-[900px]:h-[36px] max-[900px]:px-[14px] max-[900px]:text-[13px]";
export const CHIP = `${CHIP_BASE} border-[rgba(255,255,255,.6)] font-semibold text-white`;
export const CHIP_TERT = `${CHIP_BASE} border-[#2efdd4] bg-[#2efdd4] font-bold text-[#0c1520]`;

// ---------- sheet and layout ----------
export const SHEET =
  "relative -mt-[72px] rounded-t-[88px] bg-white pb-[112px] pt-[72px] min-[901px]:overflow-x-clip max-[900px]:-mt-[56px] max-[900px]:rounded-t-[48px] max-[900px]:pb-[56px] max-[900px]:pt-[44px]";
export const SV_WRAP =
  "mx-auto grid max-w-[min(1400px,calc(100vw_-_16px))] grid-cols-[minmax(0,1fr)_280px] items-start gap-[48px] px-[24px] max-[900px]:block max-[900px]:px-[20px]";

// ---------- progress rail ----------
export const RAIL =
  "sticky top-[24px] z-[2] self-start rounded-[24px] bg-[#0c1520] p-[28px] text-white max-[900px]:hidden";
export const RAIL_TITLE = "m-0 text-[16px] font-bold leading-[1.3] tracking-[-0.01em]";
export const RAIL_COUNT = "mt-[16px] text-[15px] text-[#dde3ea] [&_b]:font-semibold [&_b]:text-white";
export const RAIL_BAR = "mt-[12px] h-[8px] overflow-hidden rounded-full bg-[rgba(255,255,255,.18)]";
export const BAR_FILL = `block h-full rounded-full bg-[#2ed6fd] [transition:width_.35s_${EASE}] motion-reduce:[transition:none]`;
export const JUMP_NAV = "mt-[24px] grid grid-cols-[repeat(5,44px)] gap-[8px]";
export const RAIL_LINK =
  "mt-[24px] inline-block text-[15px] font-semibold text-white underline decoration-[rgba(255,255,255,.5)] underline-offset-4 hover:decoration-white";
export const RAIL_NOTE = "mt-[16px] text-[14px] leading-[1.5] text-[#b7c0cc]";

export function jumpClass({ done, cur, bad, fresh }) {
  const bg = cur ? "bg-white" : done ? "bg-[#2ed6fd]" : "";
  const border = bad
    ? "border-[#ff9c9c]"
    : cur
      ? "border-white"
      : done
        ? "border-[#2ed6fd]"
        : "border-[rgba(255,255,255,.4)]";
  const text = bad ? "text-[#ffd9d9]" : cur || done ? "text-[#0c1520]" : "text-white";
  return [
    "grid h-[44px] w-[44px] place-items-center rounded-[12px] border-[1.5px] text-[15px] font-semibold leading-none tabular-nums no-underline [transition:transform_.15s] hover:scale-[1.06]",
    bg,
    border,
    text,
    fresh ? "animate-[sf-jump-in_.48s_cubic-bezier(.22,1,.36,1)] motion-reduce:animate-none" : "",
  ]
    .filter(Boolean)
    .join(" ");
}

// ---------- mobile top strip ----------
export const MSTRIP =
  "sticky top-0 z-[5] flex h-[60px] items-center gap-[4px] border-b border-[#d8dde3] bg-white pl-[6px] pr-[12px] min-[901px]:hidden";
export const MSTRIP_X = "grid h-[44px] w-[44px] place-items-center rounded-full border-0 bg-transparent text-[#0c1520]";
export const MSTRIP_X_ICON = "h-[22px] w-[22px] fill-none stroke-current [stroke-linecap:round] [stroke-width:2.2]";
export const MSTRIP_COUNT = "flex-1 text-[15px] font-semibold tabular-nums [&_span]:font-medium [&_span]:text-[#5b6168]";
export const MSTRIP_PILL =
  "inline-flex h-[32px] items-center rounded-full bg-[#2ed6fd] px-[12px] text-[14px] font-bold leading-none tabular-nums";
export const MSTRIP_BAR = "absolute inset-x-0 -bottom-px h-[4px] bg-[#eceff2]";
export const MSTRIP_FILL = `block h-full rounded-r-[4px] bg-[#0c1520] [transition:width_.35s_${EASE}] motion-reduce:[transition:none]`;

// ---------- questions ----------
export function questionClass({ first, matrix }) {
  return [
    "grid grid-cols-[44px_minmax(0,1fr)] scroll-mt-[24px] pb-[44px] max-[900px]:grid-cols-[30px_minmax(0,1fr)] max-[900px]:pb-[32px]",
    first ? "border-t-0 pt-0" : "border-t border-[#d8dde3] pt-[44px]",
    matrix
      ? "min-[901px]:relative min-[901px]:z-[3] min-[901px]:ml-[calc(-1*(max(0px,(100vw_-_min(1400px,calc(100vw_-_16px)))/2)+24px))] min-[901px]:w-[100vw] min-[901px]:max-w-[100vw] min-[901px]:bg-white min-[901px]:px-[24px]"
      : "",
  ]
    .filter(Boolean)
    .join(" ");
}
export const Q_NUM = (bad) =>
  `text-[20px] font-semibold leading-[28px] tabular-nums max-[900px]:text-[18px] max-[900px]:leading-[26px] ${
    bad ? "text-[#c0262d]" : "text-[#5b6168]"
  }`;
export const Q_TITLE =
  "m-0 text-[20px] font-semibold leading-[28px] tracking-[-0.015em] [text-wrap:pretty] max-[900px]:text-[18px] max-[900px]:leading-[26px]";
export const Q_HINT = "mt-[6px] text-[15px] leading-[1.5] text-[#5b6168] [&_b]:font-semibold [&_b]:text-[#0c1520]";
export const Q_BODY = "mt-[22px] max-[900px]:mt-[18px]";
export const Q_TAG =
  "ml-[10px] inline-flex h-[24px] items-center rounded-full bg-[#eceff2] px-[10px] align-[2px] text-[13px] font-semibold leading-none tracking-[0] text-[#454c53]";

// ---------- option rows ----------
export const OPTS = (two) => `grid gap-[10px] ${two ? "grid-cols-2 max-[900px]:grid-cols-1" : ""}`;
export const OPTS_LIKERT_MOBILE = "grid gap-[10px] min-[901px]:hidden";
export const optClass = (on) =>
  [
    "relative flex min-h-[56px] cursor-pointer items-center gap-[14px] rounded-[16px] border-[1.5px] px-[20px] py-[14px] text-[17px] font-medium leading-[1.35] text-[#0c1520] [transition:border-color_.18s,background_.18s,transform_.12s,box-shadow_.18s] active:scale-[.992] max-[900px]:px-[16px] max-[900px]:text-[16px]",
    FOCUS_RING,
    "[&:has(input:focus-visible)]:[outline-offset:2px]",
    on
      ? "border-[#0c1520] bg-[#f5fbff] shadow-[0_0_0_1px_#0c1520]"
      : "border-[#d8dde3] bg-white hover:border-[#3399ff] hover:bg-[#f5fbff]",
  ].join(" ");
export const rbClass = (on) =>
  [
    "relative grid h-[22px] w-[22px] flex-none place-items-center rounded-full border-2 [transition:background_.18s,border-color_.18s] after:h-[8px] after:w-[8px] after:rounded-full after:bg-[#2ed6fd] after:content-[''] after:[transition:transform_.18s]",
    on ? "border-[#0c1520] bg-[#0c1520] after:scale-100" : "border-[#7b828a] bg-white after:scale-0",
  ].join(" ");
export const cbClass = (on) =>
  [
    "relative grid h-[22px] w-[22px] flex-none place-items-center rounded-[7px] border-2 [transition:background_.18s,border-color_.18s]",
    on ? "border-[#0c1520] bg-[#0c1520]" : "border-[#7b828a] bg-white",
  ].join(" ");
export const cbIconClass = (on) =>
  `h-[14px] w-[14px] fill-none stroke-[#2ed6fd] [stroke-linecap:round] [stroke-linejoin:round] [stroke-width:2.4] [transition:opacity_.15s] ${
    on ? "opacity-100" : "opacity-0"
  }`;

// ---------- likert (desktop) ----------
export const LIKERT = "grid overflow-hidden rounded-[16px] border-[1.5px] border-[#d8dde3] max-[900px]:hidden";
export const likertClass = (on) =>
  [
    "relative flex min-h-[76px] cursor-pointer items-center justify-center border-l-[1.5px] border-l-[#d8dde3] px-[10px] py-[12px] text-center text-[15px] font-semibold leading-[1.3] [transition:background_.18s,color_.18s] first:border-l-0",
    FOCUS_RING,
    "[&:has(input:focus-visible)]:[outline-offset:-3px]",
    on ? "bg-[#0c1520] text-white" : "text-[#0c1520] hover:bg-[#f5fbff]",
  ].join(" ");

// ---------- slider ----------
export const sliderValueClass = (untouched) =>
  `mb-[6px] flex items-baseline gap-[8px] text-[32px] font-bold leading-[1.1] tracking-[-0.03em] tabular-nums ${
    untouched ? "text-[#5b6168]" : ""
  }`;
export const SLIDER_UNIT = "text-[16px] font-medium tracking-[0] text-[#5b6168]";
export const SLIDER_HINT = "text-[15px] font-medium tracking-[0] text-[#5b6168]";
export const rangeClass = (untouched) =>
  [
    "m-0 block h-[44px] w-full cursor-pointer appearance-none bg-transparent p-0 [--f:0] focus:outline-0",
    "[&::-webkit-slider-runnable-track]:h-[8px] [&::-webkit-slider-runnable-track]:rounded-full",
    untouched
      ? "[&::-webkit-slider-runnable-track]:bg-[#eceff2]"
      : "[&::-webkit-slider-runnable-track]:[background:linear-gradient(90deg,#0c1520_calc(14px_+_(100%_-_28px)_*_var(--f)),#eceff2_0)]",
    "[&::-webkit-slider-thumb]:-mt-[10px] [&::-webkit-slider-thumb]:h-[28px] [&::-webkit-slider-thumb]:w-[28px] [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-[3px] [&::-webkit-slider-thumb]:border-solid [&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:shadow-[0_2px_6px_rgba(12,21,32,.2)]",
    untouched ? "[&::-webkit-slider-thumb]:border-[#7b828a]" : "[&::-webkit-slider-thumb]:border-[#0c1520]",
    "[&:focus-visible::-webkit-slider-thumb]:[outline:3px_solid_#3399ff] [&:focus-visible::-webkit-slider-thumb]:[outline-offset:3px]",
    "[&::-moz-range-track]:h-[8px] [&::-moz-range-track]:rounded-full [&::-moz-range-track]:bg-[#eceff2]",
    "[&::-moz-range-progress]:h-[8px] [&::-moz-range-progress]:rounded-full [&::-moz-range-progress]:bg-[#0c1520]",
    "[&::-moz-range-thumb]:h-[22px] [&::-moz-range-thumb]:w-[22px] [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-[3px] [&::-moz-range-thumb]:bg-white [&::-moz-range-thumb]:shadow-[0_2px_6px_rgba(12,21,32,.2)]",
    untouched ? "[&::-moz-range-thumb]:border-[#7b828a]" : "[&::-moz-range-thumb]:border-[#0c1520]",
  ].join(" ");
export const TICKS = "mt-[2px] flex justify-between px-[14px]";
export const TICK = "w-0 overflow-visible whitespace-nowrap text-center";
export const tickLabel = (cur) =>
  `inline-block -translate-x-1/2 text-[14px] not-italic leading-[1.2] tabular-nums ${
    cur ? "font-bold text-[#0c1520]" : "text-[#5b6168]"
  }`;

// ---------- text inputs ----------
const TX_BASE =
  "block rounded-[16px] border-[1.5px] bg-white px-[20px] text-[17px] font-medium leading-[1.4] text-[#0c1520] placeholder:text-[#6d747c] [transition:border-color_.18s,box-shadow_.18s]";
export const txClass = (bad, { area = false, width = "w-full" } = {}) =>
  [
    TX_BASE,
    width,
    area ? "h-auto min-h-[168px] resize-y py-[16px] leading-[1.55]" : "h-[56px]",
    bad
      ? "border-[#c0262d] shadow-[0_0_0_3px_rgba(192,38,45,.12)]"
      : "border-[#d8dde3] hover:border-[#aab1b9] focus:border-[#3399ff] focus:shadow-[0_0_0_4px_rgba(51,153,255,.2)] focus:outline-0",
  ].join(" ");

// ---------- matrix ----------
export const MXM = "hidden gap-[26px] max-[900px]:grid";
export const MXM_FIELDSET = "m-0 min-w-0 border-0 p-0";
export const MXM_LEGEND = "mb-[12px] p-0 text-[16px] font-semibold leading-[1.35]";
export const CHS = "grid grid-cols-2 gap-[8px]";
export const chClass = (on) =>
  [
    "relative flex min-h-[48px] w-full cursor-pointer items-center justify-center rounded-full border-[1.5px] px-[18px] py-[10px] text-center text-[15px] font-semibold leading-[1.25] [transition:background_.18s,border-color_.18s]",
    FOCUS_RING,
    "[&:has(input:focus-visible)]:[outline-offset:2px]",
    on
      ? "border-[#0c1520] bg-[#0c1520] text-white"
      : "border-[#d8dde3] bg-white text-[#0c1520] hover:border-[#3399ff] hover:bg-[#f5fbff]",
  ].join(" ");
export const MX_BLOCK = "min-w-0 max-w-full rounded-[16px] border-[1.5px] border-[#d8dde3] bg-white max-[900px]:hidden";
export const MX_HEAD_STICKY =
  "sticky top-[var(--mx-stick-top)] z-[3] rounded-t-[14px] bg-[#f4f6f8] shadow-[inset_0_-1.5px_0_#d8dde3]";
export const MX_HEAD_SCROLL =
  "min-w-0 overflow-x-auto overflow-y-hidden rounded-t-[14px] [overscroll-behavior-x:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden [&::-webkit-scrollbar]:h-0";
export const MXW =
  "relative z-[1] min-w-0 overflow-x-auto overflow-y-hidden rounded-b-[14px] bg-white [-webkit-overflow-scrolling:touch] [overscroll-behavior-x:none]";
export const MX_TABLE =
  "w-full min-w-[max(100%,calc(11rem_+_var(--mx-cols,1)_*_8.25rem))] table-fixed border-separate border-spacing-0 max-[900px]:min-w-[max(100%,calc(8.25rem_+_var(--mx-cols,1)_*_7.5rem))]";
export const MX_BRAND_COL = "w-[11rem] max-[900px]:w-[8.25rem]";
export const MX_TH_HEAD =
  "h-auto min-h-[52px] bg-[#f4f6f8] px-[8px] py-[10px] text-center align-bottom text-[13px] font-semibold leading-[1.3] text-[#454c53] [overflow-wrap:anywhere]";
export const MX_TH_HEAD_FIRST =
  "sticky left-0 z-[2] w-[11rem] min-w-[11rem] bg-[#f4f6f8] shadow-[1px_0_0_#d8dde3] max-[900px]:w-[8.25rem] max-[900px]:min-w-[8.25rem]";
export const MX_SR_HEAD = "h-0 leading-[0]";
export const MX_SR_TH =
  "static m-0 h-0 max-h-0 min-h-0 w-auto min-w-0 overflow-hidden border-0 bg-transparent p-0 text-[0px] leading-[0] text-transparent shadow-none";
export const MX_ROW = "group/row scroll-mt-[calc(var(--mx-stick-top)_+_96px)]";
export const mxRowHead = (first) =>
  `sticky left-0 z-[1] w-[11rem] min-w-[11rem] bg-white pl-[20px] pr-[16px] text-left text-[16px] font-medium leading-[1.35] shadow-[1px_0_0_#d8dde3] group-hover/row:bg-[#f5fbff] max-[900px]:w-[8.25rem] max-[900px]:min-w-[8.25rem] ${
    first ? "border-t-0" : "border-t-[1.5px] border-t-[#d8dde3]"
  }`;
export const mxCell = (first) =>
  `bg-white p-0 text-center group-hover/row:bg-[#f5fbff] ${first ? "border-t-0" : "border-t-[1.5px] border-t-[#d8dde3]"}`;
export const MXC =
  "flex h-[64px] w-full cursor-pointer items-center justify-center [&:has(input:focus-visible)_span]:[outline:3px_solid_#3399ff] [&:has(input:focus-visible)_span]:[outline-offset:3px]";

// ---------- number breakdown ----------
export const NB = "overflow-hidden rounded-[16px] border-[1.5px] border-[#d8dde3] bg-white";
export const nbRow = (first) =>
  `flex min-h-[72px] items-center gap-[16px] py-[12px] pl-[20px] pr-[16px] ${
    first ? "border-t-0" : "border-t-[1.5px] border-t-[#d8dde3]"
  }`;
export const NB_LABEL = "min-w-0 flex-1 text-[16px] font-medium leading-[1.35] text-[#0c1520]";
export const NB_NUM = "w-[7.5rem] flex-none text-right tabular-nums";
export const NB_ASK = "pb-[14px] pl-[20px] pr-[16px]";
export const NB_ASK_BTN =
  "cursor-pointer border-0 bg-transparent p-0 text-[15px] font-semibold leading-[1.4] text-[#0c1520] underline underline-offset-[3px] hover:text-black focus-visible:[outline:3px_solid_#3399ff] focus-visible:[outline-offset:3px]";

// ---------- messages ----------
export const ERR = "mt-[14px] flex items-start gap-[8px] text-[15px] font-medium leading-[1.45] text-[#c0262d]";
export const ERR_ICON =
  "mt-px h-[18px] w-[18px] flex-none fill-none stroke-current [stroke-linecap:round] [stroke-linejoin:round] [stroke-width:2]";
export const BANNER =
  "flex items-start gap-[12px] rounded-[16px] border-[1.5px] border-[#f0b4b8] bg-[#fdecee] px-[20px] py-[16px] text-[15px] leading-[1.5] text-[#7d1a20] [&_a]:font-semibold [&_a]:text-[#7d1a20] [&_a]:underline-offset-[3px] [&_b]:font-bold";
export const BANNER_ICON =
  "mt-px h-[20px] w-[20px] flex-none fill-none stroke-current [stroke-linecap:round] [stroke-linejoin:round] [stroke-width:2]";
export const STATUS = `mx-auto grid max-w-[520px] justify-items-start gap-[12px] px-[24px] py-[48px] ${RISE}`;
export const STATUS_TITLE = "m-0 text-[24px] font-bold leading-[1.15] tracking-[-0.03em]";
export const STATUS_COPY = "m-0 text-[16px] leading-[1.55] text-[#5b6168]";

// ---------- submit block ----------
export const SUB =
  "flex items-center justify-between gap-[24px] border-t border-[#d8dde3] pt-[44px] max-[900px]:flex-col max-[900px]:items-stretch max-[900px]:gap-[16px] max-[900px]:pt-[32px] max-[900px]:text-center";
export const SUB_TEXT = "m-0 text-[15px] leading-[1.5] text-[#5b6168] [&_b]:font-semibold [&_b]:text-[#0c1520]";

// ---------- confirm dialog ----------
export const CONFIRM_ROOT = `sf-confirm-root ${FONT}`;
export const SCRIM = "fixed inset-0 z-[9998] animate-[sf-fade_.2s_ease_both] bg-[rgba(12,21,32,.62)] motion-reduce:animate-none";
export const DLG_WRAP =
  "pointer-events-none fixed inset-0 z-[9999] flex items-center justify-center p-[20px] max-[640px]:items-end max-[640px]:p-0";
export const dlgClass = (sheet) =>
  `pointer-events-auto relative m-auto w-[min(440px,100%)] rounded-[28px] bg-white p-[36px] text-[#0c1520] motion-reduce:animate-none ${
    sheet
      ? "animate-[sf-sheet_.32s_cubic-bezier(.22,.61,.36,1)_both]"
      : "animate-[sf-pop_.28s_cubic-bezier(.22,.61,.36,1)_both]"
  }`;
export const DLG_TITLE = "m-0 text-[26px] font-bold leading-[1.15] tracking-[-0.03em]";
export const DLG_COPY = "mt-[12px] text-[16px] leading-[1.55] text-[#5b6168] [text-wrap:pretty]";
export const DLG_SUM =
  "mt-[24px] flex items-center justify-between gap-[12px] rounded-[16px] bg-[#f4f6f8] px-[18px] py-[14px] text-[15px] font-medium leading-[1.3]";
export const DLG_ACTIONS = "mt-[28px] flex gap-[10px] max-[640px]:flex-col-reverse";
