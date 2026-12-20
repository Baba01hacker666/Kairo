import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { JSDOM } from 'jsdom';
import { GameState, parseSaveData } from '../examples/fox-odyssey/src/state.ts';
import { CrystalPeaksWorld } from '../examples/fox-odyssey/src/world/CrystalPeaksWorld.ts';
import { AzureGrottoWorld } from '../examples/fox-odyssey/src/world/AzureGrottoWorld.ts';
import { EndgameShrineManager } from '../examples/fox-odyssey/src/entities/EndgameShrine.ts';
import { MobileInput } from '../examples/fox-odyssey/src/input/MobileInput.ts';
import { FOX_SPAWN } from '../examples/fox-odyssey/src/player/FoxPlayer.ts';

function replaceGlobal(t, key, value) {
  const descriptor = Object.getOwnPropertyDescriptor(globalThis, key);
  Object.defineProperty(globalThis, key, { value, configurable: true, writable: true });
  t.after(() => {
    if (descriptor) Object.defineProperty(globalThis, key, descriptor);
    else delete globalThis[key];
  });
}

function mockStorage(t, initial = {}) {
  const values = new Map(Object.entries(initial));
  replaceGlobal(t, 'localStorage', {
    getItem: key => values.has(key) ? values.get(key) : null,
    setItem: (key, value) => values.set(key, String(value)),
    removeItem: key => values.delete(key)
  });
  return values;
}

const noop = () => {};
const fakeParticles = { emitBurst: noop };
const fakeAudio = { playSound: noop };

test('fresh spawn clears the shrine dais and all four chime monoliths', () => {
  const spawn = new THREE.Vector3(...FOX_SPAWN);
  assert.ok(Math.hypot(spawn.x, spawn.z) > 9, 'spawn must be outside the central dais');
  for (const [x, z] of [[0, -14], [16, 0], [0, 14], [-16, 0]]) {
    assert.ok(Math.hypot(spawn.x - x, spawn.z - z) > 4, `spawn overlaps chime at ${x},${z}`);
  }
});

test('save parsing sanitizes IDs, positions, discrete state, and boss-derived golden form', () => {
  const parsed = parseSaveData(JSON.stringify({
    timestamp: 1234,
    collectedAcornIds: [0, 19, 20, -1, 2.5, 0],
    collectedWispIds: [0, 1, 2, 3, 4, 5],
    litChimeIds: [1, 2, 3, 4, 0, 5],
    ducksFollowing: 'yes',
    isGoldenForm: false,
    playerPos: [4, null, -2],
    currentLevel: 99,
    currentChapter: 0,
    hearts: 2.9,
    beastsDefeated: -8
  }));

  assert.ok(parsed);
  assert.deepEqual(parsed.collectedAcornIds, [0, 19]);
  assert.equal(parsed.acornsCollected, 2);
  assert.deepEqual(parsed.collectedWispIds, [0, 1, 2, 3, 4]);
  assert.deepEqual(parsed.litChimeIds, [1, 2, 3, 4]);
  assert.equal(parsed.isGoldenForm, false, 'five wisps must not award the finale form');
  assert.equal(parsed.ducksFollowing, false);
  assert.deepEqual(parsed.playerPos, [4, 0.5, -2]);
  assert.equal(parsed.currentLevel, 3);
  assert.equal(parsed.currentChapter, 1);
  assert.equal(parsed.hearts, 2);
  assert.equal(parsed.beastsDefeated, 0);

  assert.equal(parseSaveData('{bad json'), null);
  assert.equal(parseSaveData('[]'), null);
  assert.equal(parseSaveData('{"hearts":3}'), null);
  assert.equal(parseSaveData('{"timestamp":1e400}'), null);

  const finale = parseSaveData(JSON.stringify({
    timestamp: 1234,
    playerPos: [0, 0.5, 8],
    behemothDefeated: true,
    collectedWispIds: []
  }));
  assert.equal(finale.isGoldenForm, true);
  assert.equal(finale.currentChapter, 4);
  assert.equal(finale.behemothHp, 0);
});

