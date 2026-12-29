// Tailwind class strings shared by the brand portal auth pages, account page and dashboard shell.
// Values are the rendered values of the old ruchiAuth.css / ruchiShell.css rules.
// Colours and radii still come from the CSS variables in ruchiTokens.css.

// ---------------------------------------------------------------- buttons
// Round buttons (auth pages, account page, staff error states).
// Add w-full (or your own width) at the call site.
const BTN_COMMON =
  "inline-flex cursor-pointer items-center justify-center gap-[0.4rem] rounded-[999px] border border-solid font-[650] no-underline transition-[background,border-color,filter] duration-150 [transition-timing-function:ease] disabled:cursor-not-allowed disabled:opacity-50";

export const AUTH_BTN = `${BTN_COMMON} border-[color:var(--line)] bg-[color:var(--surface)] px-[1.15rem] py-[0.7rem] text-[0.9rem] text-[color:var(--ink)] hover:border-[color-mix(in_oklab,var(--primary)_40%,white)] hover:bg-[color-mix(in_oklab,var(--primary)_12%,white)]`;

export const AUTH_BTN_PRIMARY = `${BTN_COMMON} border-[color:var(--primary)] bg-[color:var(--primary)] px-[1.2rem] py-[0.82rem] text-[0.95rem] text-white hover:border-[color-mix(in_oklab,var(--primary)_40%,white)] hover:bg-[color-mix(in_oklab,var(--primary)_12%,white)] hover:enabled:border-[color:var(--primary)] hover:enabled:bg-[color:var(--primary)] hover:enabled:text-white hover:enabled:brightness-90 active:enabled:border-[color:var(--primary)] active:enabled:bg-[color:var(--primary)] active:enabled:text-white active:enabled:brightness-90`;

// ---------------------------------------------------------------- logo
// Auth pages pass their own sizing; the account rail uses LOGO_RAIL.
export const LOGO_RAIL = "block h-[2.35rem] w-auto max-w-full object-contain [object-position:left_center]";
export const LOGO_AUTH_SIDE =
  "block h-[clamp(2.75rem,4.2vw,3.35rem)] w-auto max-w-[min(100%,18rem)] max-[900px]:h-8";
export const LOGO_AUTH_FORM = "block h-10 w-auto max-w-[15rem]";

// Small caps label above page titles
export const RAIL_LABEL =
  "text-[0.65rem] font-[650] uppercase tracking-[0.08em] text-[color:var(--ink-3)]";

// ---------------------------------------------------------------- auth shell
export const AUTH_ROOT =
  "grid min-h-[100dvh] grid-cols-[minmax(280px,0.92fr)_minmax(0,1.18fr)] bg-[color:var(--page)] text-[color:var(--ink)] max-[900px]:grid-cols-1";

export const AUTH_SIDE =
  "relative isolate flex flex-col gap-7 overflow-hidden bg-[linear-gradient(160deg,#16365c_0%,#1a4f8a_48%,#2a6cb0_100%)] px-[2.75rem] py-10 text-[#f4f7fb] max-[900px]:min-h-[auto] max-[900px]:gap-[0.55rem] max-[900px]:px-5 max-[900px]:pb-[1.2rem] max-[900px]:pt-[1.15rem]";

export const AUTH_GLOW =
  "pointer-events-none absolute bottom-auto left-auto right-[-12%] top-[-22%] h-[58%] w-[72%] animate-[ri-auth-glow_14s_var(--ease)_infinite_alternate] bg-[radial-gradient(closest-side,color-mix(in_oklab,#2efdd4_42%,transparent),transparent_72%)] opacity-70 motion-reduce:animate-none max-[900px]:hidden";
export const AUTH_GLOW_ALT =
  "pointer-events-none absolute bottom-[-28%] left-[-18%] right-auto top-auto h-[50%] w-[65%] animate-[ri-auth-glow-alt_18s_var(--ease)_infinite_alternate] bg-[radial-gradient(closest-side,color-mix(in_oklab,#c8f53a_28%,transparent),transparent_70%)] opacity-40 motion-reduce:animate-none max-[900px]:hidden";

