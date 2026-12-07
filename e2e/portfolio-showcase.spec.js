import { expect, test } from "@playwright/test";

test("loads above-the-fold Retro OS blog portfolio with all 4 flagship projects and real links", async ({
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

  const projectArticles = page.locator("article.project-window");
  await expect(projectArticles).toHaveCount(4);

  for (const title of ["Groundwork", "Recon QA", "Tenvora", "LogiFlow"]) {
    await expect(
      page.getByRole("heading", { name: title, level: 3 }),
    ).toBeVisible();
  }

  // Test blog category filter pills
  await page.getByRole("button", { name: /QA & Tooling/ }).click();
  await expect(projectArticles).toHaveCount(1);
  await expect(
    page.getByRole("heading", { name: "Recon QA", level: 3 }),
  ).toBeVisible();

  await page.getByRole("button", { name: /All posts/ }).click();
  await expect(projectArticles).toHaveCount(4);

  expect(
    requests.filter((u) => /phaser|village|tilesets|maps\//.test(u)),
  ).toEqual([]);
  expect(errors).toEqual([]);
});

test("OS directory tabs switch by click and keyboard and jump back from skill proof", async ({
  page,
}) => {
  await page.goto("/");

  const skillsTab = page.getByRole("tab", { name: /Skills/ });
  const historyTab = page.getByRole("tab", { name: /History/ });
  const contactTab = page.getByRole("tab", { name: /Contact/ });

  await skillsTab.click();
  await expect(
    page.getByRole("heading", { name: /Skills & Project Proof/, level: 2 }),
  ).toBeVisible();

  await skillsTab.press("ArrowDown");
  await expect(historyTab).toHaveAttribute("aria-selected", "true");
  await expect(
    page.getByRole("heading", { name: /Education & Project History/, level: 2 }),
  ).toBeVisible();
  await expect(
    page.getByText("Distinction · 84.25/100", { exact: true }),
  ).toBeVisible();

  await historyTab.press("ArrowDown");
  await expect(contactTab).toHaveAttribute("aria-selected", "true");
  await expect(
    page.getByRole("heading", { name: /Resume & Direct Contact/, level: 2 }),
  ).toBeVisible();

  await skillsTab.click();
  await page
    .getByRole("button", { name: "Recon QA" })
    .first()
    .click();
  await expect(
    page.getByRole("tab", { name: /Projects/ }),
  ).toHaveAttribute("aria-selected", "true");
  await expect(
    page.getByRole("heading", { name: "Recon QA", level: 3 }),
  ).toBeVisible();
});

test("project gallery tabs switch captures and native dialog lightbox closes on Escape", async ({
  page,
}) => {
  await page.goto("/");

  const tenvoraCard = page.locator("#tenvora");
  await tenvoraCard
    .getByRole("tab", { name: /Mobile sales ledger/ })
    .click();
  const previewImg = tenvoraCard.locator(".gallery-img");
  await expect(previewImg).toHaveAttribute("src", /mobile\.png/);
  await expect
    .poll(() =>
      previewImg.evaluate((img) => img.complete && img.naturalWidth > 0),
    )
    .toBe(true);

  await tenvoraCard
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

test("theme toggle updates color-scheme meta and persists across reload", async ({
  page,
}) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/");

  const toggleBtn = page.getByRole("button", {
    name: /Switch to dark theme/,
  });
  await toggleBtn.click();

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
        document.querySelectorAll(".os-btn, .dir-row, .filter-pill, .gallery-tab"),
      );
      return Math.min(
        ...controls.map((el) => Math.round(el.getBoundingClientRect().height)),
      );
    });
    expect(minTargetHeight).toBeGreaterThanOrEqual(42);
  }
});
