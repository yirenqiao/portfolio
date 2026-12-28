import { useMemo, useState } from "react";
import type { Leak } from "./data";

interface Props { years: number[]; leaks: Leak[]; chosen: number | null; onChoose(year: number | null): void }

/** How many leaks fit in each year. Every column is a button that chooses the year. */
export function YearBars({ years, leaks, chosen, onChoose }: Props) {
  const [near, setNear] = useState<number | null>(null);
  const counts = useMemo(() => { const m = new Map<number, number>(); for (const l of leaks) m.set(l.year, (m.get(l.year) ?? 0) + 1); return m; }, [leaks]);
  const most = Math.max(1, ...counts.values()), read = near ?? chosen;
  return (
    <div className="bars" role="group" aria-label="Leaks in each year. Choose a year to see only its leaks.">
      <p className="read" aria-hidden="true">{read === null ? "Leaks in each year" : `${read}: ${counts.get(read) ?? 0} ${counts.get(read) === 1 ? "leak" : "leaks"}`}</p>
      <div className="columns" onPointerLeave={() => setNear(null)}>
        {years.map((y) => {
          const n = counts.get(y) ?? 0;
          return (
            <button key={y} type="button" aria-pressed={chosen === y} aria-label={`${y}, ${n} ${n === 1 ? "leak" : "leaks"}`} onClick={() => onChoose(chosen === y ? null : y)} onPointerEnter={() => setNear(y)} onFocus={() => setNear(y)} onBlur={() => setNear(null)}>
              <i style={{ height: `${(n / most) * 100}%` }} />
            </button>
          );
        })}
      </div>
      <div className="axis" aria-hidden="true">{years.map((y) => <span key={y} className={y === chosen ? "now" : undefined}>{`’${String(y).slice(2)}`}</span>)}</div>
    </div>
  );
}