export const AUTH_MOTIF =
  "pointer-events-none absolute inset-x-0 bottom-0 z-0 flex h-[min(42vh,22rem)] items-end gap-[0.65rem] bg-[linear-gradient(to_top,color-mix(in_oklab,#16365c_55%,transparent),transparent_70%)] px-10 pb-8 pt-0 opacity-60 max-[900px]:hidden";

const BAR =
  "flex-1 origin-bottom scale-y-0 rounded-t-[0.55rem] will-change-[transform,opacity] motion-reduce:transform-none motion-reduce:will-change-auto";
export const AUTH_BARS = [
  `${BAR} h-[42%] bg-[color-mix(in_oklab,#fff_45%,#2efdd4)]`,
  `${BAR} h-[68%] bg-[#2efdd4] opacity-[0.85]`,
  `${BAR} h-[52%] bg-[color-mix(in_oklab,#fff_55%,#c8f53a)]`,
  `${BAR} h-[88%] bg-[#c8f53a] opacity-[0.95]`,
  `${BAR} h-[58%] bg-[color-mix(in_oklab,#fff_70%,#2efdd4)]`,
];

export const AUTH_SIDE_TOP =
  "relative z-[1] mt-[0.15rem] flex max-w-[22rem] flex-col gap-[1.35rem] max-[900px]:m-0 max-[900px]:max-w-none max-[900px]:gap-0";
export const AUTH_SIDE_LOGO =
  "animate-[ri-auth-logo-in_0.85s_var(--ease)_both] motion-reduce:animate-none";
export const AUTH_SIDE_BRAND = "flex flex-col gap-[0.7rem] max-[900px]:hidden";
export const AUTH_SIDE_TITLE =
  "m-0 animate-[ri-auth-rise_0.7s_var(--ease)_0.18s_both] text-[clamp(1.4rem,2.2vw,1.85rem)] font-[650] leading-[1.2] tracking-[-0.03em] text-[color-mix(in_oklab,#fff_94%,transparent)] motion-reduce:animate-none";
export const AUTH_SIDE_LEDE =
  "m-0 animate-[ri-auth-rise_0.7s_var(--ease)_0.3s_both] text-[0.98rem] leading-[1.55] text-[color-mix(in_oklab,#fff_74%,transparent)] motion-reduce:animate-none";
export const AUTH_SIDE_POINTS =
  "relative z-[1] mx-0 mb-0 mt-[0.35rem] grid animate-[ri-auth-rise_0.7s_var(--ease)_0.42s_both] list-none gap-[0.55rem] p-0 motion-reduce:animate-none";
export const AUTH_SIDE_POINT =
  "flex items-center gap-[0.55rem] text-[0.85rem] font-[550] text-[color-mix(in_oklab,#fff_82%,transparent)] before:h-[0.4rem] before:w-[0.4rem] before:shrink-0 before:rounded-[999px] before:bg-[color:var(--primary)] before:content-['']";

export const AUTH_MAIN =
  "grid place-items-center bg-[radial-gradient(90%_60%_at_100%_0%,color-mix(in_oklab,#2efdd4_12%,transparent),transparent_55%),linear-gradient(180deg,#f7f9fc,#fff)] px-7 py-[2.75rem] max-[900px]:[place-items:start_center] max-[900px]:px-4 max-[900px]:pb-9 max-[900px]:pt-5";

export const AUTH_PANEL =
  "w-full max-w-[24.5rem] animate-[ri-auth-rise_0.65s_var(--ease)_0.05s_both] rounded-[calc(var(--r-card)_+_4px)] border border-solid border-[color:var(--line)] bg-[color:var(--surface)] px-[1.55rem] pb-6 pt-[1.65rem] [box-shadow:var(--shadow-pop)] motion-reduce:animate-none max-[900px]:max-w-[28rem] max-[900px]:px-[1.2rem] max-[900px]:pb-5 max-[900px]:pt-[1.35rem]";

