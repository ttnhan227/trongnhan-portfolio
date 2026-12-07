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
    await page.waitForSelector("#win-about");
    await page.waitForTimeout(250);

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    );
    if (overflow) report.overflows.push(`light on ${vp.name}`);

    await page.screenshot({
      path: join(OUT_DIR, `win95-desktop-${vp.name}.png`),
    });

    if (vp.name === "desktop-1440x900") {
      // Open Groundwork.exe window on top of About_Me.txt
      await page
        .locator(".desktop-icons")
        .getByRole("button", { name: "Groundwork.exe" })
        .click();
      await page.waitForTimeout(250);
      await page.screenshot({
        path: join(OUT_DIR, `win95-project-open-${vp.name}.png`),
      });

      // Open Start Menu
      await page.getByRole("button", { name: "Start" }).click();
      await page.waitForTimeout(200);
      await page.screenshot({
        path: join(OUT_DIR, `win95-startmenu-${vp.name}.png`),
      });

      // Toggle Midnight CRT Dark Mode
      await page.getByRole("button", { name: /Switch to dark theme/ }).click();
      await page.waitForTimeout(200);
      await page.screenshot({
        path: join(OUT_DIR, `win95-dark-${vp.name}.png`),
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
