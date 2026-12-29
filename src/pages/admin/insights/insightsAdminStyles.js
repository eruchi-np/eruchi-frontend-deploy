// Values are the rendered values of the old insightsAdmin.css rules.

export const ADM_ROOT =
  "[--ri-admin-rail:#f4f6f9] [--ri-admin-ink:#0f1b2d] [--ri-admin-muted:#5d6879] [--ri-admin-line:#e2e7ee] [--ri-admin-primary:#1b2a4a] flex h-[100dvh] min-h-[100dvh] flex-col overflow-hidden bg-[#f8fafc] text-[color:var(--ri-admin-ink)] max-[900px]:h-auto max-[900px]:overflow-visible";
export const ADM_SHELL =
  "grid min-h-0 flex-1 grid-cols-[15rem_minmax(0,1fr)] max-[900px]:flex-none max-[900px]:grid-cols-1";
export const ADM_RAIL =
  "flex h-auto min-h-0 flex-col gap-4 self-stretch overflow-hidden border-r border-solid border-[color:var(--ri-admin-line)] bg-[color:var(--ri-admin-rail)] px-[0.85rem] py-[1.1rem] max-[900px]:overflow-visible max-[900px]:border-b max-[900px]:border-r-0";
export const ADM_RAIL_BRAND = "text-[color:var(--ri-admin-ink)]";
export const ADM_RAIL_H1 = "m-0 text-[0.95rem] font-bold leading-[1.25] text-[color:var(--ri-admin-ink)]";
export const ADM_RAIL_P = "mb-0 ml-0 mr-0 mt-[0.2rem] text-[0.7rem] uppercase tracking-[0.06em] text-[color:var(--ri-admin-muted)]";
export const ADM_NAV = "flex flex-1 flex-col gap-[0.2rem] max-[900px]:flex-none max-[900px]:flex-row max-[900px]:flex-wrap";
const ADM_NAV_LINK = "block rounded-lg px-[0.7rem] py-[0.55rem] text-[0.875rem] font-[550] no-underline";
export const ADM_NAV_LINK_IDLE = `${ADM_NAV_LINK} text-[color:var(--ri-admin-muted)] hover:bg-[#e8edf4] hover:text-[color:var(--ri-admin-ink)]`;
export const ADM_NAV_LINK_ACTIVE = `${ADM_NAV_LINK} bg-[color:var(--ri-admin-primary)] text-white`;
export const ADM_RAIL_FOOTER = "mt-auto flex flex-col gap-2";
export const ADM_LOGOUT =
  "cursor-pointer rounded-[999px] border-0 bg-[#e11d48] px-4 py-3 text-[0.72rem] font-bold uppercase tracking-[0.1em] text-white [box-shadow:0_8px_20px_rgba(225,29,72,0.28)] hover:[filter:brightness(0.95)]";
export const ADM_MAIN = "min-h-0 min-w-0 overflow-y-auto px-6 pb-10 pt-5 max-[900px]:overflow-visible";
export const ADM_TOOLBAR = "mb-4 flex flex-wrap items-center justify-between gap-3";
export const ADM_TOOLBAR_H2 = "m-0 text-[1.25rem] font-bold text-[color:var(--ri-admin-ink)]";
export const ADM_ACTIONS = "flex flex-wrap gap-2";
export const ADM_ACTIONS_FORM = "grid flex-wrap gap-3";
const ADM_BTN_BASE = "cursor-pointer rounded-[999px] border border-solid px-[0.9rem] py-[0.45rem] text-[0.8rem] font-semibold";
export const ADM_BTN = `${ADM_BTN_BASE} border-[color:var(--ri-admin-line)] bg-white text-[color:var(--ri-admin-ink)] hover:bg-[#eef2f7]`;
export const ADM_BTN_PRIMARY = `${ADM_BTN_BASE} border-[color:var(--ri-admin-primary)] bg-[color:var(--ri-admin-primary)] text-white hover:bg-[color:var(--ri-admin-primary)] hover:text-white hover:[filter:brightness(0.92)]`;
export const ADM_BTN_DANGER = `${ADM_BTN_BASE} border-[#f2c8c4] bg-white text-[#b42318] hover:bg-[#eef2f7]`;
export const ADM_CARD = "rounded-[0.85rem] border border-solid border-[color:var(--ri-admin-line)] bg-white p-4";
export const ADM_GRID = "mb-4 grid grid-cols-[repeat(auto-fill,minmax(11rem,1fr))] gap-[0.85rem]";
export const ADM_STAT = "rounded-[0.85rem] border border-solid border-[color:var(--ri-admin-line)] bg-white px-4 py-[0.9rem]";
export const ADM_STAT_SPAN = "block text-[0.7rem] uppercase tracking-[0.06em] text-[color:var(--ri-admin-muted)]";
export const ADM_STAT_STRONG = "mt-[0.35rem] block text-[1.4rem]";
export const ADM_STAT_STRONG_SM = "mt-[0.35rem] block text-base";
export const ADM_STAT_LINK = `${ADM_STAT} block text-inherit no-underline [transition:border-color_0.15s_ease,box-shadow_0.15s_ease,transform_0.15s_ease] hover:border-[#c5cedb] hover:[box-shadow:0_6px_18px_rgba(15,27,45,0.06)] hover:-translate-y-px`;
export const ADM_STAT_EM = "mt-[0.45rem] block text-[0.72rem] font-semibold not-italic text-[#3b82f6]";
export const ADM_OVERVIEW_PANELS = "mt-1 grid grid-cols-[repeat(auto-fit,minmax(16rem,1fr))] gap-[0.85rem]";
export const ADM_KV = "m-0 grid gap-[0.55rem]";
export const ADM_KV_ROW = "flex items-baseline justify-between gap-4 text-[0.875rem]";
export const ADM_KV_DT = "m-0 font-medium text-[color:var(--ri-admin-muted)]";
export const ADM_KV_DD = "m-0 font-bold text-[color:var(--ri-admin-ink)]";
export const ADM_CHECKLIST = "m-0 grid list-none gap-[0.55rem] p-0";
export const ADM_CHECK_ITEM = "flex items-center gap-[0.55rem] text-[0.875rem] text-[color:var(--ri-admin-ink)]";
export const ADM_CHECK_ITEM_DONE = "flex items-center gap-[0.55rem] text-[0.875rem] text-[color:var(--ri-admin-muted)]";
export const ADM_CHECK_LINK = "font-semibold text-[#1d4ed8] no-underline hover:underline";
export const ADM_TABLE = "w-full border-collapse text-[0.875rem]";
export const ADM_TH =
  "border-b border-solid border-[color:var(--ri-admin-line)] px-2 py-[0.65rem] text-left align-top text-[0.7rem] uppercase tracking-[0.05em] text-[color:var(--ri-admin-muted)]";