export const AUTH_FORM_BRAND = "mb-[1.15rem] flex flex-col items-start";
export const AUTH_H1 =
  "m-0 text-[clamp(1.45rem,2vw,1.7rem)] font-bold leading-[1.15] tracking-[-0.03em]";
export const AUTH_H1_SECONDARY =
  "m-0 text-[1.15rem] font-bold leading-[1.15] tracking-[-0.02em] text-[color:var(--ink)]";
export const AUTH_SUB =
  "mx-0 mb-5 mt-[0.4rem] text-[0.9rem] leading-[1.45] text-[color:var(--ink-2)]";
export const AUTH_FOOT =
  "mt-[1.2rem] text-[0.82rem] leading-[1.5] text-[color:var(--ink-3)] [&_a:hover]:underline [&_a:hover]:underline-offset-[3px] [&_a]:font-semibold [&_a]:text-[color:var(--primary-ink)] [&_a]:no-underline";
export const AUTH_MSG = "py-6 text-center";

// ---------------------------------------------------------------- auth form
export const AUTH_FORM = "grid w-full gap-[0.9rem]";
export const AUTH_FIELD = "grid w-full gap-[0.35rem]";
export const AUTH_LABEL =
  "mb-2 block text-[0.82rem] font-[650] normal-case tracking-[0] text-[color:var(--ink-2)]";
export const AUTH_INPUT =
  "h-[56px] w-full rounded-[var(--r-ctl)] border border-solid border-[color:var(--line)] bg-white px-[0.85rem] py-[0.72rem] text-[0.95rem] font-medium text-[color:var(--ink)] transition-[border-color,box-shadow] duration-150 [outline:none] [transition-timing-function:ease] hover:border-[color:var(--line-2)] focus:border-[color:var(--primary)] focus:shadow-[0_0_0_3px_var(--primary-soft)]";
export const AUTH_INPUT_PW =
  "h-[56px] w-full rounded-[var(--r-ctl)] border border-solid border-[color:var(--line)] bg-white py-[0.72rem] pl-[0.85rem] pr-[2.75rem] text-[0.95rem] font-medium text-[color:var(--ink)] transition-[border-color,box-shadow] duration-150 [outline:none] [transition-timing-function:ease] hover:border-[color:var(--line-2)] focus:border-[color:var(--primary)] focus:shadow-[0_0_0_3px_var(--primary-soft)]";
export const AUTH_ERROR =
  "m-0 rounded-[var(--r-ctl)] bg-[color-mix(in_oklab,var(--bad)_8%,white)] px-[0.8rem] py-[0.65rem] text-[0.85rem] font-[550] text-[color:var(--bad)]";
export const AUTH_ACTIONS = "mt-3 flex w-full flex-wrap gap-[10px]";
export const AUTH_LINK =
  "text-[0.78rem] font-semibold text-[color:var(--primary-ink)] no-underline hover:underline hover:underline-offset-[3px]";
export const AUTH_LINK_FORGOT = `${AUTH_LINK} mt-[0.15rem] inline-block justify-self-start`;
export const AUTH_OR =
  "my-[1.1rem] flex items-center gap-3 text-[0.72rem] font-bold uppercase tracking-[0.08em] text-[color:var(--ink-3)] before:h-px before:flex-1 before:bg-[color:var(--line)] before:content-[''] after:h-px after:flex-1 after:bg-[color:var(--line)] after:content-['']";
export const AUTH_GOOGLE_WRAP = "w-full max-w-full overflow-hidden";
export const AUTH_GOOGLE =
  "min-h-[2.75rem] w-full max-w-full overflow-hidden [&>div]:!max-w-full [&_iframe]:!max-w-full";

