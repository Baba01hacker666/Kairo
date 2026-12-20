/**
 * Headless QA Script: Launches Fox's Puzzle Quest, triggers AI Auto-Play on Level 1,
 * captures screenshot and video recording artifacts.
 */
import { chromium } from 'playwright';
import { preview } from 'vite';
import path from 'path';
import fs from 'fs';

const ARTIFACT_DIR = path.join(process.cwd(), 'output', 'qa');

async function run() {
  fs.mkdirSync(ARTIFACT_DIR, { recursive: true });
  console.log('🚀 Starting Vite preview server...');
  const server = await preview({
    preview: { host: '127.0.0.1', port: 4173, strictPort: true }
  });
  await server.listen();
  console.log('Server running at http://localhost:4173');

  console.log('🌐 Launching Headless Chromium browser...');
  const browser = await chromium.launch({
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
    acceptDownloads: true
  });

  const page = await context.newPage();

  // Listen for browser downloads and save directly to project root
  page.on('download', async (download) => {
    const filename = download.suggestedFilename() || 'fox-level1-qa-gameplay-recording.webm';
    const targetPath = path.join(ARTIFACT_DIR, filename);
    await download.saveAs(targetPath);
    console.log(`📥 Saved downloaded recording artifact: ${targetPath}`);
  });

  const targetUrl = 'http://localhost:4173/examples/fox-game/index.html';
  console.log(`Opening Fox Game at target URL: ${targetUrl}...`);
  await page.goto(targetUrl, { waitUntil: 'networkidle' });
  await page.waitForTimeout(3000);

  // Take initial loading screenshot
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'fox-level1-qa-start.png') });

  console.log('🤖 Triggering AI Test & Record button...');
  await page.evaluate(() => {
    if (typeof window.runAiTestLevel1Record === 'function') {
      window.runAiTestLevel1Record();
    } else {
      document.getElementById('btn-ai-autoplay')?.click();
    }
  });

  console.log('Waiting for Level 1 AI clearance...');
  await page.waitForTimeout(14000);

  // Take Level 1 clearance screenshot
  const screenshotPath = path.join(ARTIFACT_DIR, 'fox-level1-qa-cleared.png');
  await page.screenshot({ path: screenshotPath, fullPage: true });
  console.log(`📸 Saved Level 1 QA Screenshot artifact to: ${screenshotPath}`);

  // Trigger memory map dump export
  console.log('🧠 Exporting Engine Memory Map Dump JSON artifact...');
  await page.evaluate(() => {
    if (typeof window.getMemoryMapDump === 'function') {
      window.getMemoryMapDump();
    }
  });

  await page.waitForTimeout(2000);
  console.log('✅ QA Run Complete! Closing browser...');
  await browser.close();
  await server.close();
  process.exit(0);
}

run().catch(err => {
  console.error('QA Recording script error:', err);
  process.exit(1);
});
