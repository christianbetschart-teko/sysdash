import { randomBytes } from "node:crypto";
import { defineConfig, devices } from "@playwright/test";
import { testUser } from "./e2e/testUser";

// Own port, so a running "npm run dev" on 3000 does not get in the way.
const PORT = 3100;
const baseURL = `http://localhost:${PORT}`;

export default defineConfig({
  testDir: "./e2e",
  reporter: [["list"], ["html", { open: "never" }]],
  use: {
    baseURL,
    screenshot: "only-on-failure",
    trace: "retain-on-failure",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],

  // Playwright builds and starts SysDash itself and stops it after the tests.
  webServer: {
    command: `npm run build && npm run start -- -p ${PORT}`,
    url: `${baseURL}/api/health`,
    timeout: 180_000,
    reuseExistingServer: false,
    // These values win over .env.local.
    env: {
      APP_PASSWORD: testUser.password,
      JWT_SECRET: randomBytes(32).toString("hex"),
    },
  },
});
