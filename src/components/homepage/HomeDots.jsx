import React, { useEffect, useRef } from "react";

const MAP = [
  1, 0, 1, 0, 1,
  0, 1, 0, 1, 0,
  1, 0, 1, 0, 1,
  0, 1, 0, 1, 0,
  1, 0, 1, 0, 1,
];

const DOTS = MAP.map((on, i) => {
  const col = i % 5;
  const row = Math.floor(i / 5);
  const dx = col - 2;
  const dy = row - 2;
  const dist = Math.hypot(dx, dy);
  return { i, on, col, row, dx, dy, dist };
});

const LINES = [];
DOTS.forEach((a) => {
  if (!a.on) return;
  DOTS.forEach((b) => {
    if (!b.on || b.i <= a.i) return;
    const dc = Math.abs(a.col - b.col);
    const dr = Math.abs(a.row - b.row);
    if (dc <= 1 && dr <= 1 && dc + dr > 0) {
      LINES.push({ a: a.i, b: b.i });
    }
  });
});

export default function HomeDots() {
  const wrapRef = useRef(null);
  const stageRef = useRef(null);
  const cellsRef = useRef([]);
  const motion = useRef({
    rx: 0,
    ry: 0,
    trx: 0,
    try: 0,
    hovering: false,
    raf: 0,
  });

  useEffect(() => {
    const wrap = wrapRef.current;
    const stage = stageRef.current;
    if (!wrap || !stage) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const cells = cellsRef.current.filter(Boolean);

    const resetCells = () => {
      cells.forEach((el) => {
        el.style.transform = "translate3d(0, 0, 0)";
      });
    };

    const applyTilt = () => {
      const m = motion.current;
      stage.style.transform = `rotateX(${m.rx}deg) rotateY(${m.ry}deg)`;
    };

    const tick = () => {
      const m = motion.current;
      const k = reduce ? 1 : m.hovering ? 0.12 : 0.08;
      m.rx += (m.trx - m.rx) * k;
      m.ry += (m.try - m.ry) * k;
      applyTilt();

      const settled =
        Math.abs(m.trx - m.rx) < 0.06 && Math.abs(m.try - m.ry) < 0.06;
      if (settled && !m.hovering) {
        m.rx = m.trx;
        m.ry = m.try;
        applyTilt();
        m.raf = 0;
        return;
      }
      m.raf = requestAnimationFrame(tick);
    };

    const kick = () => {
      if (!motion.current.raf) motion.current.raf = requestAnimationFrame(tick);
    };

    const onMove = (e) => {
      if (reduce) return;
      const rect = wrap.getBoundingClientRect();
      const nx = Math.max(-1, Math.min(1, ((e.clientX - rect.left) / rect.width) * 2 - 1));
      const ny = Math.max(-1, Math.min(1, ((e.clientY - rect.top) / rect.height) * 2 - 1));
      motion.current.hovering = true;
      motion.current.try = nx * 16;
      motion.current.trx = -ny * 12;

      cells.forEach((el) => {
        const r = el.getBoundingClientRect();
        const cx = r.left + r.width / 2;
        const cy = r.top + r.height / 2;
        const dx = cx - e.clientX;
        const dy = cy - e.clientY;
        const dist = Math.hypot(dx, dy) || 1;
        const falloff = Math.max(0, 1 - dist / 220);
        const force = falloff * falloff * 36;
        el.style.transform = `translate3d(${(dx / dist) * force}px, ${(dy / dist) * force}px, 0)`;
      });
      kick();
    };

    const onLeave = () => {
      motion.current.hovering = false;
      motion.current.trx = 0;
      motion.current.try = 0;
      resetCells();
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
      className="home-dots-wrap relative aspect-square w-[min(340px,100%)] cursor-default [perspective:900px] max-[1024px]:mx-auto max-[1024px]:w-[min(280px,70%)]"
      ref={wrapRef}
    >
      <span
        className="home-dots-ring pointer-events-none absolute inset-[16%] rounded-[50%] border border-[rgba(32,53,91,0.16)] opacity-0 [.is-live_&]:[animation:home-dots-ring_4.8s_cubic-bezier(0.22,1,0.36,1)_infinite]"
        aria-hidden="true"
      />
      <span
        className="home-dots-ring home-dots-ring-b pointer-events-none absolute inset-[16%] rounded-[50%] border border-[rgba(32,53,91,0.16)] opacity-0 [.is-live_&]:[animation:home-dots-ring_4.8s_cubic-bezier(0.22,1,0.36,1)_infinite] [.is-live_&]:[animation-delay:2.4s]"
        aria-hidden="true"
      />
      <div className="home-dots-stage absolute inset-0 [transform-style:preserve-3d] will-change-transform motion-reduce:[transform:none!important]" ref={stageRef}>
        <div className="home-dots-art relative z-[1] grid [.is-live_&]:[animation:home-dots-spin_28s_linear_infinite] h-full w-full select-none [grid-template-columns:repeat(5,1fr)] [grid-template-rows:repeat(5,1fr)] place-items-center gap-[10%] overflow-visible">
          <svg className="home-dots-lines pointer-events-none absolute inset-0 z-0 h-full w-full overflow-visible [&_line]:opacity-0 [&_line]:[stroke-linecap:round] [&_line]:[stroke-width:0.045] [&_line]:[stroke:#20355b] [.is-live_&_line]:[animation:home-dots-line_3.6s_ease-in-out_infinite] [.is-live_&_line:nth-child(odd)]:[animation-delay:-1.2s]" viewBox="0 0 5 5" aria-hidden="true">
            {LINES.map((line) => {
              const a = DOTS[line.a];
              const b = DOTS[line.b];
              return (
                <line
                  key={`${line.a}-${line.b}`}
                  x1={a.col + 0.5}
                  y1={a.row + 0.5}
                  x2={b.col + 0.5}
                  y2={b.row + 0.5}
                />
              );
            })}
          </svg>
          {DOTS.map((dot) => {
            if (!dot.on) return <span key={dot.i} className="home-dot-slot aspect-square w-full" />;
            return (
              <span
                key={dot.i}
                className="home-dot-cell grid aspect-square w-full place-items-center transition-transform duration-[450ms] [transition-timing-function:cubic-bezier(0.22,1,0.36,1)]"
                ref={(el) => {
                  cellsRef.current[dot.i] = el;
                }}
                style={{
                  "--ox": `${(dot.dx || 0.65) * 18}px`,
                  "--oy": `${(dot.dy || -0.7) * 18}px`,
                  "--delay": `${dot.dist * 0.18}s`,
                  "--dur": `${5.8 + dot.dist * 1.6}s`,
                  "--pulse": `${2.1 + dot.dist * 0.28}s`,
                }}
              >
                <span className="home-dot aspect-square w-full rounded-[50%] [background:radial-gradient(circle_at_32%_28%,#4a6a9a_0%,#20355b_62%)] will-change-[transform,opacity,box-shadow] [.is-live_&]:[animation:home-dot-orbit_var(--dur,7s)_ease-in-out_var(--delay,0s)_infinite,home-dot-pulse_var(--pulse,2.4s)_ease-in-out_var(--delay,0s)_infinite]" />
              </span>
            );
          })}
        </div>
      </div>
    </div>
  );
}
