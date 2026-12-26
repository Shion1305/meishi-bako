import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "All contacts" })).toBeVisible();
});

test("searches meeting notes, handles empty results and clears filters", async ({ page }) => {
  await page.keyboard.press("Control+k");
  const search = page.getByRole("textbox", { name: "Search contacts" });
  await expect(search).toBeFocused();
  await search.fill("Kyoto courtyard");
  await expect(page.getByRole("article")).toHaveCount(2);
  await search.fill("missing person");
  await expect(page.getByText("No matches")).toBeVisible();
  await page.getByRole("button", { name: "Clear filters" }).click();
  await page.getByRole("button", { name: "Filter by location" }).click();
  await page.getByRole("button", { name: "Milan, Italy" }).click();
  await expect(page.getByRole("article")).toHaveCount(2);
  await page.getByRole("button", { name: "List view" }).click();
  await page.getByRole("button", { name: "Sort by Recently added" }).click();
  await page.getByRole("button", { name: "Name A–Z" }).click();
  await expect(page.getByRole("article").first()).toContainText("Ava Reed");
});

test("opens profiles, groups companies and tracks recent views", async ({ page }) => {
  await page.getByRole("button", { name: "Companies", exact: true }).click();
  await page.getByRole("button", { name: /Forma 2 contacts/ }).click();
  await expect(page.getByRole("article")).toHaveCount(2);
  await page.getByRole("button", { name: "Actions for Chloe Davis" }).click();
  await page.getByRole("button", { name: "View profile" }).click();
  const details = page.getByRole("dialog");
  await expect(details).toContainText("Point of contact for packaging samples.");
  await page.keyboard.press("Escape");
  await expect(details).not.toBeVisible();
  await page.getByRole("button", { name: "Recently viewed" }).click();
  await expect(page.getByRole("article")).toHaveCount(1);
  await expect(page.getByRole("article")).toContainText("Chloe Davis");
});

test("favorite changes stay in the current preview only", async ({ page }) => {
  const favorite = page.getByRole("button", { name: "Favorite Ethan Park" });
  await favorite.click();
  await page.getByRole("button", { name: "Favorites", exact: true }).click();
  await expect(favorite).toHaveAttribute("aria-pressed", "true");
  await page.reload();
  await expect(favorite).toHaveAttribute("aria-pressed", "false");
});

test("sample review and tag navigation fit a phone", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 740 });
  await page.getByRole("button", { name: "Scan demo" }).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toContainText("fictional");
  await dialog.getByText("Next card").click();
  await dialog.getByText("Review details").click();
  await expect(dialog).toContainText("Ethan Park");
  await dialog.getByText("View profile").click();
  await dialog.getByRole("button", { name: "Technology" }).click();
  await expect(page.getByRole("heading", { name: "Technology" })).toBeVisible();
  await page.getByRole("button", { name: "Open navigation" }).click();
  await dialog.getByRole("button", { name: "Design" }).click();
  await expect(page.getByRole("heading", { name: "Design" })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(375);
});
