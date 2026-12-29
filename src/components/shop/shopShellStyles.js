// Shared shop / surveys utilities formerly in shop.css.

export const SHOP_PAGE =
  "home-page bg-white text-[#0c1520] [--icon:#c9cdd1] [--lime:#c8f53a] [--muted:#8a8f96] [--navy:#0c1520] [font-family:Inter,'Helvetica_Neue',Helvetica,sans-serif] [-moz-osx-font-smoothing:grayscale] [-webkit-font-smoothing:antialiased] shop-page min-h-screen [--qp-azure:#2ed6fd] [--qp-line:#d8dde3] [--qp-soft:#d7f3ff] [--qp-tint:#f5fbff]";
export const SHOP_PIN =
  "home-hero-pin sticky top-0 z-0 h-[calc(100dvh-var(--home-sheet-peek))] [--home-sheet-peek:0px] max-[1024px]:[--home-sheet-peek:calc(5.25rem_+_env(safe-area-inset-bottom,_0px)_+_56px)]";
export const SHOP_HERO =
  "home-hero relative isolate flex h-full max-h-none min-h-full flex-col items-center justify-center overflow-hidden bg-[#16365c] px-[24px] pb-[80px] pt-[108px] after:pointer-events-none after:absolute after:inset-0 after:z-0 after:content-[''] after:[background:linear-gradient(180deg,rgba(8,30,60,0.18)_0%,rgba(8,30,60,0.08)_40%,rgba(8,30,60,0.28)_100%)] max-[640px]:px-[20px] max-[640px]:pb-[72px] max-[640px]:pt-[96px] shop-hero max-[1024px]:justify-start max-[1024px]:!pt-[calc(88px+env(safe-area-inset-top,0px))]";
export const SHOP_SKY =
  "home-hero-sky absolute inset-[-8%] z-0 origin-center bg-cover [background-image:var(--sky)] [background-position:center_18%] motion-reduce:[transform:none!important]";
export const SHOP_MOTION =
  "home-hero-motion shop-hero-motion relative z-[1] w-full max-w-[1180px] motion-reduce:[transform:none!important]";
export const SHOP_HERO_INNER =
  "shop-hero-inner relative z-[1] grid w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-[48px] max-[1024px]:grid-cols-1 max-[1024px]:justify-items-center max-[1024px]:gap-[32px] max-[1024px]:text-center";
export const SHOP_HERO_COPY = "shop-hero-copy max-w-[560px]";
export const SHOP_HERO_H1 =
  "mb-[18px] mt-0 text-[clamp(34px,5vw,62px)] font-bold leading-[1.08] tracking-[-0.038em] text-white";
export const SHOP_HERO_LINE_WRAP = "shop-hero-line-wrap block overflow-hidden";
export const SHOP_HERO_LINE = "shop-hero-line block";
export const SHOP_HERO_P =
  "mb-[28px] mt-0 max-w-[420px] text-[clamp(14px,1.2vw,17px)] font-normal leading-[1.6] text-[rgba(255,255,255,0.92)] max-[1024px]:mx-auto";
export const SHOP_SHEET =
  "home-sheet shop-sheet relative z-[2] mt-0 rounded-t-[88px] bg-white px-0 py-[8px] max-[1024px]:rounded-t-[56px]";
export const SHOP_CATALOG =
  "shop-catalog mx-auto max-w-[1180px] px-[28px] pb-[56px] pt-[8px] max-[640px]:px-[16px] max-[640px]:pb-[40px] max-[640px]:pt-[4px]";
export const SHOP_HEAD =
  "shop-head mb-[28px] grid grid-cols-[minmax(0,1fr)_minmax(220px,300px)] items-start gap-x-[40px] gap-y-[12px] max-[1024px]:grid-cols-1";
export const SHOP_TITLE_ROW = "shop-title-row flex items-center gap-[14px]";
export const SHOP_DOTS = "shop-dots grid shrink-0 grid-cols-[repeat(4,6px)] gap-[4px]";
export const SHOP_DOT = "h-[6px] w-[6px] rounded-[50%] bg-[#16365c] [transform-origin:center]";
export const SHOP_H2 =
  "m-0 text-[clamp(28px,4vw,42px)] font-bold tracking-[-0.035em] text-[#0c1520]";
export const SHOP_HEAD_COPY =
  "shop-head-copy mb-0 ml-[34px] mt-[8px] max-w-[420px] text-[15px] leading-[1.55] text-[#8a8f96] max-[1024px]:ml-0";
export const SHOP_TOOLBAR =
  "shop-toolbar mb-[22px] flex items-center justify-between gap-[16px] max-[640px]:flex-col max-[640px]:items-start";
