import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { CHAPTERS } from "./chapters";
import { big, HALF, LEAKS, ofYear, share, sum, TOTAL, withKind, YEARS } from "./data";
import { Explorer, find, STEP } from "./Explorer";
import { sceneAt, visible } from "./story";

describe("the data", () => {
  it("has every year once, and every leak in one year", () => {
    expect(YEARS).toEqual([...new Set(YEARS)]);
    expect(YEARS.reduce((n, y) => n + ofYear(y).length, 0)).toBe(LEAKS.length);
    expect(YEARS.reduce((n, y) => n + sum(ofYear(y)), 0)).toBe(TOTAL);
  });
  it("finds the smallest group that holds half", () => {
    expect(sum(HALF)).toBeGreaterThanOrEqual(TOTAL / 2);
    expect(sum(HALF.slice(0, -1))).toBeLessThan(TOTAL / 2);
    const least = Math.min(...HALF.map((l) => l.accounts));
    expect(LEAKS.filter((l) => !HALF.includes(l)).every((l) => l.accounts <= least)).toBe(true);
  });
  it("writes numbers as people say them", () => {
    expect([big(9159262993), big(763117241), big(2300000), big(812)]).toEqual(["9.16 billion", "763 million", "2.3 million", "812"]);
  });
  it("says in the text what the data says", () => {
    const now = ofYear(2026), then = ofYear(2015), text = CHAPTERS.map((c) => c.title + c.body).join(" ");
    expect(text).toContain(`${withKind(then, "Passwords")} of ${then.length} leaks`);
    expect(text).toContain(`${withKind(now, "Passwords")} of ${now.length}`);
    // The titles are written by hand, so they are checked here.
    expect(Math.floor(TOTAL / 1e9)).toBe(9);
    expect(Math.floor(sum(ofYear(2019)) / 1e9)).toBe(2);
    expect(share(now, "Passwords")).toBeLessThan(share(then, "Passwords"));
    expect(share(now, "Physical addresses")).toBeGreaterThan(share(then, "Physical addresses"));
  });
  it("does not name sites that the source marks as sensitive", () => {
    expect(LEAKS.filter((l) => l.name === null).length).toBeGreaterThan(50);
    expect(JSON.stringify(LEAKS)).not.toMatch(/FriendFinder|Ashley Madison/);
  });
});

describe("the scroll", () => {
  it("stands still in a scene, then moves on, and never goes back", () => {
    expect(sceneAt(0)).toBe(0); expect(sceneAt(0.05)).toBe(0); expect(sceneAt(1)).toBe(5); expect(sceneAt(2)).toBe(5); expect(sceneAt(-1)).toBe(0);
    let before = 0;
    for (let p = 0; p <= 1; p += 0.001) { const s = sceneAt(p); expect(s).toBeGreaterThanOrEqual(before); before = s; }
  });
  it("shows the text of one scene at a time", () => {
    for (let s = 0; s <= 5; s += 0.01) expect([0, 1, 2, 3, 4, 5].filter((k) => visible(s, k) > 0).length).toBeLessThanOrEqual(1);
  });
});

describe("the list", () => {
  it("combines the choices", () => {
    const found = find(LEAKS, { text: "", kinds: ["Passwords", "Physical addresses"], year: 2020 }, "date");
    expect(found.length).toBeGreaterThan(0);
    expect(found.every((l) => l.year === 2020 && l.kinds.includes("Passwords") && l.kinds.includes("Physical addresses"))).toBe(true);
    expect(found.map((l) => l.date)).toEqual(found.map((l) => l.date).sort().reverse());
  });
  it("searches, chooses a year, shows more and clears", async () => {
    const user = userEvent.setup(); render(<Explorer />);
    const rows = () => within(screen.getByRole("table")).getAllByRole("row").length - 1;
    expect(rows()).toBe(STEP);
    await user.click(screen.getByRole("button", { name: /^Show \d+ more$/ })); expect(rows()).toBe(STEP * 3);
    await user.type(screen.getByRole("searchbox"), "adobe"); expect(rows()).toBe(1); expect(screen.getByRole("row", { name: /Adobe/ })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "2019, 0 leaks" })); expect(screen.getByText(/No leak fits/)).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Clear" })); expect(rows()).toBe(STEP);
    expect(screen.getByRole("status")).toHaveTextContent(`${LEAKS.length} leaks, ${big(TOTAL)} accounts`);
  });
});
