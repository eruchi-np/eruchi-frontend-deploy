import React, { useEffect, useRef } from "react";
import blobArt from "../../assets/home/blob.png";

export default function HomeBlob() {
  const wrapRef = useRef(null);
  const stageRef = useRef(null);
  const motion = useRef({
    rx: 0,
    ry: 0,
    tx: 0,
    ty: 0,
    s: 1,
    mx: 50,
    my: 50,
    trx: 0,
    try: 0,
    ttx: 0,
    tty: 0,
    ts: 1,
    tmx: 50,
    tmy: 50,
    hovering: false,
    raf: 0,
  });

  useEffect(() => {
    const wrap = wrapRef.current;
    const stage = stageRef.current;
    if (!wrap || !stage) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const apply = () => {
      const m = motion.current;
      stage.style.transform = `rotateX(${m.rx}deg) rotateY(${m.ry}deg) translate3d(${m.tx}px, ${m.ty}px, 0) scale(${m.s})`;
      wrap.style.setProperty("--mx", `${m.mx}%`);
      wrap.style.setProperty("--my", `${m.my}%`);
    };

    const tick = () => {
      const m = motion.current;
      const k = reduce ? 1 : m.hovering ? 0.14 : 0.1;
      m.rx += (m.trx - m.rx) * k;
      m.ry += (m.try - m.ry) * k;
      m.tx += (m.ttx - m.tx) * k;
      m.ty += (m.tty - m.ty) * k;
      m.s += (m.ts - m.s) * k;
      m.mx += (m.tmx - m.mx) * k;
      m.my += (m.tmy - m.my) * k;
      apply();

      const close =
        Math.abs(m.trx - m.rx) < 0.08 &&
        Math.abs(m.try - m.ry) < 0.08 &&
        Math.abs(m.ts - m.s) < 0.002 &&
        Math.abs(m.tmx - m.mx) < 0.15;

      if (close && !m.hovering) {
        m.rx = m.trx;
        m.ry = m.try;
        m.tx = m.ttx;
        m.ty = m.tty;
        m.s = m.ts;
        apply();
        m.raf = 0;
        return;
      }
      m.raf = requestAnimationFrame(tick);
    };

    const kick = () => {
      if (!motion.current.raf) motion.current.raf = requestAnimationFrame(tick);
    };

    const onMove = (e) => {
      const rect = wrap.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width;
      const py = (e.clientY - rect.top) / rect.height;
      const nx = Math.max(-1, Math.min(1, px * 2 - 1));
      const ny = Math.max(-1, Math.min(1, py * 2 - 1));
      const m = motion.current;
      m.hovering = true;
      m.try = nx * 20;
      m.trx = -ny * 16;
      m.ttx = nx * 10;
      m.tty = ny * 8;
      m.ts = 1.05;
      m.tmx = px * 100;
      m.tmy = py * 100;
      kick();
    };

    const onLeave = () => {
      const m = motion.current;
      m.hovering = false;
      m.trx = 0;
      m.try = 0;
      m.ttx = 0;
      m.tty = 0;
      m.ts = 1;
      m.tmx = 50;
      m.tmy = 50;
      kick();
    };

    wrap.addEventListener("pointermove", onMove);
    wrap.addEventListener("pointerleave", onLeave);
    return () => {
      wrap.removeEventListener("pointermove", onMove);
      wrap.removeEventListener("pointerleave", onLeave);
      cancelAnimationFrame(motion.current.raf);
    };
  }, []);

  return (
    <div
      ref={wrapRef}
      className="home-orb-wrap group flex w-[min(420px,38vw)] min-w-[260px] cursor-pointer items-center justify-center [perspective:920px] max-[1024px]:mx-auto max-[1024px]:min-w-0 max-[1024px]:w-[min(320px,78vw)]"
      style={{ "--blob-mask": `url("${blobArt}")` }}
    >
      <div ref={stageRef} className="home-orb-stage w-full [transform-style:preserve-3d] will-change-transform motion-reduce:[transform:none!important]">
        <div className="home-orb relative aspect-[1024/998] w-full overflow-hidden [transform-style:preserve-3d] [-webkit-mask-image:var(--blob-mask)] [mask-image:var(--blob-mask)] [-webkit-mask-position:center] [mask-position:center] [-webkit-mask-repeat:no-repeat] [mask-repeat:no-repeat] [-webkit-mask-size:contain] [mask-size:contain] [filter:drop-shadow(0_18px_28px_rgba(51,120,200,0.18))] max-[1024px]:min-w-0">
          <img src={blobArt} alt="" className="home-orb-img pointer-events-none absolute inset-0 h-full w-full select-none object-cover [animation:home-orb-texture_18s_ease-in-out_infinite] [transform:translateZ(8px)] motion-reduce:animate-none" />
          <img src={blobArt} alt="" className="home-orb-shift pointer-events-none absolute inset-0 h-full w-full select-none object-cover opacity-70 mix-blend-soft-light [animation:home-orb-hue_16s_linear_infinite] [transform:translateZ(16px)] motion-reduce:animate-none" />
          <span className="home-orb-flow pointer-events-none absolute inset-[-40%] h-full w-full select-none mix-blend-overlay [animation:home-orb-flow_14s_ease-in-out_infinite] [background:radial-gradient(circle_at_28%_36%,rgba(255,255,255,0.55)_0%,transparent_38%),radial-gradient(circle_at_72%_58%,rgba(105,190,255,0.65)_0%,transparent_42%),radial-gradient(circle_at_48%_82%,rgba(90,70,180,0.4)_0%,transparent_40%)] [transform:translateZ(24px)] motion-reduce:animate-none" />
          <span className="home-orb-glow pointer-events-none absolute inset-[-20%] h-full w-full select-none mix-blend-screen [background:radial-gradient(circle_at_50%_45%,rgba(180,220,255,0.5),transparent_58%)] [animation:home-orb-glow_11s_ease-in-out_infinite] [transform:translateZ(28px)] motion-reduce:animate-none" />
          <span className="home-orb-sheen pointer-events-none absolute inset-0 h-full w-full select-none mix-blend-overlay [background:linear-gradient(118deg,transparent_28%,rgba(255,255,255,0.38)_48%,transparent_68%)] [animation:home-orb-sheen_7.5s_ease-in-out_infinite] [transform:translateZ(32px)] motion-reduce:animate-none" />
          <span className="home-orb-pointer pointer-events-none absolute left-[var(--mx,50%)] top-[var(--my,50%)] h-[46%] w-[46%] -translate-x-1/2 -translate-y-1/2 opacity-0 mix-blend-screen transition-opacity duration-[250ms] [background:radial-gradient(circle,rgba(255,255,255,0.42)_0%,transparent_68%)] [transition-timing-function:ease] group-hover:opacity-100" />
        </div>
      </div>
    </div>
  );
}
