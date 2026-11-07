import { createServer } from 'vite';
import { chromium } from '@playwright/test';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const OUT_DIR = join(process.cwd(), 'artifacts', 'screenshots', 'baseline');
await mkdir(OUT_DIR, { recursive: true });

async function runAudit() {
  const server = await createServer({
    server: { port: 5193, host: '127.0.0.1' },
    logLevel: 'error',
  });
  await server.listen();
  const baseUrl = 'http://127.0.0.1:5193';
  console.log(`Vite running at ${baseUrl}`);

  const browser = await chromium.launch({ headless: true });
  const report = {
    consoleErrors: [],
    failedRequests: [],
    overflows: [],
    viewportsTested: [],
    dialogsTested: [],
  };

  const viewports = [
    { name: 'desktop-1440x900', width: 1440, height: 900 },
    { name: 'laptop-1366x768', width: 1366, height: 768 },
    { name: 'tablet-768x1024', width: 768, height: 1024 },
    { name: 'mobile-390x844', width: 390, height: 844 },
    { name: 'mobile-360x800', width: 360, height: 800 },
  ];

  for (const vp of viewports) {
    report.viewportsTested.push(vp.name);
    const context = await browser.newContext({
      viewport: { width: vp.width, height: vp.height },
      deviceScaleFactor: 1,
    });
    const page = await context.newPage();

    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        report.consoleErrors.push(`[${vp.name}] ${msg.text()}`);
      }
    });

    page.on('requestfailed', (req) => {
      report.failedRequests.push(`[${vp.name}] ${req.url()} - ${req.failure()?.errorText}`);
    });

    // 1. Title screen
    await page.goto(`${baseUrl}/`, { waitUntil: 'networkidle' });
    await page.screenshot({ path: join(OUT_DIR, `title-${vp.name}.png`) });

    const overflowTitle = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
    if (overflowTitle) report.overflows.push(`title on ${vp.name}`);

    // 2. Plain Portfolio (#portfolio)
    await page.goto(`${baseUrl}/#portfolio`, { waitUntil: 'networkidle' });
    await page.screenshot({ path: join(OUT_DIR, `portfolio-${vp.name}.png`) });
    await page.screenshot({ path: join(OUT_DIR, `portfolio-full-${vp.name}.png`), fullPage: true });

    if (vp.name === 'desktop-1440x900' || vp.name === 'mobile-390x844') {
      const detailsCount = await page.locator('details').count();
      for (let i = 0; i < detailsCount; i++) {
        await page.locator('details').nth(i).evaluate((el) => { el.open = true; });
      }
      await page.waitForTimeout(300);
      await page.screenshot({ path: join(OUT_DIR, `portfolio-expanded-${vp.name}.png`), fullPage: true });
    }

    const overflowPortfolio = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
    if (overflowPortfolio) report.overflows.push(`portfolio on ${vp.name}`);

    // 3. Game screen on desktop and mobile
    if (vp.name === 'desktop-1440x900' || vp.name === 'mobile-390x844') {
      await page.goto(`${baseUrl}/`, { waitUntil: 'networkidle' });
      await page.getByRole('button', { name: 'New game', exact: true }).click();
      await page.waitForSelector('.game-canvas');
      await page.waitForTimeout(500);
      await page.screenshot({ path: join(OUT_DIR, `game-exterior-${vp.name}.png`) });

      const overflowGame = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
      if (overflowGame) report.overflows.push(`game on ${vp.name}`);

      if (vp.name === 'desktop-1440x900') {
        // Toggle Night
        await page.getByRole('button', { name: 'Day', exact: true }).click();
        await page.waitForTimeout(200);
        await page.screenshot({ path: join(OUT_DIR, `game-exterior-night-${vp.name}.png`) });
        await page.getByRole('button', { name: 'Night', exact: true }).click();

        // Toggle Scanlines
        await page.getByRole('button', { name: 'Scanlines', exact: true }).click();
        await page.waitForTimeout(200);
        await page.screenshot({ path: join(OUT_DIR, `game-exterior-scanlines-${vp.name}.png`) });
        await page.getByRole('button', { name: 'Scanlines', exact: true }).click();
      }
    }

    await context.close();
  }

  // 4. Test Dialogs & Interactive Panels in Game Mode
  const dialogContext = await browser.newContext({
    viewport: { width: 1440, height: 900 },
  });
  const dialogPage = await dialogContext.newPage();
  await dialogPage.goto(`${baseUrl}/`, { waitUntil: 'networkidle' });
  await dialogPage.getByRole('button', { name: 'New game', exact: true }).click();
  await dialogPage.waitForSelector('.game-canvas');
  await dialogPage.waitForTimeout(500);

  // Journal
  await dialogPage.getByRole('button', { name: 'Journal', exact: true }).click();
  await dialogPage.waitForSelector('dialog[open]');
  await dialogPage.screenshot({ path: join(OUT_DIR, 'dialog-journal.png') });
  report.dialogsTested.push('journal');

  // Groundwork Dialog
  await dialogPage.getByRole('button', { name: /UNEXPLORED Groundwork/ }).click();
  await dialogPage.waitForSelector('dialog[open]');
  await dialogPage.screenshot({ path: join(OUT_DIR, 'dialog-project-groundwork.png') });
  report.dialogsTested.push('groundwork');
  await dialogPage.keyboard.press('Escape');

  // Recon QA Dialog
  await dialogPage.getByRole('button', { name: 'Journal', exact: true }).click();
  await dialogPage.getByRole('button', { name: /UNEXPLORED Recon QA/ }).click();
  await dialogPage.waitForSelector('dialog[open]');
  await dialogPage.screenshot({ path: join(OUT_DIR, 'dialog-project-recon-qa.png') });
  report.dialogsTested.push('recon-qa');
  await dialogPage.keyboard.press('Escape');

  // Tenvora Dialog
  await dialogPage.getByRole('button', { name: 'Journal', exact: true }).click();
  await dialogPage.getByRole('button', { name: /UNEXPLORED Tenvora/ }).click();
  await dialogPage.waitForSelector('dialog[open]');
  await dialogPage.screenshot({ path: join(OUT_DIR, 'dialog-project-tenvora-web.png') });
  await dialogPage.getByRole('button', { name: 'Mobile sales ledger' }).click();
  await dialogPage.waitForTimeout(200);
  await dialogPage.screenshot({ path: join(OUT_DIR, 'dialog-project-tenvora-mobile.png') });
  report.dialogsTested.push('tenvora');
  await dialogPage.keyboard.press('Escape');

  // LogiFlow Dialog
  await dialogPage.getByRole('button', { name: 'Journal', exact: true }).click();
  await dialogPage.getByRole('button', { name: /UNEXPLORED LogiFlow/ }).click();
  await dialogPage.waitForSelector('dialog[open]');
  await dialogPage.screenshot({ path: join(OUT_DIR, 'dialog-project-logiflow.png') });
  report.dialogsTested.push('logiflow');
  await dialogPage.keyboard.press('Escape');
  await dialogContext.close();

  // Test other dialogs with dedicated contexts and addInitScript:
  const key = 'nhan-workshop-village-v1';
  const saveScenarios = [
    { name: 'dialog-about-workbench.png', scene: 'about', position: { x: 88, y: 83 }, label: 'about' },
    { name: 'dialog-skills-inventory.png', scene: 'about', position: { x: 152, y: 83 }, label: 'skills' },
    { name: 'dialog-resume-scroll.png', scene: 'about', position: { x: 168, y: 135 }, label: 'resume' },
    { name: 'dialog-experience-chapters.png', scene: 'village', position: { x: 200, y: 420 }, label: 'experience' },
    { name: 'dialog-contact-mailbox.png', scene: 'village', position: { x: 328, y: 440 }, label: 'contact' },
  ];

  for (const scen of saveScenarios) {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    await ctx.addInitScript(({ k, scen }) => {
      localStorage.setItem(k, JSON.stringify({ version: 1, scene: scen.scene, position: scen.position, visited: [] }));
    }, { k: key, scen });
    const p = await ctx.newPage();
    await p.goto(`${baseUrl}/`, { waitUntil: 'networkidle' });
    await p.getByRole('button', { name: 'Continue', exact: true }).click();
    await p.waitForSelector('.game-canvas');
    await p.waitForTimeout(400);
    await p.keyboard.press('e');
    try {
      await p.waitForSelector('dialog[open]', { timeout: 3000 });
      await p.screenshot({ path: join(OUT_DIR, scen.name) });
      report.dialogsTested.push(scen.label);
    } catch (e) {
      console.warn(`Could not trigger dialog for ${scen.label}: ${e.message}`);
    }
    await ctx.close();
  }

  await browser.close();
  await server.close();

  await writeFile(join(OUT_DIR, 'baseline-report.json'), JSON.stringify(report, null, 2));
  console.log('Baseline audit successfully completed!');
}

runAudit().catch((err) => {
  console.error('Audit failed:', err);
  process.exit(1);
});
