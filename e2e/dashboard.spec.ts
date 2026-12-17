import { expect, test } from "@playwright/test";
import { testUser } from "./testUser";

// Elements are found the way a user finds them: by role, label and visible text.

test("dashboard shows the title and the CPU tile", async ({ page }) => {
  await page.goto("/");

  await expect(page.getByRole("heading", { name: "SysDash", level: 1 })).toBeVisible();
  await expect(page.getByRole("heading", { name: "CPU Load" })).toBeVisible();
});

test("login leads to the protected admin page", async ({ page }) => {
  // Without a token the protected page redirects to the login.
  await page.goto("/admin");
  await expect(page).toHaveURL(/\/login/);

  await page.getByLabel("Benutzer").fill(testUser.name);
  await page.getByLabel("Passwort").fill(testUser.password);
  await page.getByRole("button", { name: "Anmelden" }).click();

  await expect(page).toHaveURL(/\/admin$/);
  await expect(page.getByRole("heading", { name: "Geschützter Bereich" })).toBeVisible();
});