// Password eye toggle
export const PW_WRAP = "relative";
export const PW_TOGGLE =
  "absolute right-[0.45rem] top-1/2 -translate-y-1/2 cursor-pointer rounded-[0.4rem] border-0 bg-transparent p-[0.35rem] text-[color:var(--ink-3)] hover:bg-[color-mix(in_oklab,var(--primary)_8%,white)] hover:text-[color:var(--ink)]";
export const PW_TOGGLE_PLAIN =
  "absolute right-[0.45rem] top-1/2 -translate-y-1/2 cursor-pointer rounded-[0.4rem] border-0 bg-transparent p-[0.35rem] text-[color:var(--ink-3)]";

// ---------------------------------------------------------------- account page
export const ACCOUNT_PAGE =
  "grid min-h-[100dvh] grid-cols-[15.5rem_minmax(0,1fr)] bg-[color:var(--page)] max-[860px]:grid-cols-1";
export const ACCOUNT_RAIL =
  "sticky top-0 flex h-[100dvh] flex-col gap-5 [align-self:start] border-r border-solid border-[color:var(--line)] bg-[color:var(--rail)] px-[0.85rem] pb-[1.1rem] pt-[0.9rem] max-[860px]:relative max-[860px]:h-auto max-[860px]:border-b max-[860px]:border-r-0";
export const ACCOUNT_LOGO = "cursor-pointer border-0 bg-transparent p-0 text-left";
export const ACCOUNT_NAV =
  "flex flex-1 flex-col gap-[0.2rem] max-[860px]:flex-row max-[860px]:flex-wrap";
const NAV_ITEM =
  "rounded-[var(--r-ctl)] px-[0.7rem] py-[0.55rem] text-left text-[0.9rem]";
export const ACCOUNT_NAV_BTN = `${NAV_ITEM} cursor-pointer border-0 bg-transparent font-[550] text-[color:var(--ink-2)] hover:bg-[color-mix(in_oklab,var(--primary)_14%,white)] hover:text-[color:var(--ink)]`;
export const ACCOUNT_NAV_BTN_ACTIVE = `${NAV_ITEM} cursor-pointer border-0 bg-[color:var(--primary)] font-[650] text-white`;
export const ACCOUNT_NAV_EXT = `${NAV_ITEM} font-[550] text-[color:var(--ink-2)] no-underline hover:bg-[color-mix(in_oklab,var(--primary)_14%,white)] hover:text-[color:var(--ink)]`;
export const ACCOUNT_LOGOUT =
  "cursor-pointer rounded-[999px] border-0 bg-[#e11d48] px-4 py-3 text-[0.72rem] font-bold uppercase tracking-[0.1em] text-white shadow-[0_8px_20px_rgba(225,29,72,0.28)] hover:brightness-95";
export const ACCOUNT_MAIN = "max-w-[44rem] px-7 pb-10 pt-6 max-[860px]:p-5";
export const ACCOUNT_HEADER = "mb-5 flex flex-wrap items-start justify-between gap-4";
export const ACCOUNT_H1 = "mx-0 mb-0 mt-[0.15rem] text-[1.75rem] font-bold tracking-[-0.03em]";
export const ACCOUNT_LEAD =
  "mx-0 mb-0 mt-[0.35rem] max-w-[28rem] text-[0.9rem] leading-[1.45] text-[color:var(--ink-2)]";
export const ACCOUNT_CHIPS = "flex flex-wrap gap-[0.4rem]";
export const ACCOUNT_CHIP =
  "inline-flex items-center rounded-[999px] border border-solid border-[color:var(--primary-line)] bg-[color:var(--primary-soft)] px-[0.7rem] py-[0.28rem] text-[0.75rem] font-[650] text-[color:var(--primary-ink)]";
export const ACCOUNT_PANEL =
  "mb-[0.85rem] rounded-[var(--r-card)] border border-solid border-[color:var(--line)] bg-[color:var(--surface)] px-[1.15rem] py-[1.1rem]";
