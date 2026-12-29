import React, { useEffect, useRef } from "react";
import { Loader2, LogOut } from "lucide-react";
import HomeFooter from "../homepage/HomeFooter";
import { initOnboardingCinema } from "./onboardingCinema";
import skyBg from "../../assets/home/sky.jpg";

export default function OnboardingShell({
  children,
  footer = false,
  onLogout,
  loggingOut = false,
}) {
  const rootRef = useRef(null);

  useEffect(() => {
    let revert = () => {};
    const frame = window.requestAnimationFrame(() => {
      revert = initOnboardingCinema(rootRef.current);
    });
    return () => {
      window.cancelAnimationFrame(frame);
      revert();
    };
  }, []);

  return (
    <div
      className="onboard-page min-h-screen bg-white font-[Inter,'Helvetica_Neue',Helvetica,sans-serif] text-[#0c1520] antialiased"
      ref={rootRef}
    >
      <div
        className="onboard-sky relative h-[280px] overflow-hidden bg-[#16365c] after:pointer-events-none after:absolute after:inset-0 after:content-[''] after:[background:linear-gradient(180deg,rgba(8,30,60,0.22)_0%,rgba(8,30,60,0.08)_55%,rgba(8,30,60,0.04)_100%)] max-[720px]:h-[176px]"
        style={{ "--sky": `url(${skyBg})` }}
      >
        <div
          className="onboard-sky-img absolute inset-[-12%] z-0 bg-cover [background-image:var(--sky)] [background-position:center_8%] [transform-origin:center_20%] [will-change:transform] motion-reduce:[transform:none!important]"
          aria-hidden="true"
        />
      </div>
      <div className="onboard-sheet relative z-[2] mt-[-72px] min-h-[calc(100vh-168px)] rounded-t-[88px] bg-white pt-[48px] max-[1024px]:rounded-t-[56px] max-[720px]:mt-[-48px] max-[720px]:rounded-t-[48px]">
        <div className="onboard-main mx-auto max-w-[760px] px-[28px] pb-[40px] pt-[8px] max-[720px]:px-[20px] max-[720px]:pb-[24px] max-[720px]:pt-[4px]">
          {children}
        </div>
      </div>
      {onLogout ? (
        <div className="flex justify-center px-[28px] pb-[28px]">
          <button
            type="button"
            className="inline-flex h-[56px] w-[56px] cursor-pointer items-center justify-center rounded-[50%] border-0 bg-[#e11d48] text-white shadow-[0_8px_20px_rgba(225,29,72,0.28)] transition-[transform,opacity,box-shadow] duration-150 [transition-timing-function:ease] enabled:hover:-translate-y-px enabled:hover:shadow-[0_10px_24px_rgba(225,29,72,0.36)] disabled:cursor-default disabled:opacity-[0.65]"
            onClick={onLogout}
            disabled={loggingOut}
            aria-label={loggingOut ? "Logging out" : "Log out"}
          >
            {loggingOut ? <Loader2 size={22} className="animate-spin" /> : <LogOut size={22} />}
          </button>
        </div>
      ) : null}
      {footer ? <HomeFooter /> : null}
    </div>
  );
}
