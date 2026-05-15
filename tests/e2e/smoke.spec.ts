import { test, expect } from "@playwright/test";

test("unauthenticated home redirects to /login", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveURL(/\/login$/);
  await expect(
    page.getByRole("heading", { name: /bienvenido a rentea/i })
  ).toBeVisible();
});

test("login form validates email", async ({ page }) => {
  await page.goto("/login");
  await page.getByLabel(/email/i).fill("no-es-email");
  await page.getByRole("button", { name: /mandame el link/i }).click();
  await expect(page.getByRole("alert")).toBeVisible();
});
