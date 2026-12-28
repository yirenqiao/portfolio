import { useDeferredValue, useMemo, useState } from "react";
import { big, count, FIRST, KINDS, type Kind, kindText, LAST, LEAKS, type Leak, sum, YEARS } from "./data";
import { YearBars } from "./YearBars";

export interface Filter { text: string; kinds: Kind[]; year: number | null }
export type Order = "accounts" | "date";
export const STEP = 12;

export function find(leaks: Leak[], { text, kinds, year }: Filter, order: Order): Leak[] {
  const wanted = text.trim().toLowerCase();
  return leaks
    .filter((l) => (!wanted || l.name?.toLowerCase().includes(wanted)) && kinds.every((k) => l.kinds.includes(k)) && (year === null || l.year === year))
    .sort((a, b) => (order === "accounts" ? b.accounts - a.accounts : b.date.localeCompare(a.date)));
}
const written = (iso: string) => new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", { month: "short", year: "numeric", timeZone: "UTC" });

export function Explorer() {
  const [filter, setFilter] = useState<Filter>({ text: "", kinds: [], year: null });
  const [order, setOrder] = useState<Order>("accounts");
  const [shown, setShown] = useState(STEP);
  const later = useDeferredValue(filter);

  // The bars ignore the chosen year, so that the other years stay there to be chosen.
  const across = useMemo(() => find(LEAKS, { ...later, year: null }, order), [later, order]);
  const found = useMemo(() => (later.year === null ? across : across.filter((l) => l.year === later.year)), [across, later.year]);
  const change = (part: Partial<Filter>) => { setFilter((f) => ({ ...f, ...part })); setShown(STEP); };
  const toggle = (kind: Kind) => change({ kinds: filter.kinds.includes(kind) ? filter.kinds.filter((k) => k !== kind) : [...filter.kinds, kind] });
  const active = filter.text !== "" || filter.kinds.length > 0 || filter.year !== null;

  return (
    <section className="explorer" id="list">
      <h2>Look through all {LEAKS.length} leaks</h2>
      <div className="filters">
        <label>Name of a site<input type="search" value={filter.text} placeholder="for example Adobe" onChange={(e) => change({ text: e.target.value })} /></label>
        <label>Order<select value={order} onChange={(e) => setOrder(e.target.value as Order)}><option value="accounts">Largest first</option><option value="date">Newest first</option></select></label>
      </div>
      <fieldset className="chips"><legend>Must contain</legend>
        {KINDS.map((k) => <button key={k} type="button" aria-pressed={filter.kinds.includes(k)} onClick={() => toggle(k)}>{kindText(k)}</button>)}
      </fieldset>
      <YearBars years={YEARS} leaks={across} chosen={filter.year} onChoose={(year) => change({ year })} />
      <div className="result">
        <p role="status"><b>{count(found.length)}</b> {found.length === 1 ? "leak" : "leaks"}, <b>{big(sum(found))}</b> accounts{filter.year === null ? `, ${FIRST} to ${LAST}` : ` in ${filter.year}`}</p>
        {active && <button type="button" className="plain" onClick={() => change({ text: "", kinds: [], year: null })}>Clear</button>}
      </div>
      {found.length ? (
        <table>
          <thead><tr><th scope="col">Site</th><th scope="col">When</th><th scope="col">Accounts</th><th scope="col">What was in it</th></tr></thead>
          <tbody>{found.slice(0, shown).map((l) => (
            <tr key={l.id}><th scope="row">{l.name ?? <i>Sensitive site, name left out</i>}</th><td>{written(l.date)}</td><td>{count(l.accounts)}</td><td>{l.kinds.map(kindText).join(", ") || "Other data"}</td></tr>
          ))}</tbody>
        </table>
      ) : <p className="none">No leak fits all of this. Take away one of the choices above.</p>}
      {found.length > shown && <button type="button" className="more" onClick={() => setShown(shown + STEP * 2)}>Show {Math.min(STEP * 2, found.length - shown)} more</button>}
    </section>
  );
}
