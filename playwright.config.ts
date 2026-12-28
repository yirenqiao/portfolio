import { defineConfig } from "@playwright/test";

const gl = ["--use-gl=swiftshader", "--enable-unsafe-swiftshader"];
const launchOptions = { args: gl, ...(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {}) };

export default defineConfig({
  testDir: "e2e", timeout: 60_000, fullyParallel: true, workers: process.env.CI ? 2 : 4, reporter: "list",
  use: { baseURL: "http://127.0.0.1:4174" },
  webServer: { command: "npx vite preview --host 127.0.0.1 --port 4174 --strictPort", url: "http://127.0.0.1:4174" },
  projects: [
    { name: "computer", use: { viewport: { width: 1280, height: 760 }, launchOptions } },
    { name: "phone", use: { viewport: { width: 390, height: 800 }, isMobile: true, hasTouch: true, launchOptions } },
    { name: "still", use: { viewport: { width: 1280, height: 760 }, contextOptions: { reducedMotion: "reduce" }, launchOptions } },
    { name: "no-webgl", use: { viewport: { width: 1280, height: 760 }, launchOptions: { ...launchOptions, args: ["--disable-gpu", "--disable-webgl", "--disable-webgl2", "--disable-3d-apis"] } } },
  ],
});
