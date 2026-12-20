import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { GameplaySystems } from '../packages/core/src/GameplaySystems.ts';
import { AppServices } from '../packages/core/src/AppServices.ts';
import { AppVideoSuite } from '../packages/core/src/AppVideoSuite.ts';
import { EngineDiagnostics } from '../packages/core/src/EngineDiagnostics.ts';
import { DebugRenderer } from '../packages/tools/src/DebugRenderer.ts';
import { PostProcessManager } from '../packages/renderer/src/PostProcessManager.ts';
import { CameraController } from '../packages/renderer/src/Camera.ts';
import { EventEmitter } from '../packages/events/src/EventSystem.ts';
import { Vector3 as SharedVector3 } from '../packages/math/src/Math.ts';
import { Vector3 as CoreVector3 } from '../packages/core/src/Math.ts';
import { Serializer as SharedSerializer } from '../packages/serialization/src/Serializer.ts';
import { Serializer as CoreSerializer } from '../packages/core/src/Serializer.ts';

test('gameplay services are lazy, stable, and only tick after first use', () => {
  const systems = new GameplaySystems({});
  assert.equal(systems.questSystem, undefined);
  assert.equal(systems.dialogueSystem, undefined);
  assert.equal(systems.combatSystem, undefined);
  assert.equal(systems.tweenManager, undefined);
  assert.doesNotThrow(() => systems.update(1 / 60));

  const quests = systems.quests;
  assert.strictEqual(systems.quests, quests);
  assert.equal(systems.dialogueSystem, undefined);
  assert.equal(systems.combatSystem, undefined);

  const dialogue = systems.dialogue;
  assert.strictEqual(systems.dialogue, dialogue);
  assert.strictEqual(dialogue.textManager, systems.text);
  assert.strictEqual(dialogue.voiceManager, systems.voices);
  assert.equal(systems.combatSystem, undefined);

  const camera = {
    position: new THREE.Vector3(),
    fov: 55,
    lookAt() {},
    updateProjectionMatrix() {}
  };
  systems.configureCamera(camera);
  assert.strictEqual(systems.cameraFX.camera, camera);
  assert.strictEqual(systems.cameraFX.tweens, systems.tweens);
  assert.strictEqual(systems.cameraFX, systems.cameraFX);
});

test('application services and video tracks are lazy and stable', () => {
  const services = new AppServices({}, 'architecture-test');
  assert.equal(services.saveSystem, undefined);
  assert.equal(services.assetManager, undefined);
  assert.equal(services.screenRecorderInstance, undefined);
  services.dispose();
  assert.equal(services.screenRecorderInstance, undefined, 'dispose must not construct unused services');
  assert.equal(services.debugRendererInstance, undefined);

  const save = services.save;
  assert.strictEqual(services.save, save);
  assert.strictEqual(services.scenes, services.scenes);
  assert.strictEqual(services.cutscene, services.cutscene);
  assert.equal(services.assetManager, undefined);
  services.configureCanvas({});
  assert.strictEqual(services.screenRecorder, services.screenRecorder);

  const video = new AppVideoSuite({});
  assert.equal(video.timeline, undefined);
  const timeline = video.videoTimeline;
  assert.equal(timeline.tracks.length, 6);
  assert.strictEqual(video.videoTimeline, timeline);
  const replacement = video.createVideoTimeline(3);
  assert.notStrictEqual(replacement, timeline);
  assert.equal(replacement.totalDuration, 3);
  video.addVideoText(0, 1, 'Lazy title');
  assert.equal(replacement.tracks.find(track => track.type === 'text').clips.length, 1);
});

test('diagnostics owns CPU and scene memory reporting', () => {
  const scene = new THREE.Scene();
  scene.add(new THREE.Mesh(new THREE.BoxGeometry(), new THREE.MeshBasicMaterial()));
  scene.add(new THREE.AmbientLight());
  const host = {
    scene,
    renderer: { info: { memory: { geometries: 1, textures: 2 } } },
    pipeline: { metrics: { cpuRenderMs: 2, cpuPhysicsMs: 1, cpuAiMs: 0.5, drawCalls: 3, triangles: 12 } }
  };
  const diagnostics = new EngineDiagnostics(host);
  assert.equal(diagnostics.getCpuProfileMap().webGlRenderMs, 2);
  const dump = diagnostics.getMemoryMapDump();
  assert.equal(dump.sceneGraph.meshesCount, 1);
  assert.equal(dump.sceneGraph.lightsCount, 1);
  assert.equal(dump.gpuMemory.geometries, 1);
  assert.equal(dump.gpuMemory.textures, 2);
  scene.traverse(object => {
    object.geometry?.dispose();
    object.material?.dispose();
  });
});

