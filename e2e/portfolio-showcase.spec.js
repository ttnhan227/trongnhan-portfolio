import { expect, test } from "@playwright/test";

test("loads Classic Windows desktop with clickable file icons and About_Me.txt open", async ({
  page,
}) => {
  const errors = [];
  const requests = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("request", (r) => requests.push(r.url()));

  await page.goto("/");

  await expect(
    page.getByRole("heading", { name: "Tran Trong Nhan", level: 1 }),
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: "Download CV" }),
  ).toHaveAttribute("href", "/Tran_Trong_Nhan_CV.pdf");
  await expect(
    page.getByRole("link", { name: "GitHub", exact: true }),
  ).toHaveAttribute("href", "https://github.com/ttnhan227");
  await expect(
    page.getByRole("link", { name: "LinkedIn", exact: true }),
  ).toHaveAttribute("href", "https://www.linkedin.com/in/trantrongnhan");

  for (const label of [
    "Groundwork.exe",
    "Recon_QA.py",
    "Tenvora.app",
    "LogiFlow.log",
  ]) {
    await expect(
      page.locator(".desktop-icons").getByRole("button", { name: label }),
    ).toBeVisible();
  }

  expect(
    requests.filter((u) => /phaser|village|tilesets|maps\//.test(u)),
  ).toEqual([]);
  expect(errors).toEqual([]);
});

test("clicking project desktop files opens dedicated Windows, minimizes, restores, and closes", async ({
  page,
}) => {
  await page.goto("/");

  await page
    .locator(".desktop-icons")
    .getByRole("button", { name: "Groundwork.exe" })
    .click();

  const gwWin = page.locator("#win-groundwork");
  await expect(gwWin).toBeVisible();
  await expect(
    gwWin.getByRole("heading", { name: "Groundwork", level: 2 }),
  ).toBeVisible();

  // Minimize via titlebar button
  await gwWin.getByRole("button", { name: /Minimize Groundwork/ }).click();
  await expect(gwWin).not.toBeVisible();

  // Restore via bottom taskbar
  await page
    .locator(".taskbar-windows")
    .getByRole("button", { name: "Groundwork.exe" })
    .click();
  await expect(gwWin).toBeVisible();

  // Close window
  await gwWin.getByRole("button", { name: /Close Groundwork/ }).click();
  await expect(gwWin).toHaveCount(0);
});

test("Start menu opens Skills.sys window", async ({ page }) => {
  await page.goto("/");

  await page.getByRole("button", { name: "Start" }).click();
  await expect(page.getByRole("menu", { name: "Start menu" })).toBeVisible();

  await page.getByRole("menuitem", { name: "Skills.sys" }).click();
  const skillsWin = page.locator("#win-skills");
  await expect(skillsWin).toBeVisible();
  await expect(skillsWin.getByText("Backend & APIs")).toBeVisible();
});

test("project windows run interactive demos and switch to Screenshots & Specs lightbox", async ({
  page,
}) => {
  await page.goto("/");

  await page
    .locator(".desktop-icons")
    .getByRole("button", { name: "Tenvora.app" })
    .click();

  const tenvoraWin = page.locator("#win-tenvora");
  await expect(tenvoraWin).toBeVisible();

  // Exercise interactive bilingual ledger demo
  await tenvoraWin.getByRole("button", { name: "VI", exact: true }).click();
  await expect(tenvoraWin.getByText("Tiền đã thu")).toBeVisible();

  // Switch to Screenshots & Specs tab and test gallery + native dialog lightbox
  await tenvoraWin
    .getByRole("tab", { name: /Screenshots & Specs/ })
    .click();

  await tenvoraWin
    .getByRole("tab", { name: /Mobile sales ledger/ })
    .click();
  const previewImg = tenvoraWin.locator(".gallery-img");
  await expect(previewImg).toHaveAttribute("src", /mobile\.png/);
  await expect
    .poll(() =>
      previewImg.evaluate((img) => img.complete && img.naturalWidth > 0),
    )
    .toBe(true);

  await tenvoraWin
    .getByRole("button", { name: /Expand Tenvora screenshot/ })
    .click();

  const dialog = page.locator("dialog.os-lightbox");
  await expect(dialog).toBeVisible();
  await expect(
    dialog.getByRole("heading", { name: "Mobile sales ledger", level: 1 }),
  ).toBeVisible();

  await page.keyboard.press("Escape");
  await expect(dialog).not.toBeVisible();
});

test("system tray theme toggle updates color-scheme meta and persists across reload", async ({
  page,
}) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/");

  await page.getByRole("button", { name: /Switch to dark theme/ }).click();

  await expect
    .poll(() =>
      page
        .locator('meta[name="color-scheme"]')
        .getAttribute("content"),
    )
    .toBe("dark");

  await page.reload();
  await expect
    .poll(() =>
      page
        .locator('meta[name="color-scheme"]')
        .getAttribute("content"),
    )
    .toBe("dark");

  await page.getByRole("button", { name: /Switch to light theme/ }).click();
  await expect
    .poll(() =>
      page
        .locator('meta[name="color-scheme"]')
        .getAttribute("content"),
    )
    .toBe("light dark");
});

test("zero horizontal overflow and >=42px touch targets across mobile and desktop", async ({
  page,
}) => {
  const viewports = [
    { width: 360, height: 800 },
    { width: 390, height: 844 },
    { width: 1440, height: 900 },
  ];

  await page.emulateMedia({ reducedMotion: "reduce" });

  for (const vp of viewports) {
    await page.setViewportSize(vp);
    await page.goto("/");

    const scrollWidth = await page.evaluate(
      () => document.documentElement.scrollWidth,
    );
    expect(scrollWidth).toBeLessThanOrEqual(vp.width);

    const minTargetHeight = await page.evaluate(() => {
      const controls = Array.from(
        document.querySelectorAll(".win95-btn, .desktop-icon"),
      );
      return Math.min(
        ...controls.map((el) => Math.round(el.getBoundingClientRect().height)),
      );
    });
    expect(minTargetHeight).toBeGreaterThanOrEqual(42);
  }
});
