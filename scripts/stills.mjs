// Makes the still pictures: for browsers without WebGL2, and for the home page.
//   npm run build && node scripts/stills.mjs && npm run build
import { chromium } from "@playwright/test";
import { mkdirSync } from "node:fs";
import { preview } from "vite";

const server = await preview({ preview: { port: 4199, host: "127.0.0.1" } }), site = "http://127.0.0.1:4199";
const browser = await chromium.launch({ ...(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {}), args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader"] });
const bare = ".top,.say,.st,#shade,#depth,#bridge,.skip{display:none!important}#tags,#lines{display:none!important}";
mkdirSync("public/leak/stills", { recursive: true }); mkdirSync("public/posters", { recursive: true });

async function shot(url, ready, css, files, w = 1600, h = 900) {
  const page = await browser.newPage({ viewport: { width: w, height: h } });
  await page.goto(site + url); await page.waitForFunction(ready); await page.addStyleTag({ content: css }); await page.waitForTimeout(500);
  const png = await page.screenshot();
  // The browser itself writes the WebP file, so no other tool is needed.
  for (const [path, width] of files) {
    const data = await page.evaluate(async ([b64, width]) => { const i = new Image(); i.src = `data:image/png;base64,${b64}`; await i.decode(); const c = document.createElement("canvas"); c.width = width; c.height = Math.round((width * i.height) / i.width); c.getContext("2d").drawImage(i, 0, 0, c.width, c.height); return c.toDataURL("image/webp", 0.82).split(",")[1]; }, [png.toString("base64"), width]);
    (await import("node:fs")).writeFileSync(`public/${path}`, Buffer.from(data, "base64")); console.log(path);
  }
  await page.close();
}
const drawn = () => document.body.dataset.ready === "1", labels = ".top,.say,.skip{display:none!important}";
await Promise.all([0, 1, 2, 3, 4, 5].map((k) => shot(`/leak/?still=${k}&middle`, drawn, labels, [[`leak/stills/${k}.webp`, 1200], ...(k < 2 ? [[`scenes/leak-${k}.webp`, 1200]] : [])], 1100, 619)));
await shot("/leak/?still=2&middle", drawn, labels, [["posters/leak.webp", 1600]], 1200, 675);
{
  const page = await browser.newPage({ viewport: { width: 1600, height: 900 } });
  await page.goto(`${site}/journey/?film=1`); await page.waitForFunction(() => window.__film);
  await page.evaluate(async () => { const J = window.__journey, i = J.ids.indexOf("transit"); await window.__film(J.starts[i] + J.HOLD[i] + J.MOVE * 0.5); });
  await page.addStyleTag({ content: bare }); await page.waitForTimeout(300);
  const png = await page.screenshot(), data = await page.evaluate(async (b64) => { const i = new Image(); i.src = `data:image/png;base64,${b64}`; await i.decode(); const c = document.createElement("canvas"); c.width = 1600; c.height = 900; c.getContext("2d").drawImage(i, 0, 0); return c.toDataURL("image/webp", 0.82).split(",")[1]; }, png.toString("base64"));
  (await import("node:fs")).writeFileSync("public/posters/journey.webp", Buffer.from(data, "base64"));
}
await browser.close(); await server.close();
