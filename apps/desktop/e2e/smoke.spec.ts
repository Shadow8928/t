import { test, expect } from "@playwright/test";

test("auth page shows System logo and local demo", async ({ page }) => {
  await page.goto("/auth");
  await expect(page.getByRole("img", { name: "System" }).first()).toBeVisible();
  await page.getByRole("button", { name: /Continue offline/i }).click();
  await expect(page.getByRole("heading", { name: "Apps" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Timer" })).toBeVisible();
  await expect(page.getByRole("navigation", { name: "Primary" }).getByRole("link", { name: "Today" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Notes Local scratchpad" })).toBeVisible();
  await expect(page.getByRole("img", { name: "System" }).first()).toBeVisible();
});

