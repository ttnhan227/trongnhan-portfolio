import { createServer } from "vite";
import { chromium } from "@playwright/test";
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";

const OUT_DIR = join(process.cwd(), "artifacts", "screenshots", "verification");
await mkdir(OUT_DIR, { recursive: true });

async function run() {
  const server = await createServer({
    server: { port: 5196, host: "127.0.0.1" },
    logLevel: "error",
  });
  await server.listen();
  const baseUrl = "http://127.0.0.1:5196";

  const browser = await chromium.launch({ headless: true });
  const viewports = [
    { name: "desktop-1440x900", width: 1440, height: 900 },
    { name: "mobile-390x844", width: 390, height: 844 },
    { name: "mobile-360x800", width: 360, height: 800 },
  ];

  const report = {
    viewportsTested: [],
    overflows: [],
    consoleErrors: [],
  };

  for (const vp of viewports) {
    report.viewportsTested.push(vp.name);
    const ctx = await browser.newContext({
      viewport: { width: vp.width, height: vp.height },
      colorScheme: "light",
    });
    const page = await ctx.newPage();

    page.on("console", (msg) => {
      if (msg.type() === "error") {
        report.consoleErrors.push(`[${vp.name}] ${msg.text()}`);
      }
    });

    await page.goto(baseUrl, { waitUntil: "networkidle" });
    await page.waitForSelector("#main-workspace");
    await page.waitForTimeout(250);

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    );
    if (overflow) report.overflows.push(`light on ${vp.name}`);

    await page.screenshot({
      path: join(OUT_DIR, `light-viewport-${vp.name}.png`),
    });

    if (vp.name === "desktop-1440x900") {
      await page.getByRole("button", { name: /Switch to dark theme/ }).click();
      await page.waitForTimeout(150);
      await page.screenshot({
        path: join(OUT_DIR, `dark-viewport-${vp.name}.png`),
      });

      await page.getByRole("button", { name: /Switch to light theme/ }).click();
      await page.waitForTimeout(150);

      await page
        .locator("#groundwork")
        .getByRole("button", { name: /Expand Groundwork screenshot/ })
        .click();
      await page.waitForSelector("dialog.os-lightbox[open]");
      await page.waitForTimeout(150);
      await page.screenshot({
        path: join(OUT_DIR, `lightbox-modal-${vp.name}.png`),
      });
      await page.keyboard.press("Escape");

      await page.getByRole("tab", { name: /Skills/ }).click();
      await page.waitForTimeout(150);
      await page.screenshot({
        path: join(OUT_DIR, `skills-tab-${vp.name}.png`),
      });
    }

    await ctx.close();
  }

  await browser.close();
  await server.close();

  await writeFile(
    join(OUT_DIR, "verification-report.json"),
    JSON.stringify(report, null, 2),
  );
  console.log(JSON.stringify(report, null, 2));
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