test('core compatibility exports preserve shared foundation identities', () => {
  assert.strictEqual(CoreVector3, SharedVector3);
  assert.strictEqual(CoreSerializer, SharedSerializer);
});

test('DebugRenderer reuses materials and releases helper listeners', () => {
  const events = new EventEmitter();
  const scene = new THREE.Scene();
  const host = { scene, engine: { events } };
  const debug = new DebugRenderer(host);
  const material = new THREE.MeshStandardMaterial({ wireframe: false });
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(), material);
  scene.add(mesh);

  debug.toggleWireframe();
  assert.strictEqual(mesh.material, material);
  assert.equal(material.wireframe, true);
  debug.toggleWireframe();
  assert.strictEqual(mesh.material, material);
  assert.equal(material.wireframe, false);

  debug.showBoundingBox(mesh);
  assert.equal(events.events.get('update').size, 1);
  const helper = debug.boundingBoxHelpers.get(mesh).helper;
  let helperDisposals = 0;
  const disposeHelper = helper.dispose.bind(helper);
  helper.dispose = () => { helperDisposals++; disposeHelper(); };
  debug.hideBoundingBox(mesh);
  assert.equal(events.events.get('update').size, 0);
  assert.equal(helperDisposals, 1);
  assert.equal(helper.parent, null);

  debug.showBoundingBox(mesh);
  debug.toggleGrid();
  debug.toggleOriginIndicator();
  debug.toggleWireframe();
  debug.dispose();
  debug.dispose();
  assert.equal(events.events.get('update').size, 0);
  assert.equal(material.wireframe, false);
  assert.equal(debug.boundingBoxHelpers.size, 0);
  assert.equal(debug.gridHelper, null);
  material.dispose();
  mesh.geometry.dispose();
});

test('camera collision shortens the boom and ignores invisible realms', () => {
  const controller = new CameraController(new THREE.PerspectiveCamera());
  const target = new THREE.Vector3(0, 0, 0);
  const desired = new THREE.Vector3(0, 0, 10);
  const realm = new THREE.Group();
  const wall = new THREE.Mesh(new THREE.BoxGeometry(4, 4, 1), new THREE.MeshBasicMaterial());
  wall.position.z = 5;
  realm.add(wall);
  realm.updateMatrixWorld(true);

  assert.equal(controller.resolveCollision(target, desired, [realm], 1), true);
  assert.ok(desired.z > 1 && desired.z < 5, `boom z=${desired.z}`);

  desired.set(0, 0, 10);
  realm.visible = false;
  assert.equal(controller.resolveCollision(target, desired, [realm], 1), false);
  assert.equal(desired.z, 10);

  realm.visible = true;
  wall.visible = false;
  assert.equal(controller.resolveCollision(target, desired, [realm], 1), false);
  assert.equal(desired.z, 10);
  wall.geometry.dispose();
  wall.material.dispose();
});

test('post-processing creates only requested passes and disposes every pass', () => {
  const renderer = {
    getPixelRatio: () => 1,
    getSize: target => target.set(1, 1),
    renderCalls: 0,
    render() { this.renderCalls++; }
  };
  const manager = new PostProcessManager(renderer, new THREE.Scene(), new THREE.PerspectiveCamera());
  assert.equal(manager.composer, null);

  manager.toggleBloom(true, 0.8);
  assert.ok(manager.composer);
  assert.ok(manager.bloomPass);
  assert.equal(manager.outlinePass, null);
  assert.equal(manager.filmPass, null);
  assert.equal(manager.pixelatedPass, null);
  assert.equal(manager.composer.passes.length, 3);
  assert.strictEqual(manager.composer.passes.at(-1), manager.outputPass);

  manager.toggleFilmGrain(true);
  assert.ok(manager.filmPass);
  assert.equal(manager.outlinePass, null);
  assert.equal(manager.pixelatedPass, null);
  assert.strictEqual(manager.composer.passes.at(-1), manager.outputPass);

  const composer = manager.composer;
  const passes = [...composer.passes];
  let passDisposals = 0;
  for (const pass of passes) {
    const dispose = pass.dispose.bind(pass);
    pass.dispose = () => { passDisposals++; dispose(); };
  }
  let targetDisposals = 0;
  for (const target of [composer.renderTarget1, composer.renderTarget2]) {
    const dispose = target.dispose.bind(target);
    target.dispose = () => { targetDisposals++; dispose(); };
  }
  manager.dispose();
  assert.equal(passDisposals, passes.length);
  assert.equal(targetDisposals, 2);
  assert.equal(manager.composer, null);
  assert.equal(manager.enabled, false);

  manager.render(0);
  assert.equal(renderer.renderCalls, 1);
});
