import { chromium } from "playwright";
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";

const OUT_DIR = "C:/Users/ttnha/.gemini/antigravity/brain/2832ffe3-170e-45b2-8d79-ea8605a06f90/images/upgrades-verified";
fs.mkdirSync(OUT_DIR, { recursive: true });

async function waitForServer(url, timeoutMs = 15000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(url);
      if (res.ok || res.status === 200 || res.status === 304) return true;
    } catch (_) {}
    await new Promise((r) => setTimeout(r, 400));
  }
  throw new Error(`Server at ${url} not ready in ${timeoutMs}ms`);
}

async function capture() {
  console.log("Starting Vite preview on port 5195...");
  const server = spawn("npm.cmd", ["run", "preview", "--", "--port", "5195", "--host", "127.0.0.1"], {
    stdio: "inherit",
    shell: true,
  });

  try {
    await waitForServer("http://127.0.0.1:5195/#portfolio");
    const browser = await chromium.launch({ headless: true });
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });

    // 1. Plain Portfolio Hero
    await page.goto("http://127.0.0.1:5195/#portfolio");
    await page.waitForTimeout(500);
    await page.screenshot({ path: path.join(OUT_DIR, "01-portfolio-hero.png") });

    // 2. Groundwork Tabs
    const groundworkCard = page.locator(".project-entry-card").first();
    await groundworkCard.scrollIntoViewIfNeeded();
    await page.waitForTimeout(400);
    await page.screenshot({ path: path.join(OUT_DIR, "02-groundwork-tabs.png") });

    // 3. Title Screen
    await page.goto("http://127.0.0.1:5195/#home");
    await page.waitForTimeout(500);
    await page.screenshot({ path: path.join(OUT_DIR, "03-title-screen.png") });

    // 4. Start New Game - Spawn
    await page.getByRole("button", { name: "New game" }).click();
    await page.waitForTimeout(1000);
    await page.screenshot({ path: path.join(OUT_DIR, "04-village-spawn.png") });

    // 5. Walk North to Central Plaza
    await page.keyboard.down("w");
    await page.waitForTimeout(1200);
    await page.keyboard.up("w");
    await page.waitForTimeout(400);
    await page.screenshot({ path: path.join(OUT_DIR, "05-central-plaza.png") });

    // 6. Open Quest Journal (Craftsman Icons!)
    await page.getByRole("button", { name: "Journal" }).click();
    await page.waitForTimeout(500);
    await page.screenshot({ path: path.join(OUT_DIR, "06-quest-journal.png") });
    await page.keyboard.press("Escape");
    await page.waitForTimeout(300);

    // 7. Mobile Viewport (390px)
    await page.setViewportSize({ width: 390, height: 844 });
    await page.waitForTimeout(400);
    await page.screenshot({ path: path.join(OUT_DIR, "07-mobile-game-dpad.png") });

    await browser.close();
    console.log("All upgrade screenshots saved to:", OUT_DIR);
  } finally {
    server.kill();
  }
}

capture().catch(console.error);
