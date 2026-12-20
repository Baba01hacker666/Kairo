import { chromium } from 'playwright';
import { preview } from 'vite';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUTPUT_DIR = path.join(ROOT, 'output');
const ORIGIN = 'http://127.0.0.1:4173';

async function run() {
  fs.mkdirSync(OUTPUT_DIR, { recursive: true });
  const server = await preview({
    root: ROOT,
    preview: { host: '127.0.0.1', port: 4173, strictPort: true }
  });
  let browser;

  try {
    browser = await chromium.launch({
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox', '--autoplay-policy=no-user-gesture-required']
    });
    const context = await browser.newContext({
      viewport: { width: 1920, height: 1080 },
      acceptDownloads: true
    });
    const page = await context.newPage();
    page.on('pageerror', error => console.error('[browser]', error.message));

    console.log('Navigating to the production GDP explainer...');
    await page.goto(`${ORIGIN}/examples/gdp-explainer/index.html`, { waitUntil: 'networkidle' });
    const downloadPromise = page.waitForEvent('download', { timeout: 60_000 });
    downloadPromise.catch(() => {});
    await page.click('#btn-start');

    console.log('Waiting for the in-game recording to finish...');
    const download = await downloadPromise;
    const videoPath = path.join(OUTPUT_DIR, 'gdp-explainer.webm');
    await download.saveAs(videoPath);
    console.log(`Video saved: ${videoPath}`);
  } finally {
    await browser?.close();
    await server.close();
  }
}

run().catch(error => {
  console.error('GDP video generation failed:', error);
  process.exitCode = 1;
});
