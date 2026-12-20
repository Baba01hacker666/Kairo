import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { JSDOM } from 'jsdom';
import { demos, filterDemos } from '../hub/demos.ts';
import { artworkFor } from '../hub/artwork.ts';

const rootFile = relative => fileURLToPath(new URL(`../${relative}`, import.meta.url));

test('hub catalog has unique, existing destinations and valid filters', () => {
  assert.equal(demos.length, 27);
  assert.equal(new Set(demos.map(demo => demo.href)).size, demos.length);
  assert.equal(new Set(demos.map(demo => demo.title)).size, demos.length);

  const validCategories = new Set(['studio', 'wasm', '3d', 'physics', 'ai']);
  for (const demo of demos) {
    assert.ok(existsSync(rootFile(demo.href)), `Missing destination: ${demo.href}`);
    assert.ok(demo.categories.length > 0, `${demo.title} has no category`);
    for (const category of demo.categories) assert.ok(validCategories.has(category));
  }
  for (const category of validCategories) {
    assert.ok(filterDemos('', category).length > 0, `Empty filter: ${category}`);
  }

  assert.equal(filterDemos('', 'all').length, demos.length);
  assert.deepEqual(filterDemos('FOX mobile', 'all').map(demo => demo.title), ['Fox Odyssey: The Ancient Grove']);
  assert.equal(filterDemos('no-such-experience-xyz', 'all').length, 0);
});

test('hub artwork is valid SVG with document-unique IDs and local image assets', () => {
  const dom = new JSDOM('');
  const allIds = [];

  for (const demo of demos) {
    const artwork = artworkFor(demo);
    if (demo.image) {
      assert.match(artwork, /^<img /);
      assert.ok(artwork.includes(demo.image));
      assert.ok(existsSync(rootFile(`public/${demo.image}`)));
      continue;
    }

    const document = new dom.window.DOMParser().parseFromString(artwork, 'image/svg+xml');
    assert.equal(document.querySelector('parsererror'), null, `Invalid SVG for ${demo.title}`);
    assert.equal(document.documentElement.nodeName, 'svg');
    for (const match of artwork.matchAll(/\sid="([^"]+)"/g)) allIds.push(match[1]);
  }

  assert.equal(new Set(allIds).size, allIds.length, 'SVG IDs must be unique when cards share a document');
  dom.window.close();
});

test('hub quick start awaits the public async API and has no external runtime dependencies', () => {
  const html = readFileSync(rootFile('index.html'), 'utf8');
  const text = html.replace(/<[^>]+>/g, '');
  assert.match(text, /await app\.start\(\);/);
  assert.doesNotMatch(html, /fonts\.googleapis\.com|fonts\.gstatic\.com|cdnjs\.cloudflare\.com|unpkg\.com|cdn\.jsdelivr\.com/);
});
