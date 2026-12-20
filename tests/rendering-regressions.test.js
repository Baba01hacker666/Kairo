import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { ParticleSystem } from '../packages/renderer/src/Particles.ts';
import { RenderPipeline } from '../packages/renderer/src/RenderPipeline.ts';
import { ScreenRecorder } from '../packages/tools/src/ScreenRecorder.ts';

function fakeRenderer(initialRatio = 1) {
  let ratio = initialRatio;
  return {
    shadowMap: { enabled: true, type: THREE.PCFSoftShadowMap },
    toneMapping: THREE.NoToneMapping,
    toneMappingExposure: 1,
    renderCalls: 0,
    info: { render: { calls: 0, triangles: 0 }, memory: { geometries: 0, textures: 0 } },
    getPixelRatio: () => ratio,
    setPixelRatio: value => { ratio = value; },
    render() { this.renderCalls++; }
  };
}

function replaceGlobal(t, key, value) {
  const descriptor = Object.getOwnPropertyDescriptor(globalThis, key);
  Object.defineProperty(globalThis, key, { value, configurable: true, writable: true });
  t.after(() => {
    if (descriptor) Object.defineProperty(globalThis, key, descriptor);
    else delete globalThis[key];
  });
}

test('RenderPipeline preserves explicit pixel ratio and shadow caps', () => {
  const renderer = fakeRenderer(0.75);
  const pipeline = new RenderPipeline(renderer, new THREE.Scene(), new THREE.PerspectiveCamera(), false);

  assert.equal(renderer.getPixelRatio(), 0.75);
  assert.equal(renderer.shadowMap.enabled, false);
  const { sun } = pipeline.setupLighting({ shadows: false, shadowMapSize: 512 });
  assert.equal(sun.castShadow, false);
  assert.equal(sun.shadow.mapSize.width, 512);
  assert.equal(renderer.shadowMap.enabled, false);

  pipeline.postProcessing.dispose();
});

test('post-processing allocates lazily and disabling adaptation restores quality', () => {
  const renderer = fakeRenderer(1.5);
  const scene = new THREE.Scene();
  const pipeline = new RenderPipeline(renderer, scene, new THREE.PerspectiveCamera());

  assert.equal(pipeline.postProcessing.composer, null);
  pipeline.postProcessing.render(0);
  assert.equal(renderer.renderCalls, 1);
  pipeline.postProcessing.toggleBloom(false);
  assert.equal(pipeline.postProcessing.composer, null);

  const { sun } = pipeline.setupLighting({ shadowMapSize: 2048 });
  let shadowDisposed = false;
  sun.shadow.map = { dispose: () => { shadowDisposed = true; } };
  pipeline.adaptiveBaseCaptured = true;
  pipeline.basePixelRatio = 1.5;
  pipeline.baseShadowSize = 2048;
  pipeline.adaptiveLevel = 2;
  renderer.setPixelRatio(0.9);
  sun.shadow.mapSize.set(716, 716);

  pipeline.setAdaptiveQuality(false);
  assert.equal(renderer.getPixelRatio(), 1.5);
  assert.equal(sun.shadow.mapSize.width, 2048);
  assert.equal(sun.shadow.map, null);
  assert.equal(shadowDisposed, true);

  pipeline.postProcessing.dispose();
});

test('particle geometry is low-poly and clear/dispose release instance state', () => {
  const system = new ParticleSystem(8);
  const scene = new THREE.Scene();
  scene.add(system.mesh);

  assert.equal(system.mesh.geometry.getAttribute('position').count / 3, 20);
  assert.equal(system.mesh.castShadow, false);
  assert.equal(system.mesh.receiveShadow, false);
  assert.equal(system.mesh.material.depthWrite, false);

  system.emitBurst([0, 0, 0], 'sparkle', 4);
  system.update(0.01);
  assert.equal(system.mesh.count, 4);
  system.clear();
  assert.equal(system.mesh.count, 0);

  system.emitBurst([0, 0, 0], 'sparkle', 2);
  system.update(0.01);
  assert.equal(system.mesh.count, 2);
  system.dispose();
  assert.equal(system.mesh.count, 0);
  assert.equal(system.mesh.parent, null);
});

test('ScreenRecorder stops capture tracks after stop and dispose', async t => {
  replaceGlobal(t, 'window', {});
  replaceGlobal(t, 'document', undefined);

  const instances = [];
  class MockMediaRecorder {
    static isTypeSupported(type) { return type === 'video/webm'; }
    constructor(stream, options) {
      this.stream = stream;
      this.mimeType = options.mimeType;
      this.state = 'inactive';
      this.ondataavailable = null;
      this.onstop = null;
      instances.push(this);
    }
    start() { this.state = 'recording'; }
    stop() {
      this.state = 'inactive';
      this.onstop?.();
    }
  }
  replaceGlobal(t, 'MediaRecorder', MockMediaRecorder);

  let currentStream;
  const canvas = { captureStream: () => currentStream };
  const recorder = new ScreenRecorder(canvas);
  const makeStream = () => {
    const track = { stops: 0, stop() { this.stops++; } };
    return { track, stream: { getTracks: () => [track] } };
  };

  const first = makeStream();
  currentStream = first.stream;
  assert.equal(recorder.startRecording(), true);
  const blob = await recorder.stopRecording('test.webm');
  assert.ok(blob instanceof Blob);
  assert.equal(first.track.stops, 1);
  assert.equal(recorder.isRecording, false);

  const second = makeStream();
  currentStream = second.stream;
  assert.equal(recorder.startRecording(), true);
  recorder.dispose();
  assert.equal(second.track.stops, 1);
  assert.equal(recorder.isRecording, false);
  assert.equal(instances.length, 2);
});

test('camera collision ignores decorative sprites and does not duplicate descendant hits', async () => {
  const THREE = await import('three');
  const { CameraController } = await import('../packages/renderer/src/Camera.ts');
  const camera = new THREE.PerspectiveCamera();
  const controller = new CameraController(camera);
  const root = new THREE.Group();
  const blocker = new THREE.Mesh(new THREE.BoxGeometry(2, 2, 2), new THREE.MeshBasicMaterial());
  blocker.position.set(0, 0, -3);
  root.add(blocker);
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial());
  sprite.position.set(0, 0, -1);
  root.add(sprite);
  root.updateMatrixWorld(true);
  const target = new THREE.Vector3(0, 0, 0);
  const desired = new THREE.Vector3(0, 0, -6);
  assert.equal(controller.resolveCollision(target, desired, [root], 0.5), true);
  assert.ok(Math.abs(desired.z + 1.7) < 0.001, `expected front-face hit, got ${desired.z}`);
  assert.equal(controller.resolveCollision(target, new THREE.Vector3(0, 0, -6), [sprite], 0.5), false);
  blocker.geometry.dispose();
  blocker.material.dispose();
  sprite.material.dispose();
});
