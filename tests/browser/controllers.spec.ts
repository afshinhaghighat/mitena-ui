import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test.beforeEach(async ({ page }) => {
  await page.goto("/tests/browser/fixtures/html.html");
  await page.waitForFunction(() => "Motifspan" in window);
});

test("dialog moves focus in, traps it modally and returns it on close", async ({ page }) => {
  const opener = page.locator("#open-invite");
  await opener.click();
  const dialog = page.locator("#invite");
  await expect(dialog).toHaveAttribute("open", "");
  await expect(page.locator("#email")).toBeFocused();
  await expect(page.locator("html")).toHaveAttribute("data-ms-scroll-lock", /.*/);
  await page.keyboard.press("Escape");
  await expect(dialog).not.toHaveAttribute("open", "");
  await expect(opener).toBeFocused();
  await expect(page.locator("html")).not.toHaveAttribute("data-ms-scroll-lock", /.*/);
});

test("dialog closes from a backdrop click and from data-ms-close", async ({ page }) => {
  await page.locator("#open-invite").click();
  await page.mouse.click(8, 8);
  await expect(page.locator("#invite")).not.toHaveAttribute("open", "");
  await page.locator("#open-invite").click();
  await page.locator("#cancel").click();
  await expect(page.locator("#invite")).not.toHaveAttribute("open", "");
});

test("a dialog in a nested scope inherits theme, brand and direction in the top layer", async ({ page }) => {
  const rootSurface = await page.evaluate(() => getComputedStyle(document.body).getPropertyValue("--ms-surface").trim());
  await page.locator("#open-nested").click();
  const dialog = page.locator("#nested");
  await expect(dialog).toHaveAttribute("open", "");
  const styles = await dialog.evaluate((el) => {
    const cs = getComputedStyle(el);
    return { direction: cs.direction, surface: cs.getPropertyValue("--ms-surface").trim(), brand: cs.getPropertyValue("--ms-action").trim() };
  });
  expect(styles.direction).toBe("rtl");
  expect(styles.surface).not.toBe(rootSurface);
  const scopeAction = await page.locator("#dark-rtl").evaluate((el) => getComputedStyle(el).getPropertyValue("--ms-action").trim());
  expect(styles.brand).toBe(scopeAction);
});

test("tabs follow RTL arrow keys and skip disabled tabs", async ({ page }) => {
  await page.locator("#t1").focus();
  // In RTL, ArrowLeft moves forward.
  await page.keyboard.press("ArrowLeft");
  await expect(page.locator("#t3")).toBeFocused();
  await expect(page.locator("#t3")).toHaveAttribute("aria-selected", "true");
  await expect(page.locator("#p3")).toBeVisible();
  await expect(page.locator("#p1")).toBeHidden();
});

test("menu opens with ArrowDown, navigates and returns focus on Escape", async ({ page }) => {
  const button = page.locator("#menu-button");
  await button.focus();
  await page.keyboard.press("ArrowDown");
  await expect(button).toHaveAttribute("aria-expanded", "true");
  await expect(page.getByRole("menuitem", { name: "Edit" })).toBeFocused();
  await page.keyboard.press("ArrowDown");
  await expect(page.getByRole("menuitem", { name: "Archive" })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(button).toHaveAttribute("aria-expanded", "false");
  await expect(button).toBeFocused();
});

test("has no detectable accessibility violations, closed and with a dialog open", async ({ page }) => {
  const closed = await new AxeBuilder({ page }).analyze();
  expect(closed.violations).toEqual([]);
  await page.locator("#open-invite").click();
  // Let the open transition finish; mid-fade colors are not what users read.
  await page.locator("#invite").evaluate((el) => Promise.all(el.getAnimations({ subtree: true }).map((a) => a.finished)));
  const open = await new AxeBuilder({ page }).include("#invite").analyze();
  expect(open.violations).toEqual([]);
});
