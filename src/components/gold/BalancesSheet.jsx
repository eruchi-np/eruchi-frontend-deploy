import React, { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import CurrencyIcon from "./CurrencyIcon";
import { formatAmount } from "./goldFormat";

const ROWS = [
  {
    kind: "credits",
    title: "Ruchi Credits",
    copy: "Buy discount vouchers at your favourite places.",
  },
  {
    kind: "gold",
    title: "Ruchi Gold",
    copy: "Earned from longer surveys. Can be turned into Ruchi Credits.",
  },
];

export default function BalancesSheet({ open, credits = 0, gold = 0, onClose, onBuy }) {
  const closeRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (event) => {
      if (event.key === "Escape") onClose();
    };
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    closeRef.current?.focus();
    return () => {
      document.body.style.overflow = overflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  if (!open) return null;

  const amounts = { credits, gold };

  return createPortal(
    <div className="fixed inset-0 z-[80] antialiased [font-family:Inter,'Helvetica_Neue',Helvetica,sans-serif]">
      <div className="absolute inset-0 animate-[gold-fade_0.2s_ease] bg-[rgba(12,21,32,0.55)] motion-reduce:animate-none" onClick={onClose} aria-hidden="true" />
      <section className="absolute inset-x-0 bottom-0 mx-auto box-border max-w-[480px] animate-[gold-rise_0.28s_cubic-bezier(0.2,0.8,0.2,1)] rounded-t-[24px] bg-white px-[24px] pb-[calc(28px+env(safe-area-inset-bottom,0px))] pt-[12px] motion-reduce:animate-none" role="dialog" aria-modal="true" aria-labelledby="gold-sheet-title">
        <div className="mx-auto mb-[12px] h-[4px] w-[36px] rounded-[2px] bg-[#d5dbe3]" aria-hidden="true" />
        <div className="flex h-[44px] items-center justify-between">
          <h2 id="gold-sheet-title" className="m-0 text-[20px] font-bold leading-[1.2] tracking-[-0.01em] text-[#0c1520]">Your balances</h2>
          <button ref={closeRef} type="button" className="-mr-[12px] flex h-[44px] w-[44px] cursor-pointer items-center justify-center border-0 bg-transparent p-0 text-[#0c1520]" aria-label="Close" onClick={onClose}>
            <X size={20} />
          </button>
        </div>
        {ROWS.map((row) => (
          <div key={row.kind} className="flex items-center gap-[14px] border-0 border-b border-solid border-[#e6ebf2] py-[16px]">
            <CurrencyIcon kind={row.kind} size={36} className="flex-none" />
            <div className="min-w-0 flex-1">
              <p className="m-0 text-[15px] font-semibold leading-[18px] text-[#0c1520]">{row.title}</p>
              <p className="mb-0 mt-[2px] text-[13px] leading-[18px] text-[#55627a]">{row.copy}</p>
            </div>
            <p className="m-0 text-[24px] font-bold leading-none tabular-nums tracking-[-0.02em] text-[#0c1520]">{formatAmount(amounts[row.kind])}</p>
          </div>
        ))}
        <button type="button" className="mt-[20px] flex h-[48px] w-full cursor-pointer items-center justify-center rounded-[24px] border-0 bg-[#0c1520] text-[12px] font-bold uppercase tracking-[0.14em] text-white" onClick={onBuy}>
          Buy a reward
        </button>
      </section>
    </div>,
    document.body
  );
}
