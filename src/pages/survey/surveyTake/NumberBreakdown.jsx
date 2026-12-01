import { useState } from "react";
import {
  breakdownMessage,
  breakdownPromptRow,
  breakdownRows,
  readBreakdown,
} from "@shared/numberBreakdown.js";
import { WarnIcon } from "./icons";

export default function NumberBreakdown({
  question,
  value,
  onChange,
  showShortfall = false,
  namePrefix = "nb",
  labelFor = null,
}) {
  const rows = breakdownRows(question);
  const [latestRow, setLatestRow] = useState(null);
  const source = value && typeof value === "object" && !Array.isArray(value) ? value : {};
  const promptRow = breakdownPromptRow(question, source, latestRow);
  const message = breakdownMessage(question, source, { showShortfall });

  const write = (row, raw) => {
    if (raw !== "" && !/^\d+$/.test(raw)) return;
    const next = { ...source };
    if (raw === "") delete next[row];
    else next[row] = Number(raw);
    setLatestRow(row);
    onChange(next);
  };

  const fillZeros = () => {
    const next = { ...source };
    readBreakdown(question, source).cells.forEach((cell) => {
      if (cell.blank) next[cell.row] = 0;
    });
    onChange(next);
  };

  if (!rows.length) return null;

  return (
    <>
      <div className="nb">
        {rows.map((row, index) => (
          <div key={`${row}-${index}`}>
            <div className="nb-row">
              <label htmlFor={`${namePrefix}-row-${index}`}>{labelFor ? labelFor(row) : row}</label>
              <input
                id={`${namePrefix}-row-${index}`}
                className="tx nb-num"
                inputMode="numeric"
                autoComplete="off"
                value={source[row] == null || source[row] === "" ? "" : String(source[row])}
                onChange={(event) => write(row, event.target.value)}
              />
            </div>
            {promptRow === row ? (
              <div className="nb-ask">
                <button type="button" onClick={fillZeros}>
                  Fill in 0 in remaining?
                </button>
              </div>
            ) : null}
          </div>
        ))}
      </div>
      {message ? (
        <div className="err" id={`${namePrefix}-total`} role="alert">
          <WarnIcon />
          <span>{message}</span>
        </div>
      ) : null}
    </>
  );
}