export const ACCOUNT_H2 = "mx-0 mb-[0.85rem] mt-0 text-[0.95rem] font-bold tracking-[-0.02em]";
export const ACCOUNT_FACTS = "m-0 grid gap-[0.85rem]";
export const ACCOUNT_DT =
  "text-[0.68rem] font-bold uppercase tracking-[0.08em] text-[color:var(--ink-3)]";
export const ACCOUNT_DD = "mx-0 mb-0 mt-[0.2rem] text-[0.95rem] font-semibold";
export const ACCOUNT_FORM = "grid gap-[0.85rem]";
export const ACCOUNT_LABEL =
  "grid gap-[0.35rem] text-[0.8rem] font-[650] text-[color:var(--ink-2)]";
export const ACCOUNT_INPUT =
  "rounded-[var(--r-ctl)] border border-solid border-[color:var(--line)] bg-white px-[0.85rem] py-[0.7rem] text-[0.95rem] text-[color:var(--ink)] [outline:none] focus:border-[color:var(--primary)] focus:shadow-[0_0_0_3px_var(--primary-soft)]";
export const ACCOUNT_INPUT_PW = `${ACCOUNT_INPUT} w-full pr-[2.75rem]`;
export const ACCOUNT_SAVE = `${AUTH_BTN_PRIMARY} min-w-[10rem] justify-self-start`;
export const ACCOUNT_QUICK = "flex flex-wrap gap-[0.55rem]";
export const ACCOUNT_BANNER =
  "mx-0 mb-[0.85rem] mt-0 rounded-[var(--r-ctl)] px-[0.85rem] py-[0.7rem] text-[0.85rem] font-[550]";
export const ACCOUNT_BANNER_OK = `${ACCOUNT_BANNER} bg-[color-mix(in_oklab,var(--good)_10%,white)] text-[color:var(--good)]`;
export const ACCOUNT_BANNER_BAD = `${ACCOUNT_BANNER} bg-[color-mix(in_oklab,var(--bad)_8%,white)] text-[color:var(--bad)]`;

// ---------------------------------------------------------------- dashboard shell
export const DASH_SHELL = "min-h-screen pl-[17.5rem] max-[1023px]:pl-0";
const DASH_RAIL =
  "flex-col gap-[0.95rem] overflow-y-auto overflow-x-hidden overscroll-contain border-r border-[color:var(--line)] bg-[color:var(--rail)] px-[0.95rem] pb-[1.1rem] pt-[0.85rem] [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:h-0 [&::-webkit-scrollbar]:w-0 [&::-webkit-scrollbar]:hidden";
export const DASH_RAIL_DRAWER = `${DASH_RAIL} absolute left-0 top-0 flex h-full w-[min(20rem,90vw)] shadow-xl`;
export const dashRailFixed = (adminChrome) =>
  `${DASH_RAIL} fixed left-0 z-40 hidden w-[17.5rem] lg:flex ${adminChrome ? "top-[5.5rem] h-[calc(100vh-5.5rem)] max-h-[calc(100vh-5.5rem)]" : "top-0 h-screen max-h-screen"}`;
export const DASH_RAIL_BRAND = "flex min-w-0 flex-col gap-[0.2rem]";
export const DASH_NAV = "flex flex-col gap-[0.2rem]";
const DASH_NAV_BTN = "rounded-[var(--r-ctl)] px-[0.7rem] py-[0.55rem] text-left text-[0.9rem] font-[550] cursor-pointer";
export const DASH_NAV_BTN_IDLE = `${DASH_NAV_BTN} bg-transparent text-[color:var(--ink-2)] hover:bg-[color:color-mix(in_oklab,var(--primary)_18%,white)] hover:text-[color:var(--ink)] active:bg-[color:color-mix(in_oklab,var(--primary)_28%,white)] active:text-[color:var(--ink)]`;
export const DASH_NAV_BTN_ACTIVE = `${DASH_NAV_BTN} bg-[color:var(--primary)] text-white hover:[filter:brightness(0.92)] active:[filter:brightness(0.86)]`;
export const DASH_MAIN = "flex min-w-0 flex-col bg-[color:var(--page)]";
export const DASH_TOPBAR =
  "sticky top-0 z-30 flex flex-wrap items-center justify-between gap-x-4 gap-y-3 border-b border-[color:var(--line)] bg-[color:color-mix(in_oklab,var(--surface)_92%,transparent)] px-5 py-[0.85rem] [backdrop-filter:blur(10px)] max-[1023px]:hidden";
