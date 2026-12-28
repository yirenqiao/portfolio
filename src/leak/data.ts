import raw from "../data/leaks.json";

export type Kind = "Passwords" | "Names" | "Phone numbers" | "Physical addresses" | "Dates of birth" | "IP addresses" | "Usernames";

export interface Leak {
  id: number;
  /** null for sites that the source marks as sensitive */
  name: string | null;
  date: string;
  year: number;
  accounts: number;
  kinds: Kind[];
  /** the year in which the source added the leak to its list */
  added: number;
}

export const KINDS = raw.kinds as Kind[];
/** The words on the page. The source says "physical", which most readers do not. */
export const kindText = (kind: Kind) => (kind === "Physical addresses" ? "Street addresses" : kind);
export const TAKEN = raw.taken;
export const LISTED = raw.listed;

export const LEAKS: Leak[] = (raw.leaks as [string | null, string, number, number, number][]).map(([name, date, accounts, bits, added], id) => ({
  id, name, date, year: Number(date.slice(0, 4)), accounts, added, kinds: KINDS.filter((_, i) => (bits >> i) & 1),
}));

export const sum = (leaks: Leak[]) => leaks.reduce((total, leak) => total + leak.accounts, 0);
export const TOTAL = sum(LEAKS);
export const FIRST = LEAKS[0]!.year;
export const LAST = LEAKS.at(-1)!.year;
export const YEARS = Array.from({ length: LAST - FIRST + 1 }, (_, i) => FIRST + i);
export const ofYear = (year: number) => LEAKS.filter((leak) => leak.year === year);

/** How many of these leaks contain this kind of data. */
export const withKind = (leaks: Leak[], kind: Kind) => leaks.filter((leak) => leak.kinds.includes(kind)).length;
export const share = (leaks: Leak[], kind: Kind) => (leaks.length ? withKind(leaks, kind) / leaks.length : 0);

/** The smallest group of leaks that holds half of all accounts, the largest leak first. */
export const HALF: Leak[] = (() => {
  const sorted = [...LEAKS].sort((a, b) => b.accounts - a.accounts), group: Leak[] = [];
  for (let held = 0; held < TOTAL / 2; ) { const next = sorted[group.length]!; group.push(next); held += next.accounts; }
  return group;
})();

const day = (iso: string) => Math.round((Date.parse(iso) - Date.parse(`${iso.slice(0, 4)}-01-01`)) / 864e5);
export const dayOfYear = day;

export const count = (n: number) => n.toLocaleString("en-GB");
export const percent = (x: number) => `${Math.round(x * 100)}%`;
/** 763117241 becomes "763 million". */
export function big(n: number): string {
  if (n >= 1e9) return `${(n / 1e9).toFixed(n >= 1e10 ? 1 : 2)} billion`;
  if (n >= 1e6) return `${(n / 1e6).toFixed(n >= 1e7 ? 0 : 1)} million`;
  return count(n);
}
