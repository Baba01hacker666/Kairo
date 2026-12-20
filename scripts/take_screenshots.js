import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { preview } from 'vite';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const BASE = process.env.BASE_URL || 'http://127.0.0.1:4173';
const OUTPUT_DIR = path.join(ROOT, 'screenshots');

const VIEWS = [
  { name: 'hub', url: `${BASE}/` },
  { name: 'fox-odyssey-start', url: `${BASE}/examples/fox-odyssey/index.html`, wait: 1500 },
  { name: 'fox-odyssey-game', url: `${BASE}/examples/fox-odyssey/index.html`, click: '#start-new-btn', wait: 5000 },
  { name: 'go-wasm', url: `${BASE}/examples/go-wasm/index.html` },
  { name: 'go-runner', url: `${BASE}/examples/go-runner/index.html` },
  { name: 'stickman', url: `${BASE}/examples/stickman-game/index.html` },
  { name: 'cherry-blossoms', url: `${BASE}/examples/cherry-blossoms/index.html` },
  { name: 'high-quality-render', url: `${BASE}/examples/high-quality-render/index.html` },
  { name: 'fox-game', url: `${BASE}/examples/fox-game/index.html` },
  { name: 'go-fox', url: `${BASE}/examples/go-fox/index.html` },
  { name: 'the-arrival-1', url: `${BASE}/examples/the-arrival/index.html`, wait: 5000 },
  { name: 'the-arrival-2', url: `${BASE}/examples/the-arrival/index.html`, wait: 10000 },
  { name: 'the-arrival-3', url: `${BASE}/examples/the-arrival/index.html`, wait: 18000 }
];

async function run() {
  fs.mkdirSync(OUTPUT_DIR, { recursive: true });
  const server = process.env.BASE_URL ? null : await preview({
    root: ROOT,
    preview: { host: '127.0.0.1', port: 4173, strictPort: true }
  });
  let browser;
  const failures = [];

  try {
    browser = await chromium.launch({
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox', '--use-gl=swiftshader']
    });
    const context = await browser.newContext({ viewport: { width: 1280, height: 720 } });
    const page = await context.newPage();
    page.on('pageerror', error => console.error('[browser]', error.message));

    for (const view of VIEWS) {
      console.log(`Capturing ${view.name}...`);
      try {
        const response = await page.goto(view.url, { waitUntil: 'domcontentloaded', timeout: 15000 });
        if (response && !response.ok()) throw new Error(`HTTP ${response.status()}`);
        if (view.click) await page.click(view.click);
        await page.waitForTimeout(view.wait ?? 3000);
        const screenshotPath = path.join(OUTPUT_DIR, `${view.name}.png`);
        await page.screenshot({ path: screenshotPath });
        console.log(`Saved ${screenshotPath}`);
      } catch (error) {
        failures.push(view.name);
        console.error(`Failed to capture ${view.name}:`, error);
      }
    }
  } finally {
    await browser?.close();
    await server?.close();
  }

  if (failures.length > 0) throw new Error(`Screenshot failures: ${failures.join(', ')}`);
  console.log(`Captured ${VIEWS.length} views successfully.`);
}

run().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
