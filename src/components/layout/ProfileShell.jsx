import React from 'react';
import skyBg from '../../assets/home/sky.jpg';
import { HOME_PAGE } from '../homepage/homeShellStyles';

export default function ProfileShell({ children, footer, shellRef }) {
  return (
    <div className={`${HOME_PAGE} profile-page min-h-screen`} ref={shellRef}>
      <div className="profile-sky relative h-[280px] overflow-hidden bg-[#16365c] after:pointer-events-none after:absolute after:inset-0 after:content-[''] after:[background:linear-gradient(180deg,rgba(8,30,60,0.22)_0%,rgba(8,30,60,0.08)_55%,rgba(8,30,60,0.04)_100%)] max-[720px]:h-[176px]" style={{ '--sky': `url(${skyBg})` }}>
        <div className="home-hero-sky absolute !inset-[-12%] z-0 bg-cover [background-image:var(--sky)] ![background-position:center_8%] ![transform-origin:center_20%] [will-change:transform] motion-reduce:[transform:none!important] motion-reduce:[transition:none]" aria-hidden="true" />
      </div>
      <div className="home-sheet profile-sheet relative z-[2] mt-[-72px] rounded-t-[88px] bg-white pb-0 pt-[48px] max-[1024px]:rounded-t-[56px] max-[720px]:mt-[-48px] max-[720px]:rounded-t-[48px] motion-reduce:[transform:none!important] motion-reduce:[transition:none]">{children}</div>
      {footer}
    </div>
  );
}
