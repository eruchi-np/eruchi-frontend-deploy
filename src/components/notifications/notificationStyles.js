// Tailwind class strings shared by the push prompt, install prompt, nav bell and profile toggle.
// Values are the rendered values of the old pushPrompt.css rules.

const POPPINS = "[font-family:Poppins,sans-serif]";

// Bottom card used by PushPrompt and PwaPrompt.
export const PROMPT_CARD =
  "fixed inset-x-4 bottom-[calc(5.25rem_+_env(safe-area-inset-bottom,0px))] z-[60] mx-auto max-w-[24rem] rounded-[1.1rem] bg-[#0f2744] px-[1.15rem] pb-[1.15rem] pt-[1.1rem] text-[#f4f7fb] shadow-[0_18px_40px_rgba(8,20,40,0.35)] md:bottom-6 md:left-auto md:right-6 md:m-0";

export const PROMPT_CLOSE =
  "absolute right-[0.65rem] top-[0.65rem] grid h-7 w-7 cursor-pointer place-items-center rounded-[999px] border-0 bg-[rgba(255,255,255,0.08)] text-[#d7e2ef]";

export const PROMPT_ICON =
  "mb-3 grid h-10 w-10 place-items-center rounded-[0.85rem] bg-[rgba(46,214,253,0.16)] text-[#2ed6fd]";

export const PROMPT_TITLE = `m-0 mb-[0.4rem] pr-6 ${POPPINS} text-[1.05rem] font-bold leading-[1.25]`;
export const PROMPT_SENTENCE = `m-0 mb-4 pr-6 ${POPPINS} text-[0.95rem] font-semibold leading-[1.45]`;
export const PROMPT_COPY = "m-0 mb-4 text-[0.875rem] leading-[1.45] text-[#c5d4e6]";
export const PROMPT_ACTIONS = "flex justify-end gap-[0.6rem]";

const PROMPT_BTN =
  "cursor-pointer rounded-[999px] border-0 px-4 py-[0.55rem] text-[0.875rem] font-semibold disabled:cursor-not-allowed disabled:opacity-[0.65]";
export const PROMPT_PRIMARY = `${PROMPT_BTN} bg-[#2ed6fd] text-[#0b1f3a]`;
export const PROMPT_SECONDARY = `${PROMPT_BTN} bg-transparent text-[#d7e2ef]`;

// Nav bell
export const BELL_WRAP = "relative";
const BELL_BASE =
  "box-border inline-flex h-[42px] w-[42px] cursor-pointer items-center justify-center rounded-[50%] border-[1.5px] border-solid p-0 transition-[transform,background-color,border-color,color] duration-200 [transition-timing-function:ease] hover:-translate-y-px";
export const BELL_LIGHT = `${BELL_BASE} border-[rgba(255,255,255,0.92)] bg-transparent text-white`;
export const BELL_DARK = `${BELL_BASE} border-[#0c1520] bg-[#0c1520] text-white`;

export const PANEL =
  "absolute right-0 top-[calc(100%_+_0.55rem)] z-[80] max-h-[min(70vh,28rem)] w-[min(20.5rem,calc(100vw_-_1.5rem))] overflow-auto rounded-2xl border border-solid border-[rgba(12,21,32,0.08)] bg-white text-[#0c1520] shadow-[0_16px_40px_rgba(8,20,40,0.22)] max-[640px]:fixed max-[640px]:inset-x-3 max-[640px]:top-[max(4.5rem,calc(env(safe-area-inset-top,0px)_+_4.25rem))] max-[640px]:w-auto max-[640px]:max-w-none";
export const PANEL_HEAD =
  "flex items-center justify-between gap-3 border-b border-solid border-[rgba(12,21,32,0.08)] px-4 pb-[0.65rem] pt-[0.85rem]";
export const PANEL_TITLE = `${POPPINS} text-[0.95rem] font-bold`;
export const PANEL_CLOSE =
  "grid h-7 w-7 cursor-pointer place-items-center rounded-[999px] border-0 bg-[rgba(12,21,32,0.06)] text-[#3a516c]";
export const PANEL_ENABLE = "p-4";
export const PANEL_ENABLE_COPY = "m-0 mb-[0.95rem] text-[0.875rem] leading-[1.45] text-[#3a516c]";
export const PANEL_ENABLE_ACTIONS = "flex justify-end gap-2";
export const PANEL_SECONDARY = `${PROMPT_BTN} bg-transparent text-[#3a516c]`;
export const PANEL_LINK =
  "mt-[0.85rem] block w-full cursor-pointer border-0 bg-transparent text-[0.8rem] font-semibold text-[#16365c] underline";
export const PANEL_LIST = "m-0 list-none px-0 pb-2 pt-[0.35rem]";
export const PANEL_ITEM =
  "flex w-full cursor-pointer flex-col items-start gap-[0.2rem] border-0 bg-transparent px-4 py-3 text-left hover:bg-[rgba(22,54,92,0.05)]";
export const PANEL_ITEM_TITLE = "text-[0.875rem] font-bold text-[#0c1520]";
export const PANEL_ITEM_BODY = "text-[0.8rem] leading-[1.4] text-[#3a516c]";
export const PANEL_ITEM_META = "text-[0.72rem] text-[#8a8f96]";
export const PANEL_EMPTY =
  "m-0 px-4 pb-5 pt-[1.1rem] text-[0.875rem] leading-[1.45] text-[#3a516c]";

// Profile toggle
export const SETTINGS_GLYPH =
  "grid h-9 w-9 shrink-0 place-items-center rounded-[0.7rem] bg-[rgba(22,54,92,0.08)] text-[#16365c]";