export const SHOP_SHOWING = "shop-showing m-0 text-[13px] text-[#8a8f96]";
export const SHOP_SORT =
  "shop-sort relative inline-flex items-center gap-[6px] text-[13px] font-semibold text-[#0c1520]";
export const SHOP_SORT_SPAN = "font-medium text-[#8a8f96]";
export const SHOP_SORT_SELECT =
  "cursor-pointer appearance-none border-0 bg-transparent pr-[18px] font-semibold text-[#0c1520] [font:inherit] [font-weight:600] [outline:none]";
export const SHOP_SORT_SVG =
  "pointer-events-none absolute right-0 top-1/2 -translate-y-1/2 text-[#8a8f96]";
export const SHOP_STATUS = "shop-status px-[16px] py-[72px] text-center";
export const SHOP_STATUS_H3 = "mb-[8px] mt-0 text-[20px] font-semibold";
export const SHOP_STATUS_P = "mx-auto mb-[20px] mt-0 max-w-[360px] text-[14px] text-[#8a8f96]";
export const SHOP_SPINNER =
  "shop-spinner mx-auto my-[72px] h-[32px] w-[32px] rounded-[50%] border-2 border-solid border-[#e8eaed] border-t-[#0c1520] [animation:shop-spin_0.7s_linear_infinite] motion-reduce:[animation:none] motion-reduce:[transition:none]";
export const SHOP_FOOT =
  "shop-foot mt-[36px] flex items-center justify-between gap-[16px] max-[640px]:flex-col max-[640px]:items-start";
export const SHOP_SOON = "shop-soon m-0 text-[13px] text-[#8a8f96]";
export const SHOP_PAGER =
  "shop-pager flex items-center gap-[8px] max-[640px]:w-full max-[640px]:flex-wrap max-[640px]:justify-start";
const PAGER_BTN =
  "cursor-pointer rounded-[8px] border-0 bg-transparent px-[12px] py-[8px] text-[13px] font-semibold text-[#0c1520] transition-[color,background-color,transform] duration-200 [font:inherit] [font-size:13px] [font-weight:600] [transition-timing-function:ease] hover:enabled:-translate-y-px disabled:cursor-not-allowed disabled:text-[#c5c9ce] motion-reduce:[transition:none] motion-reduce:hover:enabled:[transform:none]";
export const SHOP_PAGE_PREV = `${PAGER_BTN} shop-page-prev h-[38px] rounded-[10px] bg-[#eef1f4] px-[16px] py-0 disabled:bg-transparent`;
export const SHOP_PAGE_NEXT = `${PAGER_BTN} shop-page-next h-[38px] rounded-[10px] bg-[#16365c] px-[16px] py-0 text-white disabled:bg-[#eef1f4]`;
export const SHOP_PAGE_NUM =
  `${PAGER_BTN} shop-page-num h-[36px] w-[36px] p-0 text-[#5b6168]`;
export const SHOP_PAGE_NUM_ACTIVE =
  `${PAGER_BTN} shop-page-num is-active h-[36px] w-[36px] bg-[#16365c] p-0 text-white`;
