import AxeBuilder from "@axe-core/playwright";
import { expect, type Page, test } from "@playwright/test";

const PAGES = [["home", "/"], ["journey", "/journey/"], ["leak", "/leak/"]] as const;

async function open(page: Page, url: string) {
  const problems: string[] = [];
  page.on("pageerror", (e) => problems.push(e.message));
  page.on("console", (m) => { if (m.type() === "error" || (m.type() === "warning" && /INVALID|shader/i.test(m.text()))) problems.push(m.text()); });
  page.on("response", (r) => { if (r.status() >= 400) problems.push(`${r.status()} ${r.url()}`); });
  await page.goto(url); await page.getByRole("heading", { level: 1 }).waitFor({ state: "attached" }); await page.waitForTimeout(1200);
  return problems;
}

for (const [name, url] of PAGES) {
  test(`${name}: loads without a problem and is not wider than the screen`, async ({ page }) => {
    const problems = await open(page, url);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
    await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight)); await page.waitForTimeout(600);
    expect(problems).toEqual([]);
  });
  test(`${name}: no known accessibility problem`, async ({ page }) => {
    await open(page, url);
    const top = await new AxeBuilder({ page }).analyze();
    await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight)); await page.waitForTimeout(600);
    const end = await new AxeBuilder({ page }).analyze();
    expect([...top.violations, ...end.violations].map((v) => [v.id, v.nodes.slice(0, 3).map((n) => n.target.join(" "))])).toEqual([]);
  });
  test(`${name}: only English`, async ({ page }) => {
    await open(page, url);
    expect((await page.locator("body").innerText()).match(/[\u3040-\u30ff\u4e00-\u9fff]/g)).toBeNull();
    expect(await page.locator("html").getAttribute("lang")).toBe("en");
  });
}

test("the leak story shows one scene after the other", async ({ page }, info) => {
  await open(page, "/leak/");
  const titles = page.locator(".say :is(h1,h2)");
  await expect(titles).toHaveCount(6);
  if (info.project.name === "no-webgl") { await expect(titles.nth(5)).toBeVisible(); await expect(page.locator(".say img")).toHaveCount(6); return; }
  await page.evaluate(() => { const s = document.querySelector<HTMLElement>(".story")!; scrollTo(0, (s.offsetHeight - innerHeight) * (3.3 / 5.6)); });
  await expect(page.locator(".say").nth(3)).toHaveCSS("opacity", "1", { timeout: 20_000 });
  await expect(page.locator(".say").first()).toHaveCSS("opacity", "0");
});

test("the journey shows a scene, and a jump changes it", async ({ page }, info) => {
  await open(page, "/journey/");
  const storm = page.getByRole("heading", { name: "Into the eye of a hurricane" });
  if (["no-webgl", "still"].includes(info.project.name)) { await storm.scrollIntoViewIfNeeded(); await expect(storm).toBeVisible(); await expect(page.locator("canvas")).toHaveCount(0); return; }
  const scene = page.locator(".st", { has: storm });
  await expect(scene).toHaveCSS("opacity", "0");
  await page.getByRole("link", { name: /Into the eye of a hurricane/ }).focus(); await page.keyboard.press("Enter");
  await expect(scene).toHaveCSS("opacity", "1", { timeout: 30_000 });
});

test("the list works with the keyboard", async ({ page }) => {
  await open(page, "/leak/");
  await page.getByRole("button", { name: /^2019, \d+ leaks$/ }).focus(); await page.keyboard.press("Enter");
  await expect(page.getByRole("status")).toContainText("in 2019");
  await page.getByRole("button", { name: "Passwords" }).focus(); await page.keyboard.press("Space");
  await expect(page.getByRole("button", { name: "Passwords" })).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("row", { name: /Zynga|Canva|Dubsmash|Evite|Deezer/ }).first()).toBeVisible();
});

test("a screen reader finds every scene, also those that are not on the screen", async ({ page }) => {
  await open(page, "/leak/"); await expect(page.locator(".story").getByRole("heading")).toHaveCount(6);
  await open(page, "/journey/"); await expect(page.locator("#stage").getByRole("heading")).toHaveCount(28);
});
