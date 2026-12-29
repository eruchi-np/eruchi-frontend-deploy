// Shared home shell and pill utilities formerly in homepage.css.

export const HOME_PAGE =
  "home-page bg-white text-[#0c1520] [--icon:#c9cdd1] [--lime:#c8f53a] [--muted:#8a8f96] [--navy:#0c1520] [font-family:Inter,'Helvetica_Neue',Helvetica,sans-serif] [-moz-osx-font-smoothing:grayscale] [-webkit-font-smoothing:antialiased]";
export const HOME_STAGE = "home-stage relative";
export const HOME_PIN =
  "home-hero-pin sticky top-0 z-0 h-[calc(100dvh-var(--home-sheet-peek))] [--home-sheet-peek:0px] max-[1024px]:[--home-sheet-peek:calc(5.25rem_+_env(safe-area-inset-bottom,_0px)_+_56px)]";
export const HOME_HERO =
  "home-hero relative isolate flex h-full max-h-none min-h-full flex-col items-center justify-center overflow-hidden bg-[#16365c] px-[24px] pb-[80px] pt-[108px] after:pointer-events-none after:absolute after:inset-0 after:z-0 after:content-[''] after:[background:linear-gradient(180deg,rgba(8,30,60,0.18)_0%,rgba(8,30,60,0.08)_40%,rgba(8,30,60,0.28)_100%)] max-[640px]:px-[20px] max-[640px]:pb-[72px] max-[640px]:pt-[96px]";
export const HOME_SKY =
  "home-hero-sky absolute inset-[-8%] z-0 origin-center bg-cover [background-image:var(--sky)] [background-position:center_18%] motion-reduce:[transform:none!important]";
export const HOME_MOTION = "home-hero-motion relative z-[1] motion-reduce:[transform:none!important]";
export const HOME_SHEET =
  "home-sheet relative z-[2] mt-0 rounded-t-[88px] bg-white pt-[56px] max-[1024px]:rounded-t-[56px]";

export const HOME_PILL =
  "home-pill inline-flex cursor-pointer appearance-none items-center justify-center rounded-[999px] border-0 text-[12px] font-bold uppercase leading-none tracking-[0.12em] no-underline transition-[transform,box-shadow,background-color,color] duration-[250ms] [text-decoration:none!important] [transition-timing-function:ease] hover:-translate-y-px active:translate-y-0 active:scale-[0.98] disabled:translate-y-0 disabled:scale-100 disabled:cursor-default disabled:bg-[#e6e8eb] disabled:text-[#8b939c] disabled:shadow-none";
export const HOME_PILL_SM = `${HOME_PILL} home-pill-sm h-[42px] px-[22px]`;
export const HOME_PILL_LG = `${HOME_PILL} home-pill-lg h-[50px] px-[28px] !text-[12px]`;
export const HOME_PILL_WIDE = "home-pill-wide whitespace-nowrap px-[36px]";
export const HOME_PILL_LIME =
  "home-pill-lime bg-[#c8f53a] text-[#0c1520] hover:shadow-[0_10px_24px_rgba(200,245,58,0.28)]";
export const HOME_PILL_TURQUOISE =
  "home-pill-turquoise bg-[#2efdd4] text-[#0c1520] hover:shadow-[0_10px_24px_rgba(46,253,212,0.28)]";
export const HOME_PILL_BLUE =
  "home-pill-blue bg-[#3399ff] text-[#0c1520] hover:shadow-[0_10px_24px_rgba(51,153,255,0.28)]";
export const HOME_PILL_WHITE =
  "home-pill-white bg-white text-[#0c1520] [box-shadow:0_8px_24px_rgba(12,21,32,0.12)]";
export const HOME_PILL_GHOST =
  "home-pill-ghost border-[1.5px] border-solid border-[#d8dde3] bg-transparent text-[#0c1520] hover:bg-[#f4f6f8]";
export const HOME_PILL_NAVY = "home-pill-navy bg-[#0c1520] text-white";
