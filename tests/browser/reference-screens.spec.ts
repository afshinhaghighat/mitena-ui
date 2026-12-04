import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

// The same team settings screen, built natively with each adapter
// (apps/reference). One set of checks qualifies both: if Vue and Angular
// behave the same here, they behave like the React, Astro and HTML adapters.
const screens = [
  { framework: "vue", path: "/apps/reference/dist/vue/index.html" },
  { framework: "angular", path: "/apps/reference/dist/angular/index.html" },
];

for (const { framework, path } of screens) {
  test.describe(`${framework} reference screen`, () => {
    test.beforeEach(async ({ page }) => {
      await page.goto(path);
      await expect(page.getByRole("tab", { name: "Profile" })).toHaveAttribute("aria-selected", "true");
    });

    test("breadcrumb marks the current page", async ({ page }) => {
      await expect(page.getByRole("navigation", { name: "Breadcrumb" }).locator('[aria-current="page"]')).toHaveText("Team settings");
    });

    test("tabs follow the keyboard model and skip disabled tabs", async ({ page }) => {
      await page.getByRole("tab", { name: "Notifications" }).click();
      await page.keyboard.press("ArrowRight");
      const members = page.getByRole("tab", { name: "Members" });
      await expect(members).toBeFocused();
      await expect(members).toHaveAttribute("aria-selected", "true");
      await expect(page.getByRole("tab", { name: "Billing" })).toBeDisabled();
      await page.keyboard.press("Home");
      await expect(page.getByRole("tab", { name: "Profile" })).toBeFocused();
      await expect(page.getByRole("tabpanel", { name: "Profile" })).toBeVisible();
    });

    test("field errors are wired to the control and cleared on a valid save", async ({ page }) => {
      const email = page.getByLabel("Contact email");
      await expect(email).toHaveAttribute("aria-describedby", /-hint$/);
      await email.fill("not-an-email");
      await page.getByRole("button", { name: "Save changes" }).click();
      await expect(email).toHaveAttribute("aria-invalid", "true");
      const describedBy = (await email.getAttribute("aria-describedby"))!.split(" ");
      await expect(page.locator(`[id="${describedBy[0]}"]`)).toHaveText("Enter an email address like name@example.com");
      await expect(page.getByRole("status")).toHaveCount(0);
      await email.fill("team@kite.studio");
      await page.getByRole("button", { name: "Save changes" }).click();
      await expect(email).not.toHaveAttribute("aria-invalid", "true");
      await expect(page.getByRole("status")).toContainText("Your team profile is up to date.");
    });

    test("dialog moves focus in, closes on Escape and returns focus to the trigger", async ({ page }) => {
      await page.getByRole("tab", { name: "Members" }).click();
      const trigger = page.getByRole("button", { name: "Invite member" });
      await trigger.click();
      const dialog = page.getByRole("dialog", { name: "Invite a member" });
      await expect(dialog).toBeVisible();
      await expect(trigger).toHaveAttribute("aria-expanded", "true");
      await expect(page.getByLabel("Email address")).toBeFocused();
      await expect(page.locator("html")).toHaveAttribute("data-ms-scroll-lock", /.*/);
      await page.keyboard.press("Escape");
      await expect(dialog).toBeHidden();
      await expect(trigger).toBeFocused();
      await expect(trigger).toHaveAttribute("aria-expanded", "false");
    });

    test("submitting the dialog adds a member and closes it", async ({ page }) => {
      await page.getByRole("tab", { name: "Members" }).click();
      await page.getByRole("button", { name: "Invite member" }).click();
      await page.getByLabel("Email address").fill("sara@kite.studio");
      await page.getByRole("button", { name: "Send invite" }).click();
      await expect(page.getByRole("dialog")).toBeHidden();
      const list = page.getByRole("list", { name: "Members" });
      await expect(list.getByRole("listitem")).toHaveCount(3);
      await expect(list.getByRole("listitem").last()).toContainText("Invited");
    });

    test("the theme switch re-themes the whole scope", async ({ page }) => {
      const scope = page.locator("[data-ms-theme]").first();
      await expect(scope).toHaveAttribute("data-ms-theme", "light");
      const before = await scope.evaluate((el) => getComputedStyle(el).backgroundColor);
      await page.getByRole("switch", { name: "Dark theme" }).check();
      await expect(scope).toHaveAttribute("data-ms-theme", "dark");
      await expect.poll(() => scope.evaluate((el) => getComputedStyle(el).backgroundColor)).not.toBe(before);
    });

    test("has no axe violations, including with the dialog open", async ({ page }) => {
      const axe = () => new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
      expect((await axe()).violations).toEqual([]);
      await page.getByRole("tab", { name: "Members" }).click();
      await page.getByRole("button", { name: "Invite member" }).click();
      const dialog = page.getByRole("dialog");
      await expect(dialog).toBeVisible();
      await dialog.evaluate((el) => Promise.all(el.getAnimations({ subtree: true }).map((a) => a.finished)));
      expect((await axe()).violations).toEqual([]);
    });
  });
}