test('valid campaign saves round-trip and corrupt saves are not offered as Continue', t => {
  const values = mockStorage(t);
  const state = new GameState();
  state.collectedAcornIds = new Set([0, 2]);
  state.acornsCollected = 2;
  state.collectedWispIds = new Set([0, 1]);
  state.wispsCollectedCount = 2;
  state.litChimeIds = new Set([1, 2]);
  state.currentLevel = 3;
  state.currentChapter = 3;
  state.brambleDefeated = true;
  state.grottoEntered = true;
  state.hearts = 2;
  state.saveGame([1, 2, 3]);

  const restored = new GameState();
  assert.equal(restored.hasSaveData(), true);
  const loaded = restored.loadGame();
  assert.ok(loaded);
  assert.deepEqual(loaded.collectedAcornIds, [0, 2]);
  assert.deepEqual(loaded.litChimeIds, [1, 2]);
  assert.deepEqual(loaded.playerPos, [1, 2, 3]);
  assert.equal(restored.currentLevel, 3);
  assert.equal(restored.currentChapter, 3);
  assert.equal(restored.grottoEntered, true);
  assert.equal(restored.hearts, 2);

  const key = values.keys().next().value;
  values.set(key, '{broken');
  assert.equal(restored.hasSaveData(), false);
  assert.equal(restored.loadGame(), null);
});

test('chime notifications are idempotent and cannot skip story acts', t => {
  mockStorage(t);
  const state = new GameState();
  let chimeEvents = 0;
  let chapterEvents = 0;
  state.on('chime_lit', () => { chimeEvents++; });
  state.on('chapter_changed', () => { chapterEvents++; });

  assert.equal(state.lightChime(1), 1);
  assert.equal(state.lightChime(1), 1);
  state.lightChime(2);
  state.lightChime(3);
  assert.equal(state.lightChime(4), 4);
  assert.equal(state.lightChime(4), 4);

  assert.equal(chimeEvents, 4);
  assert.equal(chapterEvents, 0);
  assert.equal(state.currentChapter, 1, 'the Golem and realm checkpoints own act progression');
});

test('alternate-realm collision heights match rendered terrain vertices', () => {
  for (const World of [CrystalPeaksWorld, AzureGrottoWorld]) {
    const world = new World(new THREE.Scene());
    const terrain = world.group.children.find(node => node.geometry?.type === 'PlaneGeometry');
    assert.ok(terrain, `${World.name} terrain mesh exists`);
    const positions = terrain.geometry.getAttribute('position');
    let checked = 0;
    let hasNegativeHeight = false;

    for (let i = 0; i < positions.count; i++) {
      const x = positions.getX(i);
      const z = -positions.getY(i);
      if (World === AzureGrottoWorld && Math.hypot(x, z) < 16) continue; // Water surface, not terrain.
      const rendered = positions.getZ(i);
      const collision = world.getTerrainHeight(x, z);
      assert.ok(Math.abs(rendered - collision) < 1e-5, `${World.name} mismatch at ${x},${z}: ${rendered} vs ${collision}`);
      if (rendered < -0.01) hasNegativeHeight = true;
      checked++;
    }

    assert.ok(checked > 100);
    assert.equal(hasNegativeHeight, true, `${World.name} keeps its below-zero basins`);
  }
});

