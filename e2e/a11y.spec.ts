import { AxeBuilder } from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

// axe-core finds common accessibility errors (contrast, labels, roles, ...).
const pages = [
  { name: "dashboard", path: "/" },
  { name: "login", path: "/login" },
];
const screens = [
  { name: "desktop", width: 1440, height: 900 },
  { name: "phone", width: 375, height: 812 },
];

for (const { name, path } of pages) {
  for (const { name: screen, width, height } of screens) {
    test(`${name} has no accessibility errors (${screen})`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await page.goto(path);
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      // Wait until no panel is loading any more, with data or with an error message.
      await expect(page.getByText(/geladen…$/)).toHaveCount(0, { timeout: 20_000 });

      const { violations } = await new AxeBuilder({ page }).analyze();
      expect(violations).toEqual([]);
    });
  }
}

test("focus stays on the refresh button while loading", async ({ page }) => {
  await page.goto("/");
  const button = page.getByRole("button", { name: /Wetter Luzern/ });
  await expect(button).toContainText("Aktualisieren", { timeout: 20_000 });

  await button.focus();
  await page.keyboard.press("Enter");
  await expect(button).toContainText("Aktualisieren", { timeout: 20_000 });
  await expect(button).toBeFocused();
});
