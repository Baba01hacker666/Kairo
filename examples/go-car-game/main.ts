import * as THREE from 'three';
import { KairoApp } from '@kairo/core';

const CAR_MASS = 1500;
const CAR_COLLIDER_RADIUS = 2.5;
const CAR_VISUAL_Y_OFFSET = 1.75;

async function initGame() {
  const baseUrl = (import.meta as any).env?.BASE_URL || '/';
  const cleanBase = baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`;

  if (!(window as any).Go) {
    const scriptUrls = [`${cleanBase}wasm_exec.js`, `../../wasm_exec.js`, `./wasm_exec.js`, `/wasm_exec.js`];
    for (const url of scriptUrls) {
      try {
        await new Promise<void>((resolve, reject) => {
          const script = document.createElement('script');
          script.src = url;
          script.onload = () => resolve();
          script.onerror = () => reject(new Error(`Unable to load ${url}`));
          document.head.appendChild(script);
        });
        if ((window as any).Go) break;
      } catch (_) {}
    }
  }
  if (!(window as any).Go) throw new Error('Go WASM runtime is unavailable.');

  const go = new (window as any).Go();
  const wasmUrls = [`${cleanBase}kairo-physics.wasm`, `../../kairo-physics.wasm`, `../kairo-physics.wasm`, `./kairo-physics.wasm`];
  let wasmBytes: ArrayBuffer | null = null;
  for (const url of wasmUrls) {
    try {
      const response = await fetch(url);
      if (!response.ok) continue;
      const buffer = await response.arrayBuffer();
      const bytes = new Uint8Array(buffer);
      if (bytes.length >= 4 && bytes[0] === 0 && bytes[1] === 0x61 && bytes[2] === 0x73 && bytes[3] === 0x6d) {
        wasmBytes = buffer;
        break;
      }
    } catch (_) {}
  }
  if (!wasmBytes) throw new Error('Failed to load a valid kairo-physics.wasm binary.');

  const result = await WebAssembly.instantiate(wasmBytes, go.importObject);
  go.run(result.instance);

  const app = new KairoApp({
    canvas: 'game-canvas',
    background: 0x8faec2,
    fogColor: 0x91a8b5,
    fogNear: 55,
    fogFar: 170,
    antialias: true,
    maxPixelRatio: 2,
    adaptiveQuality: true
  });
  // This demo owns its chase camera; the generic orbit controller must not
  // overwrite it earlier in the same engine update.
  app.cameraController.enabled = false;
  app.setLighting({
    ambientIntensity: 0.75,
    sunPosition: [30, 45, 20],
    sunIntensity: 2.2,
    shadowMapSize: 1024,
    shadowNormalBias: 0.03
  });

  const physics = window as any;
  const hasBoxPhysics = typeof physics.KairoPhysicsAddBox === 'function';
  const addBox = (id: string, mass: number, half: [number, number, number], position: [number, number, number]) => {
    if (hasBoxPhysics) {
      physics.KairoPhysicsAddBox(id, mass, ...half, ...position);
      return true;
    }
    if (id !== 'ground') physics.KairoPhysicsAddBody(id, mass, Math.max(...half), ...position);
    // Legacy WASM only supports spheres. A 500 m ground sphere ejects the car
    // to y=502, so the update loop supplies a flat-plane constraint instead.
    return false;
  };

  app.createBox({ size: [400, 10, 400], position: [0, -5, 0], color: 0x3f6b4f, roughness: 1, metalness: 0 });
  addBox('ground', 0, [200, 5, 200], [0, -5, 0]);

  // Deterministic scatter keeps the opening composition stable across reloads.
  let seed = 0x2f6e2b1;
  const random = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 0x100000000;
  };
  for (let i = 0; i < 34; i++) {
    const angle = random() * Math.PI * 2;
    const radius = 20 + random() * 125;
    const x = Math.cos(angle) * radius;
    const z = Math.sin(angle) * radius;
    const size = 2.5 + random() * 5.5;
    app.createBox({ size: [size, size, size], position: [x, size / 2, z], color: 0x64748b, roughness: 0.92 });
    addBox(`rock_${i}`, 0, [size / 2, size / 2, size / 2], [x, size / 2, z]);
  }

  const carEntity = app.createBox({ size: [2, 0.65, 4], position: [0, 0.75, 0], color: 0xe94b4b, roughness: 0.3, metalness: 0.25 });
  const car = carEntity.mesh;
  const cabin = new THREE.Mesh(
    new THREE.BoxGeometry(1.55, 0.65, 1.8),
    new THREE.MeshStandardMaterial({ color: 0x243b53, roughness: 0.18, metalness: 0.35 })
  );
  cabin.position.set(0, 0.58, -0.25);
  cabin.castShadow = true;
  car.add(cabin);
  const wheelGeometry = new THREE.CylinderGeometry(0.42, 0.42, 0.28, 16);
  wheelGeometry.rotateZ(Math.PI / 2);
  const wheelMaterial = new THREE.MeshStandardMaterial({ color: 0x11151c, roughness: 0.9 });
  for (const x of [-1.02, 1.02]) {
    for (const z of [-1.25, 1.25]) {
      const wheel = new THREE.Mesh(wheelGeometry, wheelMaterial);
      wheel.position.set(x, -0.36, z);
      wheel.castShadow = true;
      car.add(wheel);
    }
  }
  const headlightMaterial = new THREE.MeshStandardMaterial({ color: 0xfff2b0, emissive: 0xffd166, emissiveIntensity: 1.4 });
  for (const x of [-0.62, 0.62]) {
    const light = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.18, 0.08), headlightMaterial);
    light.position.set(x, 0.08, 2.03);
    car.add(light);
  }
  physics.KairoPhysicsAddBody('player_car', CAR_MASS, CAR_COLLIDER_RADIUS, 0, CAR_COLLIDER_RADIUS, 0);

  app.camera.position.set(8, 6.8, -12);
  const cameraTarget = new THREE.Vector3(0, 1, 0);
  const desiredCamera = new THREE.Vector3();
  app.camera.lookAt(cameraTarget);

  const mobileInput = { up: false, down: false, left: false, right: false, jump: false };
  const bindBtn = (id: string, key: keyof typeof mobileInput) => {
    const element = document.getElementById(id);
    if (!element) return;
    const start = (event: PointerEvent) => {
      event.preventDefault();
      mobileInput[key] = true;
      element.setPointerCapture?.(event.pointerId);
    };
    const end = (event: PointerEvent) => {
      event.preventDefault();
      mobileInput[key] = false;
      if (element.hasPointerCapture?.(event.pointerId)) element.releasePointerCapture(event.pointerId);
    };
    element.addEventListener('pointerdown', start);
    element.addEventListener('pointerup', end);
    element.addEventListener('pointercancel', end);
    element.addEventListener('lostpointercapture', () => { mobileInput[key] = false; });
  };
  bindBtn('btn-up', 'up');
  bindBtn('btn-down', 'down');
  bindBtn('btn-left', 'left');
  bindBtn('btn-right', 'right');
  bindBtn('btn-jump', 'jump');

  const speedEl = document.getElementById('speed');
  app.onUpdate(dt => {
    const step = Math.min(0.05, Math.max(1 / 240, dt));
    physics.KairoPhysicsStep(step);
    const state = physics.KairoPhysicsGetState('player_car');
    if (!state) return;

    if (!hasBoxPhysics && Math.abs(state.px) < 200 && Math.abs(state.pz) < 200 && state.py <= CAR_COLLIDER_RADIUS + 0.001 && state.vy <= 0.25) {
      // Compute the force that cancels downward velocity and restores the
      // contact position on the next Go integration step.
      const positionError = CAR_COLLIDER_RADIUS - state.py;
      const supportForce = CAR_MASS * (9.81 - state.vy / step + positionError / (step * step));
      physics.KairoPhysicsApplyForce('player_car', 0, Math.max(0, Math.min(2000000, supportForce)), 0);
    }

    // ApplyForce is integrated by Go using dt; multiplying here as well made
    // acceleration frame-rate dependent and needlessly weak.
    if (app.isKeyDown('KeyW') || app.isKeyDown('ArrowUp') || mobileInput.up) physics.KairoPhysicsApplyForce('player_car', 0, 0, 24000);
    if (app.isKeyDown('KeyS') || app.isKeyDown('ArrowDown') || mobileInput.down) physics.KairoPhysicsApplyForce('player_car', 0, 0, -24000);
    if (app.isKeyDown('KeyA') || app.isKeyDown('ArrowLeft') || mobileInput.left) physics.KairoPhysicsApplyForce('player_car', 18000, 0, 0);
    if (app.isKeyDown('KeyD') || app.isKeyDown('ArrowRight') || mobileInput.right) physics.KairoPhysicsApplyForce('player_car', -18000, 0, 0);
    if (app.isKeyDown('Space') || mobileInput.jump) physics.KairoPhysicsApplyForce('player_car', 0, 45000, 0);

    const visualY = Math.max(0.75, state.py - CAR_VISUAL_Y_OFFSET);
    car.position.set(state.px, visualY, state.pz);
    const velocityMag = Math.hypot(state.vx, state.vz);
    if (velocityMag > 0.2) {
      const targetRotation = Math.atan2(state.vx, state.vz);
      const difference = Math.atan2(Math.sin(targetRotation - car.rotation.y), Math.cos(targetRotation - car.rotation.y));
      car.rotation.y += difference * (1 - Math.exp(-dt * 8));
    }

    const follow = 1 - Math.exp(-dt * 5);
    desiredCamera.set(state.px + 8, visualY + 6, state.pz - 12);
    app.camera.position.lerp(desiredCamera, follow);
    cameraTarget.set(state.px, visualY + 0.35, state.pz);
    app.camera.lookAt(cameraTarget);
    if (speedEl) speedEl.innerText = `${Math.floor(velocityMag * 3.6)} KM/H`;

    if (state.py < -20 && !(window as any).isGameOver) {
      (window as any).isGameOver = true;
      app.ui.showEndScreen({
        title: 'WASTED',
        subtitle: 'You fell off the edge of the world.',
        score: `${Math.floor(velocityMag * 3.6)} KM/H Max Speed`,
        btnText: 'RESPAWN',
        onRestart: () => location.reload()
      });
    }
  });

  app.ui.showStartScreen({
    title: 'GO WASM RACING',
    subtitle: 'Drift around the boulders. Don’t fall off.',
    btnText: 'START ENGINE',
    onStart: () => { void app.start(); }
  });
}

initGame().catch(error => {
  console.error('Go Car initialization failed:', error);
  const message = document.createElement('div');
  message.role = 'alert';
  message.style.cssText = 'position:fixed;inset:20px auto auto 20px;z-index:9999;padding:16px;background:#7f1d1d;color:white;border-radius:8px;';
  message.textContent = `Go Car could not start: ${error.message}`;
  document.body.appendChild(message);
});