test('sprint uses simulation dt, sanitizes best time, and aborts on realm exit', t => {
  const values = mockStorage(t, { kairo_fox_best_sprint_time: 'not-a-number' });
  const previousLevel = GameState.instance.currentLevel;
  const previousGolden = GameState.instance.isGoldenForm;
  t.after(() => {
    GameState.instance.currentLevel = previousLevel;
    GameState.instance.isGoldenForm = previousGolden;
  });
  GameState.instance.currentLevel = 1;
  GameState.instance.isGoldenForm = false;

  const shrine = new EndgameShrineManager(new THREE.Group(), fakeParticles, fakeAudio);
  assert.equal(shrine.bestTimeSeconds, 0);
  shrine.startSprint(noop);
  shrine.update(0.5, 0, new THREE.Vector3(100, 100, 100), noop, noop);
  assert.equal(shrine.sprintElapsedSeconds, 0.5);

  GameState.instance.currentLevel = 2;
  shrine.update(5, 0, new THREE.Vector3(), noop, noop);
  assert.equal(shrine.isSprintActive, false);
  assert.equal(shrine.sprintElapsedSeconds, 0.5);
  assert.ok(shrine.sprintRings.every(ring => !ring.mesh.visible));

  GameState.instance.currentLevel = 1;
  shrine.startSprint(noop);
  let finished = null;
  for (const ring of shrine.sprintRings) {
    shrine.update(0.1, 0, ring.position, noop, (elapsed, isNewBest) => {
      finished = { elapsed, isNewBest };
    });
  }

  assert.ok(finished);
  assert.ok(Math.abs(finished.elapsed - 0.8) < 1e-9);
  assert.equal(finished.isNewBest, true);
  assert.ok(Math.abs(shrine.bestTimeSeconds - 0.8) < 1e-9);
  assert.equal(values.get('kairo_fox_best_sprint_time'), '0.80');
});

test('mobile pointer actions are not duplicated and blur resets all held input', t => {
  const dom = new JSDOM(`<!DOCTYPE html><body>
    <div id="touch-joystick"><div id="joystick-knob"></div></div>
    <div class="mobile-buttons">
      <button id="mobile-jump-btn">Jump</button>
      <button id="mobile-pounce-btn">Pounce</button>
      <button id="mobile-bark-btn">Call</button>
    </div>
  </body>`, { url: 'https://kairo.test/' });
  replaceGlobal(t, 'window', dom.window);
  replaceGlobal(t, 'document', dom.window.document);
  replaceGlobal(t, 'navigator', dom.window.navigator);
  t.after(() => dom.window.close());
  dom.window.PointerEvent = class PointerEvent {};

  const zone = document.getElementById('touch-joystick');
  zone.getBoundingClientRect = () => ({
    left: 0, top: 0, right: 130, bottom: 130, width: 130, height: 130, x: 0, y: 0,
    toJSON: () => ({})
  });

  const input = new MobileInput();
  let jumps = 0;
  let capturedPointer = null;
  input.onJump = () => { jumps++; };
  const jump = document.getElementById('mobile-jump-btn');
  jump.setPointerCapture = id => { capturedPointer = id; };

  const pointerDown = new dom.window.Event('pointerdown', { bubbles: true, cancelable: true });
  Object.defineProperty(pointerDown, 'pointerId', { value: 7 });
  jump.dispatchEvent(pointerDown);
  const touchStart = new dom.window.Event('touchstart', { bubbles: true, cancelable: true });
  Object.defineProperty(touchStart, 'changedTouches', { value: [] });
  jump.dispatchEvent(touchStart);
  assert.equal(jumps, 1);
  assert.equal(capturedPointer, 7);

  const joystickDown = new dom.window.Event('pointerdown', { bubbles: true, cancelable: true });
  Object.defineProperties(joystickDown, {
    pointerId: { value: 11 },
    clientX: { value: 100 },
    clientY: { value: 65 }
  });
  zone.dispatchEvent(joystickDown);
  window.dispatchEvent(new dom.window.KeyboardEvent('keydown', { code: 'KeyW', bubbles: true }));
  window.dispatchEvent(new dom.window.KeyboardEvent('keydown', { code: 'ShiftLeft', bubbles: true }));
  input.lookDelta.x = 5;
  input.lookDelta.y = 6;
  input.zoomDelta = 2;
  assert.notDeepEqual({ ...input.update() }, { x: 0, y: 0 });

  window.dispatchEvent(new dom.window.Event('blur'));
  assert.deepEqual({ ...input.update() }, { x: 0, y: 0 });
  assert.deepEqual(input.moveVector, { x: 0, y: 0 });
  assert.deepEqual(input.lookDelta, { x: 0, y: 0 });
  assert.equal(input.zoomDelta, 0);
  assert.equal(input.isPouncing, false);
  assert.equal(document.getElementById('joystick-knob').style.transform, 'translate(-50%, -50%)');
});
