import { useEffect, useRef } from "react";
import {
  CHS,
  MX_BLOCK,
  MX_BRAND_COL,
  MX_HEAD_SCROLL,
  MX_HEAD_STICKY,
  MX_ROW,
  MX_SR_HEAD,
  MX_SR_TH,
  MX_TABLE,
  MX_TH_HEAD,
  MX_TH_HEAD_FIRST,
  MXC,
  MXM,
  MXM_FIELDSET,
  MXM_LEGEND,
  MXW,
  SR,
  chClass,
  mxCell,
  mxRowHead,
  rbClass,
} from "./surveyStyles";
import { toMatrixItem } from "./validation";

function MatrixCols({ columns }) {
  return (
    <colgroup>
      <col className={MX_BRAND_COL} />
      {columns.map((col) => (
        <col key={col.id} />
      ))}
    </colgroup>
  );
}

export default function MatrixFlow({ rows, columns, value, onChange, namePrefix }) {
  const rowItems = rows.map(toMatrixItem);
  const colItems = columns.map(toMatrixItem);
  const headRef = useRef(null);
  const bodyRef = useRef(null);
  const syncing = useRef(false);

  const select = (rowId, colId) => {
    onChange({ ...value, [rowId]: colId });
  };

  const syncScroll = (from) => {
    const head = headRef.current;
    const body = bodyRef.current;
    if (!head || !body || syncing.current) return;
    const to = from === head ? body : head;
    if (to.scrollLeft === from.scrollLeft) return;
    syncing.current = true;
    to.scrollLeft = from.scrollLeft;
    syncing.current = false;
  };

  useEffect(() => {
    const nodes = [headRef.current, bodyRef.current].filter(Boolean);
    const last = new Map();

    const remember = (event) => {
      const touch = event.touches[0];
      if (!touch) return;
      last.set(event.currentTarget, { x: touch.clientX, y: touch.clientY });
    };

    const holdEdge = (event) => {
      const el = event.currentTarget;
      const touch = event.touches[0];
      const prev = last.get(el);
      if (!touch || !prev) return;
      const dx = touch.clientX - prev.x;
      const dy = touch.clientY - prev.y;
      last.set(el, { x: touch.clientX, y: touch.clientY });
      if (Math.abs(dx) <= Math.abs(dy)) return;
      const max = el.scrollWidth - el.clientWidth;
      if (max <= 1) return;
      const atStart = el.scrollLeft <= 0;
      const atEnd = el.scrollLeft >= max - 1;
      if ((atStart && dx > 0) || (atEnd && dx < 0)) event.preventDefault();
    };

    const forget = (event) => last.delete(event.currentTarget);

    nodes.forEach((el) => {
      el.addEventListener("touchstart", remember, { passive: true });
      el.addEventListener("touchmove", holdEdge, { passive: false });
      el.addEventListener("touchend", forget);
      el.addEventListener("touchcancel", forget);
    });

    return () => {
      nodes.forEach((el) => {
        el.removeEventListener("touchstart", remember);
        el.removeEventListener("touchmove", holdEdge);
        el.removeEventListener("touchend", forget);
        el.removeEventListener("touchcancel", forget);
      });
    };
  }, []);

  return (
    <>
    <div className={MXM}>
      {rowItems.map((row) => (
        <fieldset key={row.id} className={MXM_FIELDSET}>
          <legend className={MXM_LEGEND}>{row.label}</legend>
          <div className={CHS} role="radiogroup" aria-label={row.label}>
            {colItems.map((col) => {
              const on = value[row.id] === col.id;
              return (
                <label key={col.id} className={chClass(on)}>
                  <input
                    className={SR}
                    type="radio"
                    name={`${namePrefix}-pills-${row.id}`}
                    checked={on}
                    onChange={() => select(row.id, col.id)}
                  />
                  {col.label}
                </label>
              );
            })}
          </div>
        </fieldset>
      ))}
    </div>
    <div className={MX_BLOCK} style={{ "--mx-cols": colItems.length }}>
      <div className={MX_HEAD_STICKY}>
        <div
          className={MX_HEAD_SCROLL}
          ref={headRef}
          onScroll={(event) => syncScroll(event.currentTarget)}
          aria-hidden="true"
        >
          <table className={MX_TABLE}>
            <MatrixCols columns={colItems} />
            <thead>
              <tr>
                <th scope="col" className={`${MX_TH_HEAD} ${MX_TH_HEAD_FIRST}`}>
                  <span className={SR}>Row</span>
                </th>
                {colItems.map((col) => (
                  <th key={col.id} scope="col" className={MX_TH_HEAD}>
                    {col.label}
                  </th>
                ))}
              </tr>
            </thead>
          </table>
        </div>
      </div>

      <div className={MXW} ref={bodyRef} onScroll={(event) => syncScroll(event.currentTarget)}>
        <table className={MX_TABLE}>
          <MatrixCols columns={colItems} />
          <thead className={MX_SR_HEAD}>
            <tr>
              <th scope="col" className={MX_SR_TH}>Row</th>
              {colItems.map((col) => (
                <th key={col.id} scope="col" className={MX_SR_TH}>
                  {col.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rowItems.map((row, rowIndex) => (
              <tr key={row.id} className={MX_ROW}>
                <th scope="row" className={mxRowHead(rowIndex === 0)}>{row.label}</th>
                {colItems.map((col) => {
                  const on = value[row.id] === col.id;
                  return (
                    <td key={col.id} className={mxCell(rowIndex === 0)}>
                      <label className={MXC}>
                        <input
                          className={SR}
                          type="radio"
                          name={`${namePrefix}-${row.id}`}
                          checked={on}
                          onChange={() => select(row.id, col.id)}
                          aria-label={`${row.label}: ${col.label}`}
                        />
                        <span className={rbClass(on)} />
                      </label>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
    </>
  );
}