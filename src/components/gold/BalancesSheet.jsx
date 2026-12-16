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
    <div className="gold-sheet-root">
      <div className="gold-sheet-scrim" onClick={onClose} aria-hidden="true" />
      <section className="gold-sheet" role="dialog" aria-modal="true" aria-labelledby="gold-sheet-title">
        <div className="gold-sheet-grab" aria-hidden="true" />
        <div className="gold-sheet-head">
          <h2 id="gold-sheet-title">Your balances</h2>
          <button ref={closeRef} type="button" className="gold-sheet-close" aria-label="Close" onClick={onClose}>
            <X size={20} />
          </button>
        </div>
        {ROWS.map((row) => (
          <div key={row.kind} className="gold-sheet-row">
            <CurrencyIcon kind={row.kind} size={36} />
            <div className="gold-sheet-text">
              <p className="gold-sheet-title">{row.title}</p>
              <p className="gold-sheet-copy">{row.copy}</p>
            </div>
            <p className="gold-sheet-amount">{formatAmount(amounts[row.kind])}</p>
          </div>
        ))}
        <button type="button" className="gold-sheet-cta" onClick={onBuy}>
          Buy a reward
        </button>
      </section>
    </div>,
    document.body
  );
}