export const DASH_TOPBAR_H1 = "m-0 text-[1.15rem] font-bold tracking-[-0.02em]";
export const DASH_TOPBAR_ACTIONS = "flex flex-wrap items-center gap-2";
export const DASH_STAFF_NAV = "mr-1 hidden items-center gap-[0.35rem] sm:flex";
const DASH_BTN =
  "inline-flex items-center gap-[0.4rem] rounded-[999px] border border-[color:var(--line)] px-[0.85rem] py-[0.45rem] text-[0.8rem] font-semibold cursor-pointer disabled:cursor-not-allowed disabled:opacity-[0.45]";
export const DASH_BTN_IDLE = `${DASH_BTN} bg-[color:var(--surface)] text-[color:var(--ink-2)] hover:[background-color:color-mix(in_oklab,var(--primary)_16%,white)] hover:[border-color:color-mix(in_oklab,var(--primary)_45%,white)] hover:text-[color:var(--ink)] active:[background-color:color-mix(in_oklab,var(--primary)_26%,white)] active:text-[color:var(--ink)]`;
export const DASH_BTN_LINK = `${DASH_BTN_IDLE} no-underline`;
export const DASH_BTN_CURRENT = `${DASH_BTN} [background-color:color-mix(in_oklab,var(--primary)_18%,white)] [border-color:color-mix(in_oklab,var(--primary)_45%,white)] text-[color:var(--ink)]`;
export const DASH_BTN_PRIMARY = `${DASH_BTN} border-[color:var(--primary)] bg-[color:var(--primary)] text-white hover:[filter:brightness(0.9)] focus-visible:[filter:brightness(0.9)] active:[filter:brightness(0.9)]`;
export const DASH_SEGMENT = "inline-flex rounded-[999px] border border-[color:var(--line)] bg-white p-[0.15rem]";
const DASH_SEGMENT_BTN = "rounded-[999px] px-3 py-[0.35rem] text-[0.75rem] font-[650] cursor-pointer";
export const DASH_SEGMENT_BTN_OFF = `${DASH_SEGMENT_BTN} bg-transparent text-[color:var(--ink-2)]`;
export const DASH_SEGMENT_BTN_ON = `${DASH_SEGMENT_BTN} bg-[color:var(--primary)] text-white`;
export const DASH_PANEL = "flex flex-col gap-4 px-5 pb-10 pt-4";
const DASH_CARD =
  "rounded-[var(--r-card)] border border-[color:var(--line)] px-[1.1rem] py-4 [box-shadow:var(--shadow-pop)]";
export const DASH_CARD_PLAIN = `${DASH_CARD} bg-[color:var(--surface)]`;
export const DASH_CARD_TIP = "rounded-[var(--r-card)] border border-[color:var(--primary-line)] bg-[color:var(--primary-soft)] px-[1.1rem] py-4 [box-shadow:var(--shadow-pop)]";
export const DASH_WARN =
  "rounded-[var(--r-card)] bg-[color:var(--warn-bg)] px-4 py-3 text-[0.875rem] text-[color:var(--warn-ink)]";
export const DASH_MOBILE_BAR =
  "sticky z-50 hidden items-center justify-between gap-3 border-b border-[color:var(--line)] bg-[color:var(--surface)] px-4 py-3 max-[1023px]:flex";
