import { defineConfig } from "playwright/test";

export default defineConfig({
  testDir: "./e2e",
  timeout: 30_000,
  use: {
    baseURL: "http://127.0.0.1:4173",
    browserName: "chromium",
    headless: true,
    screenshot: "on",
    trace: "on",
    video: "on",
    viewport: { width: 1280, height: 800 },
  },
  reporter: [["list"], ["html", { open: "never" }]],
  webServer: {
    command: "npm run build && npx --yes serve dist --listen 4173",
    url: "http://127.0.0.1:4173",
    reuseExistingServer: !process.env.CI,
  },
});