export const ADM_TD = "border-b border-solid border-[color:var(--ri-admin-line)] px-2 py-[0.65rem] text-left align-top";
export const ADM_FORM = "grid gap-3";
export const ADM_LABEL = "grid gap-[0.3rem] text-[0.8rem] font-semibold text-[color:var(--ri-admin-muted)]";
export const ADM_LABEL_NOGAP = "grid gap-0 text-[0.8rem] font-semibold text-[color:var(--ri-admin-muted)]";
export const ADM_LABEL_ROW = "flex flex-row items-center gap-[0.3rem] text-[0.8rem] font-semibold text-[color:var(--ri-admin-muted)]";
export const ADM_FIELD =
  "rounded-lg border border-solid border-[color:var(--ri-admin-line)] bg-white px-[0.7rem] py-[0.55rem] text-[0.875rem] text-[color:var(--ri-admin-ink)]";
export const ADM_TEXTAREA = `${ADM_FIELD} min-h-[4.5rem] resize-y`;
export const ADM_MODAL = "fixed inset-0 z-[80] grid place-items-center bg-[rgba(15,27,45,0.4)] p-4";
export const ADM_MODAL_CARD = "w-[min(32rem,100%)] rounded-2xl bg-white p-[1.1rem] [box-shadow:0_20px_50px_rgba(15,27,45,0.2)]";
const ADM_PILL = "inline-flex items-center rounded-[999px] px-[0.55rem] py-[0.15rem] text-[0.7rem] font-bold";
export const ADM_PILL_ON = `${ADM_PILL} bg-[#e8f7ee] text-[#067647]`;
export const ADM_PILL_OFF = `${ADM_PILL} bg-[#fef3f2] text-[#b42318]`;
export const ADM_SWATCH = "inline-block h-[0.85rem] w-[0.85rem] rounded-[999px] border border-solid border-[rgba(15,27,45,0.15)]";
export const ADM_TOPNAV =
  "flex shrink-0 flex-wrap items-center gap-x-4 gap-y-3 border-b border-solid border-[color:var(--ri-admin-line)] bg-white px-[1.1rem] py-3";
export const ADM_TOPNAV_BRAND = "mr-2 flex items-baseline gap-[0.45rem]";
export const ADM_TOPNAV_STRONG = "text-[0.95rem]";
export const ADM_TOPNAV_SPAN = "text-[0.7rem] uppercase tracking-[0.08em] text-[color:var(--ri-admin-muted)]";
export const ADM_TOPNAV_LINKS = "flex flex-1 flex-wrap gap-[0.35rem]";
const ADM_TOPNAV_LINK = "rounded-[999px] px-[0.85rem] py-[0.4rem] text-[0.8rem] font-[650] no-underline";
export const ADM_TOPNAV_LINK_IDLE = `${ADM_TOPNAV_LINK} text-[color:var(--ri-admin-muted)] hover:bg-[#eef2f7] hover:text-[color:var(--ri-admin-ink)]`;
export const ADM_TOPNAV_LINK_ACTIVE = `${ADM_TOPNAV_LINK} bg-[color:var(--ri-admin-primary)] text-white`;