export const SURVEYS_LIST = "surveys-list flex flex-col gap-[4px]";
export const SURVEY_ROW = "surveys-row group grid cursor-pointer grid-cols-[56px_minmax(0,1fr)_auto_auto] items-center gap-[18px] rounded-[16px] px-[12px] py-[16px] [transition:transform_0.4s_cubic-bezier(0.22,1,0.36,1),background-color_0.35s_ease] motion-reduce:[animation:none] motion-reduce:[transition:none] max-[760px]:grid-cols-[48px_minmax(0,1fr)_auto] max-[760px]:[grid-template-areas:'icon_copy_view'_'icon_meta_view'] max-[760px]:gap-x-[14px] max-[760px]:gap-y-[6px] max-[760px]:px-0 max-[760px]:py-[14px] hover:-translate-y-[2px] hover:bg-[#f5fbff] [@media(hover:none)]:hover:translate-y-0 [@media(hover:none)]:hover:bg-transparent motion-reduce:hover:[transform:none]";
export const SURVEY_ROW_EXPIRED = "surveys-row group grid cursor-pointer grid-cols-[56px_minmax(0,1fr)_auto_auto] items-center gap-[18px] rounded-[16px] px-[12px] py-[16px] [transition:transform_0.4s_cubic-bezier(0.22,1,0.36,1),background-color_0.35s_ease] motion-reduce:[animation:none] motion-reduce:[transition:none] max-[760px]:grid-cols-[48px_minmax(0,1fr)_auto] max-[760px]:[grid-template-areas:'icon_copy_view'_'icon_meta_view'] max-[760px]:gap-x-[14px] max-[760px]:gap-y-[6px] max-[760px]:px-0 max-[760px]:py-[14px] is-expired cursor-not-allowed opacity-50";
export const SURVEY_ROW_ICON = "surveys-row-icon inline-flex h-[52px] w-[52px] items-center justify-center rounded-[12px] bg-[#d7f3ff] [transition:background-color_0.35s_ease,transform_0.4s_cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.05] group-hover:bg-[#b6e8ff] [@media(hover:none)]:group-hover:scale-100 [@media(hover:none)]:group-hover:bg-[#d7f3ff] motion-reduce:[transition:none] motion-reduce:group-hover:[transform:none] max-[760px]:h-[44px] max-[760px]:w-[44px] max-[760px]:[grid-area:icon]";
export const SURVEY_ROW_ICON_EXPIRED = "surveys-row-icon inline-flex h-[52px] w-[52px] items-center justify-center rounded-[12px] bg-[#d7f3ff] [transition:background-color_0.35s_ease,transform_0.4s_cubic-bezier(0.22,1,0.36,1)] motion-reduce:[transition:none] max-[760px]:h-[44px] max-[760px]:w-[44px] max-[760px]:[grid-area:icon]";
export const SURVEY_ROW_GLYPH = "surveys-row-icon-glyph h-[22px] w-[22px] bg-[#16365c] [mask-position:center] [mask-repeat:no-repeat] [mask-size:contain] [-webkit-mask-position:center] [-webkit-mask-repeat:no-repeat] [-webkit-mask-size:contain]";
export const SURVEY_ROW_COPY = "surveys-row-copy min-w-0 max-[760px]:[grid-area:copy]";
export const SURVEY_ROW_H3 = "m-0 flex flex-wrap items-center gap-[8px] text-[16px] font-semibold tracking-[-0.02em] text-[#0c1520]";
export const SURVEY_ROW_P = "mb-0 mt-[4px] line-clamp-1 text-[13px] leading-[1.45] text-[#8a8f96]";
export const SURVEY_ROW_TAG = "surveys-row-tag rounded-[999px] bg-[#f3f4f6] px-[8px] py-[3px] text-[10px] font-semibold uppercase tracking-[0.04em] text-[#5b6168]";
export const SURVEY_ROW_META = "surveys-row-meta flex items-center gap-[28px] [.home-next-survey_&]:justify-start [.home-next-survey_&]:gap-[14px] max-[760px]:justify-start max-[760px]:gap-[14px] max-[760px]:[grid-area:meta]";
export const SURVEY_ROW_TIME = "surveys-row-time whitespace-nowrap text-right [.home-next-survey_&]:text-left text-[13px] font-medium text-[#5b6168] max-[760px]:text-left";
export const SURVEY_ROW_CREDITS = "surveys-row-credits whitespace-nowrap text-right [.home-next-survey_&]:text-left text-[13px] font-semibold text-[#0c1520] max-[760px]:text-left";
export const SURVEY_ROW_VIEW = "surveys-row-view [.home-next-survey_&]:font-bold [.home-next-survey_&]:normal-case [.home-next-survey_&]:tracking-[0] h-[36px] min-w-[72px] rounded-[999px] border-[1.5px] border-solid border-[#d8dde3] bg-white px-[18px] text-[13px] font-medium text-[#0c1520] [font-family:inherit] [font-size:13px] [font-weight:500] [line-height:1.5] [transition:background-color_0.3s_ease,color_0.3s_ease,border-color_0.3s_ease,transform_0.25s_ease] motion-reduce:[transition:none] max-[760px]:[grid-area:view] cursor-pointer group-hover:border-[#0c1520] group-hover:bg-[#0c1520] group-hover:text-white [@media(hover:none)]:group-hover:border-[#d8dde3] [@media(hover:none)]:group-hover:bg-white [@media(hover:none)]:group-hover:text-[#0c1520] active:enabled:scale-[0.97] motion-reduce:active:enabled:[transform:none] disabled:cursor-not-allowed disabled:opacity-50";
export const SURVEY_ROW_VIEW_EXPIRED = "surveys-row-view [.home-next-survey_&]:font-bold [.home-next-survey_&]:normal-case [.home-next-survey_&]:tracking-[0] h-[36px] min-w-[72px] rounded-[999px] border-[1.5px] border-solid border-[#d8dde3] bg-white px-[18px] text-[13px] font-medium text-[#0c1520] [font-family:inherit] [font-size:13px] [font-weight:500] [line-height:1.5] [transition:background-color_0.3s_ease,color_0.3s_ease,border-color_0.3s_ease,transform_0.25s_ease] motion-reduce:[transition:none] max-[760px]:[grid-area:view] cursor-not-allowed opacity-50";
