import React from "react";
import creditsCoin from "../../assets/currency/ruchi-credits-coin.svg";
import creditsCoinSmall from "../../assets/currency/ruchi-credits-coin-small.svg";
import goldHex from "../../assets/currency/ruchi-gold.svg";
import goldHexSmall from "../../assets/currency/ruchi-gold-small.svg";

const SOURCES = {
  credits: { full: creditsCoin, small: creditsCoinSmall, label: "Ruchi Credits" },
  gold: { full: goldHex, small: goldHexSmall, label: "Ruchi Gold" },
};

// The full symbols lose detail below 32px, so smaller sizes use the simplified files.
export default function CurrencyIcon({ kind = "credits", size = 16, labelled = false, className = "" }) {
  const source = SOURCES[kind] || SOURCES.credits;
  return (
    <img
      src={size < 32 ? source.small : source.full}
      width={size}
      height={size}
      alt={labelled ? source.label : ""}
      aria-hidden={labelled ? undefined : true}
      draggable="false"
      className={className}
    />
  );
}
