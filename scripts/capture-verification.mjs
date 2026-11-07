import { createServer } from 'vite';
import { chromium } from '@playwright/test';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const OUT_DIR = join(process.cwd(), 'artifacts', 'screenshots', 'verification');
await mkdir(OUT_DIR, { recursive: true });

async function run() {
  const server = await createServer({
    server: { port: 5196, host: '127.0.0.1' },
    logLevel: 'error',
  });
  await server.listen();
  const baseUrl = 'http://127.0.0.1:5196';

  const browser = await chromium.launch({ headless: true });
  const viewports = [
    { name: 'desktop-1440x900', width: 1440, height: 900 },
    { name: 'laptop-1366x768', width: 1366, height: 768 },
    { name: 'tablet-768x1024', width: 768, height: 1024 },
    { name: 'mobile-390x844', width: 390, height: 844 },
    { name: 'mobile-360x800', width: 360, height: 800 },
  ];

  const report = {
    viewportsTested: [],
    overflows: [],
    consoleErrors: [],
  };

  for (const vp of viewports) {
    report.viewportsTested.push(vp.name);
    const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height } });
    const page = await ctx.newPage();

    page.on('console', (msg) => {
      if (msg.type() === 'error') report.consoleErrors.push(`[${vp.name}] ${msg.text()}`);
    });

    // 1. Visit #portfolio directly
    await page.goto(`${baseUrl}/#portfolio`, { waitUntil: 'networkidle' });
    await page.waitForSelector('#portfolio');
    await page.waitForTimeout(300);

    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
    if (overflow) report.overflows.push(`portfolio on ${vp.name}`);

    await page.screenshot({ path: join(OUT_DIR, `portfolio-viewport-${vp.name}.png`) });
    await page.screenshot({ path: join(OUT_DIR, `portfolio-full-${vp.name}.png`), fullPage: true });

    // 2. On desktop, test Lightbox modal & tab click
    if (vp.name === 'desktop-1440x900') {
      // Click 2nd tab on Groundwork (Storage Analyzer)
      const tab2 = page.locator('#groundwork button.gallery-tab-btn').nth(1);
      if (await tab2.count() > 0) {
        await tab2.click();
        await page.waitForTimeout(200);
        await page.screenshot({ path: join(OUT_DIR, `groundwork-tab2-${vp.name}.png`) });
      }

      // Click gallery display card to open Lightbox
      await page.locator('#groundwork .gallery-display-card').click();
      await page.waitForSelector('.lightbox-overlay');
      await page.waitForTimeout(200);
      await page.screenshot({ path: join(OUT_DIR, `lightbox-modal-${vp.name}.png`) });
      await page.keyboard.press('Escape');

      // Test Copy Email button
      await page.getByRole('button', { name: /Copy Email/i }).first().click();
      await page.waitForTimeout(100);
      await page.screenshot({ path: join(OUT_DIR, `email-copied-state-${vp.name}.png`) });
    }

    // 3. On mobile 390x844, test Tenvora mobile tab
    if (vp.name === 'mobile-390x844') {
      const tenvoraTab = page.locator('#tenvora button.gallery-tab-btn').nth(1);
      if (await tenvoraTab.count() > 0) {
        await tenvoraTab.click();
        await page.waitForTimeout(200);
        await page.screenshot({ path: join(OUT_DIR, `tenvora-mobile-tab-${vp.name}.png`) });
      }
    }

    await ctx.close();
  }

  await browser.close();
  await server.close();

  await writeFile(join(OUT_DIR, 'verification-report.json'), JSON.stringify(report, null, 2));
  console.log('Verification screenshots captured!');
  console.log(JSON.stringify(report, null, 2));
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
