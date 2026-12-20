import { chromium } from 'playwright';
import { preview } from 'vite';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ARTIFACT_DIR = path.join(ROOT, 'output', 'arrival');
const TEMP_VIDEO_DIR = path.join(ARTIFACT_DIR, 'tmp_video');
const ORIGIN = 'http://127.0.0.1:4173';

async function run() {
  fs.mkdirSync(TEMP_VIDEO_DIR, { recursive: true });
  const server = await preview({
    root: ROOT,
    preview: { host: '127.0.0.1', port: 4173, strictPort: true }
  });
  let browser;

  try {
    browser = await chromium.launch({
      headless: true,
      args: [
        '--use-gl=swiftshader',
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--ignore-gpu-blocklist',
        '--disable-dev-shm-usage'
      ]
    });
    const context = await browser.newContext({
      viewport: { width: 1280, height: 720 },
      recordVideo: { dir: TEMP_VIDEO_DIR, size: { width: 1280, height: 720 } }
    });
    const page = await context.newPage();
    page.on('console', message => console.log('[browser]', message.text()));
    page.on('pageerror', error => console.error('[browser]', error.message));

    const url = `${ORIGIN}/examples/the-arrival/index.html`;
    console.log(`Opening ${url}`);
    await page.goto(url, { waitUntil: 'networkidle', timeout: 30000 });

    // Capture the complete cinematic, including its fade-out and end card.
    console.log('Recording cinematic (65 seconds)...');
    await page.waitForTimeout(65000);
    await page.screenshot({ path: path.join(ARTIFACT_DIR, 'the-arrival-frame.png') });

    const video = page.video();
    if (!video) throw new Error('Playwright did not create a video for this page.');
    await context.close();
    await browser.close();
    browser = null;

    const recordedPath = await video.path();
    fs.copyFileSync(recordedPath, path.join(ARTIFACT_DIR, 'the-arrival.webm'));
    fs.rmSync(TEMP_VIDEO_DIR, { recursive: true, force: true });
    console.log(`Video saved: ${path.join(ARTIFACT_DIR, 'the-arrival.webm')}`);
  } finally {
    await browser?.close();
    await server.close();
  }
}

run().catch(error => {
  console.error('Arrival recording failed:', error);
  process.exitCode = 1;
});
