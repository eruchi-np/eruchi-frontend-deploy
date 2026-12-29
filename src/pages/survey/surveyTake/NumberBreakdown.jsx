import { useState } from "react";
import {
  breakdownMessage,
  breakdownPromptRow,
  breakdownRows,
  readBreakdown,
} from "@shared/numberBreakdown.js";
import { WarnIcon } from "./icons";
import {
  ERR,
  ERR_ICON,
  NB,
  NB_ASK,
  NB_ASK_BTN,
  NB_LABEL,
  NB_NUM,
  nbRow,
  txClass,
} from "./surveyStyles";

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
      <div className={NB}>
        {rows.map((row, index) => (
          <div key={`${row}-${index}`}>
            <div className={nbRow(index === 0)}>
              <label className={NB_LABEL} htmlFor={`${namePrefix}-row-${index}`}>{labelFor ? labelFor(row) : row}</label>
              <input
                id={`${namePrefix}-row-${index}`}
                className={`${txClass(false, { width: "" })} ${NB_NUM}`}
                inputMode="numeric"
                autoComplete="off"
                value={source[row] == null || source[row] === "" ? "" : String(source[row])}
                onChange={(event) => write(row, event.target.value)}
              />
            </div>
            {promptRow === row ? (
              <div className={NB_ASK}>
                <button type="button" className={NB_ASK_BTN} onClick={fillZeros}>
                  Fill in 0 in remaining?
                </button>
              </div>
            ) : null}
          </div>
        ))}
      </div>
      {message ? (
        <div className={ERR} id={`${namePrefix}-total`} role="alert">
          <WarnIcon className={ERR_ICON} />
          <span>{message}</span>
        </div>
      ) : null}
    </>
  );
}
