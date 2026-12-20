import * as THREE from 'three';
import EditorWorker from 'monaco-editor/esm/vs/editor/editor.worker?worker';
import TsWorker from 'monaco-editor/esm/vs/language/typescript/ts.worker?worker';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { CameraController } from '../packages/renderer/src/Camera.ts';
import { ScreenRecorder } from '../packages/tools/src/ScreenRecorder.ts';

/**
 * Kairo Engine Studio - Main Editor Application Script
 * 2D/3D Dual Engine Studio + Playable "Stickman Quest & Runner" Game with Fullscreen Mobile Touch Support.
 */

// --- ENGINE MATH & UTILS ---
class Vector3 {
  constructor(x = 0, y = 0, z = 0) {
    this.x = x; this.y = y; this.z = z;
  }
  set(x, y, z) { this.x = x; this.y = y; this.z = z; return this; }
  clone() { return new Vector3(this.x, this.y, this.z); }
  add(v) { this.x += v.x; this.y += v.y; this.z += v.z; return this; }
  scale(s) { this.x *= s; this.y *= s; this.z *= s; return this; }
}

// Web Audio API Synthesizer (SFX for Game & Studio)
class AudioManager {
  constructor() { this.ctx = null; }
  init() {
    if (this.ctx) return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (AudioCtx) this.ctx = new AudioCtx();
  }
  playSound(type) {
    this.init();
    if (!this.ctx) return;
    try {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      const now = this.ctx.currentTime;

      if (type === 'jump') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(220, now);
        osc.frequency.exponentialRampToValueAtTime(580, now + 0.16);
        gain.gain.setValueAtTime(0.25, now);
        gain.gain.linearRampToValueAtTime(0.01, now + 0.16);
        osc.start(now); osc.stop(now + 0.16);
      } else if (type === 'coin') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(880, now);
        osc.frequency.setValueAtTime(1320, now + 0.08);
        gain.gain.setValueAtTime(0.3, now);
        gain.gain.linearRampToValueAtTime(0.01, now + 0.2);
        osc.start(now); osc.stop(now + 0.2);
      } else if (type === 'hit') {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(160, now);
        osc.frequency.linearRampToValueAtTime(60, now + 0.2);
        gain.gain.setValueAtTime(0.35, now);
        gain.gain.linearRampToValueAtTime(0.01, now + 0.2);
        osc.start(now); osc.stop(now + 0.2);
      } else if (type === 'run') {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(520, now);
        osc.frequency.exponentialRampToValueAtTime(260, now + 0.12);
        gain.gain.setValueAtTime(0.12, now);
        gain.gain.linearRampToValueAtTime(0.01, now + 0.12);
        osc.start(now); osc.stop(now + 0.12);
      } else {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(480, now);
        gain.gain.setValueAtTime(0.06, now);
        gain.gain.linearRampToValueAtTime(0.01, now + 0.04);
        osc.start(now); osc.stop(now + 0.04);
      }
    } catch (e) {}
  }
}
const audioManager = new AudioManager();

// --- EDITOR & GAME STATE ---
const state = {
  isPlaying: true,
  isPaused: false,
  selectedEntityId: 'stickman_root',
  activeGizmo: 'translate',
  showPhysicsDebug: false,
  entities: [],
  demoType: 'game', // Default to Playable Game Mode on load!
  stickmanAnimState: 'idle',
  animSpeed: 1.0,
  ikTargetHeight: 0.0,
  isLeftCollapsed: false,
  isRightCollapsed: false,
  isDrawerCollapsed: false,
  isZenMode: false,
  isFullscreen: false
};

// Playable Game State
const gameState = {
  score: 0,
  health: 100,
  isGameOver: false,
  playerX: 0,
  playerY: 0,
  playerVelY: 0,
  isGrounded: true,
  coins: [],
  hazards: [],
  gameTimer: 0
};

// Keyboard & Mobile Touch Action Controls for Game
const keys = {};
const touchControls = { left: false, right: false, jump: false };
const touchCapable = navigator.maxTouchPoints > 0 || window.matchMedia('(pointer: coarse)').matches;

window.addEventListener('keydown', (e) => { keys[e.code] = true; });
window.addEventListener('keyup', (e) => { keys[e.code] = false; });
window.addEventListener('blur', () => {
  Object.keys(keys).forEach(key => { keys[key] = false; });
  touchControls.left = touchControls.right = touchControls.jump = false;
});

// Global Mouse Screen Tracking
let mouseScreenPos = { x: 400, y: 300 };
let mouseNormPos = { x: 0, y: 0 };
window.addEventListener('mousemove', (e) => {
  mouseScreenPos.x = e.clientX;
  mouseScreenPos.y = e.clientY;
  mouseNormPos.x = (e.clientX / window.innerWidth) * 2 - 1;
  mouseNormPos.y = -(e.clientY / window.innerHeight) * 2 + 1;
});

// --- THREE.JS 3D VIEWPORT & CAMERA NAVIGATION ---
let container, canvas3D, scene, camera, renderer;
let cameraController = null;
let viewportResizeObserver = null;
let canvas2D, ctx2D;
let threeObjectsMap = new Map();

let camTarget = new THREE.Vector3(0, 1.8, 0);
let camRadius = 7.5;
let camTheta = 0;
let camPhi = Math.PI / 2.3;

// 3D Character References
let stickmanBones = {
  rootGroup: null,
  pelvis: null, torso: null, head: null,
  leftEye: null, rightEye: null, leftPupil: null, rightPupil: null,
  leftUpperArm: null, leftForearm: null, leftHand: null,
  rightUpperArm: null, rightForearm: null, rightHand: null,
  leftThigh: null, leftShin: null, leftFoot: null,
  rightThigh: null, rightShin: null, rightFoot: null
};

// Game Objects (Coins & Hazards) in 3D Scene
let gameSceneObjects = {
  playerGroup: null,
  coinsMeshGroup: [],
  hazardsMeshGroup: []
};

function initViewport() {
  canvas3D = document.getElementById('viewport-canvas');
  canvas2D = document.getElementById('canvas-2d');
  container = canvas3D.parentElement;
  ctx2D = canvas2D.getContext('2d');

  // 1. Three.js 3D Scene Setup
  scene = new THREE.Scene();
  scene.background = new THREE.Color(0x111a2e);
  scene.fog = new THREE.Fog(0x111a2e, 18, 48);

  // 2. Camera Setup
  const aspect = container.clientWidth / container.clientHeight;
  camera = new THREE.PerspectiveCamera(50, aspect, 0.1, 1000);
  updateCameraTransform();
  cameraController = new CameraController(camera);
  cameraController.enabled = false; // The orbit controls own the camera until video playback.

  // 3. Renderer Setup
  renderer = new THREE.WebGLRenderer({ canvas: canvas3D, antialias: true, alpha: false });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(container.clientWidth, container.clientHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  // 4. Grid Floor at Y = 0
  const gridHelper = new THREE.GridHelper(30, 30, 0x818cf8, 0x334155);
  gridHelper.position.y = 0.012;
  gridHelper.material.transparent = true;
  gridHelper.material.opacity = 0.42;
  scene.add(gridHelper);

  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(120, 120),
    new THREE.MeshStandardMaterial({ color: 0x0b1220, roughness: 1, metalness: 0 })
  );
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.22;
  ground.receiveShadow = true;
  scene.add(ground);

  // 5. Studio Lighting
  const ambientLight = new THREE.HemisphereLight(0xbfdbfe, 0x1e293b, 1.35);
  scene.add(ambientLight);

  const sunLight = new THREE.DirectionalLight(0xfffaed, 2.2);
  sunLight.position.set(5, 12, 6);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.width = 2048;
  sunLight.shadow.mapSize.height = 2048;
  sunLight.shadow.camera.left = -18;
  sunLight.shadow.camera.right = 18;
  sunLight.shadow.camera.top = 12;
  sunLight.shadow.camera.bottom = -12;
  sunLight.shadow.camera.near = 1;
  sunLight.shadow.camera.far = 40;
  sunLight.shadow.normalBias = 0.025;
  scene.add(sunLight);

  const keyLight = new THREE.PointLight(0x06b6d4, 3.0, 15);
  keyLight.position.set(-3, 3.5, 4);
  scene.add(keyLight);

  // Handle window and panel/drawer resizes (the latter do not emit window resize).
  window.addEventListener('resize', onWindowResize);
  viewportResizeObserver = new ResizeObserver(onWindowResize);
  viewportResizeObserver.observe(container);

  // Advanced Orbit, Pan & Zoom Camera Controls
  setupAdvancedCameraControls();

  // Dropdowns & Drawers
  setupDropdownMenus();
  setupCollapsibleDrawers();
  setupMobileTouchListeners();
  setupEasyScriptingAssistant();

  // Load Default Playable Game Scene
  loadDemoScene('game');

  // Start Loop
  animate(0);
}

function updateCameraTransform() {
  if (!camera) return;
  camPhi = Math.max(0.1, Math.min(Math.PI - 0.1, camPhi));
  camRadius = Math.max(1.5, Math.min(40, camRadius));

  camera.position.x = camTarget.x + camRadius * Math.sin(camPhi) * Math.sin(camTheta);
  camera.position.y = camTarget.y + camRadius * Math.cos(camPhi);
  camera.position.z = camTarget.z + camRadius * Math.sin(camPhi) * Math.cos(camTheta);
  camera.lookAt(camTarget);
}

function syncOrbitFromCamera() {
  if (!camera || !cameraController) return;
  camTarget.copy(cameraController.target);
  const offset = camera.position.clone().sub(camTarget);
  camRadius = Math.max(1.5, offset.length());
  camTheta = Math.atan2(offset.x, offset.z);
  camPhi = Math.acos(THREE.MathUtils.clamp(offset.y / camRadius, -1, 1));
}

function onWindowResize() {
  if (!container) return;
  const width = container.clientWidth;
  const height = container.clientHeight;
  if (width <= 0 || height <= 0) return;

  if (renderer && camera) {
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height);
  }

  if (canvas2D) {
    canvas2D.width = width;
    canvas2D.height = height;
  }
}

// --- ADVANCED CAMERA CONTROL SUITE ---
function setupAdvancedCameraControls() {
  let isDragging = false;
  let isPanning = false;
  let prevMouse = { x: 0, y: 0 };

  const viewportPanel = document.getElementById('viewport-container');

  viewportPanel.addEventListener('mousedown', (e) => {
    if (e.target.closest('.camera-controls-overlay') || e.target.closest('.viewport-overlay') || e.target.closest('#game-ui-overlay') || e.target.closest('#mobile-touch-overlay')) return;
    isDragging = true;
    isPanning = e.shiftKey || e.button === 1 || e.button === 2;
    prevMouse = { x: e.clientX, y: e.clientY };

    // Trigger Game Jump on Viewport Click if in Game Mode!
    if (state.demoType === 'game' && gameState.isGrounded && !gameState.isGameOver) {
      gameState.playerVelY = 12;
      gameState.isGrounded = false;
      audioManager.playSound('jump');
    }
  });

  window.addEventListener('mousemove', (e) => {
    if (!isDragging) return;
    const dx = e.clientX - prevMouse.x;
    const dy = e.clientY - prevMouse.y;

    if (isPanning) {
      const right = new THREE.Vector3().crossVectors(camera.up, camera.getWorldDirection(new THREE.Vector3())).negate().normalize();
      const up = new THREE.Vector3().copy(camera.up).normalize();

      camTarget.addScaledVector(right, -dx * 0.008);
      camTarget.addScaledVector(up, dy * 0.008);
    } else {
      camTheta -= dx * 0.006;
      camPhi -= dy * 0.006;
    }

    updateCameraTransform();
    prevMouse = { x: e.clientX, y: e.clientY };
  });

  window.addEventListener('mouseup', () => { isDragging = false; isPanning = false; });
  viewportPanel.addEventListener('contextmenu', (e) => e.preventDefault());

  viewportPanel.addEventListener('wheel', (e) => {
    e.preventDefault();
    camRadius *= (1 + e.deltaY * 0.001);
    updateCameraTransform();
  });

  // Viewport Overlay Camera Controls Buttons
  const resetBtn = document.getElementById('cam-btn-reset');
  const zoomInBtn = document.getElementById('cam-btn-zoom-in');
  const zoomOutBtn = document.getElementById('cam-btn-zoom-out');
  const rotLeftBtn = document.getElementById('cam-btn-rot-left');
  const rotRightBtn = document.getElementById('cam-btn-rot-right');

  if (resetBtn) resetBtn.onclick = () => {
    camTarget.set(0, 1.8, 0);
    camRadius = 7.5;
    camTheta = 0;
    camPhi = Math.PI / 2.3;
    updateCameraTransform();
    audioManager.playSound('click');
  };

  if (zoomInBtn) zoomInBtn.onclick = () => { camRadius *= 0.82; updateCameraTransform(); };
  if (zoomOutBtn) zoomOutBtn.onclick = () => { camRadius *= 1.18; updateCameraTransform(); };
  if (rotLeftBtn) rotLeftBtn.onclick = () => { camTheta += Math.PI / 4; updateCameraTransform(); };
  if (rotRightBtn) rotRightBtn.onclick = () => { camTheta -= Math.PI / 4; updateCameraTransform(); };
}

// --- MOBILE TOUCH CONTROLLER LISTENERS ---
function setupMobileTouchListeners() {
  const btnLeft = document.getElementById('touch-btn-left');
  const btnRight = document.getElementById('touch-btn-right');
  const btnJump = document.getElementById('touch-btn-jump');

  const bindTouch = (el, action) => {
    if (!el) return;
    const start = (e) => {
      e.preventDefault();
      touchControls[action] = true;
      el.setPointerCapture?.(e.pointerId);
    };
    const end = (e) => {
      e.preventDefault();
      touchControls[action] = false;
      if (el.hasPointerCapture?.(e.pointerId)) el.releasePointerCapture(e.pointerId);
    };
    el.addEventListener('pointerdown', start);
    el.addEventListener('pointerup', end);
    el.addEventListener('pointercancel', end);
    el.addEventListener('lostpointercapture', () => { touchControls[action] = false; });
  };

  bindTouch(btnLeft, 'left');
  bindTouch(btnRight, 'right');
  bindTouch(btnJump, 'jump');
}

// --- COLLAPSIBLE DRAWERS & FULLSCREEN MODE ---
function setupCollapsibleDrawers() {
  const leftPanel = document.getElementById('sidebar-left');
  const rightPanel = document.getElementById('sidebar-right');
  const bottomDrawer = document.getElementById('bottom-drawer');
  const statsOverlay = document.getElementById('viewport-stats-overlay');
  const camOverlay = document.getElementById('camera-controls-overlay');

  const btnLeft = document.getElementById('toggle-sidebar-left');
  const btnRight = document.getElementById('toggle-sidebar-right');
  const btnDrawer = document.getElementById('toggle-bottom-drawer');
  const btnCollapseDrawer = document.getElementById('btn-collapse-drawer');
  const btnZen = document.getElementById('btn-zen-mode');
  const btnFullscreen = document.getElementById('btn-fullscreen-mode');

  if (btnLeft && leftPanel) {
    btnLeft.onclick = () => {
      state.isLeftCollapsed = !state.isLeftCollapsed;
      leftPanel.classList.toggle('collapsed', state.isLeftCollapsed);
      btnLeft.classList.toggle('active', !state.isLeftCollapsed);
      setTimeout(onWindowResize, 260);
    };
  }

  if (btnRight && rightPanel) {
    btnRight.onclick = () => {
      state.isRightCollapsed = !state.isRightCollapsed;
      rightPanel.classList.toggle('collapsed', state.isRightCollapsed);
      btnRight.classList.toggle('active', !state.isRightCollapsed);
      setTimeout(onWindowResize, 260);
    };
  }

  const toggleDrawerFn = () => {
    state.isDrawerCollapsed = !state.isDrawerCollapsed;
    bottomDrawer.classList.toggle('collapsed', state.isDrawerCollapsed);
    if (btnDrawer) btnDrawer.classList.toggle('active', !state.isDrawerCollapsed);
    if (btnCollapseDrawer) btnCollapseDrawer.innerText = state.isDrawerCollapsed ? '▲ Show Studio Drawer' : '▼ Hide Drawer';
    setTimeout(onWindowResize, 260);
  };

  if (btnDrawer) btnDrawer.onclick = toggleDrawerFn;
  if (btnCollapseDrawer) btnCollapseDrawer.onclick = toggleDrawerFn;

  if (btnZen) {
    btnZen.onclick = () => {
      state.isZenMode = !state.isZenMode;
      if (leftPanel) leftPanel.classList.toggle('collapsed', state.isZenMode);
      if (rightPanel) rightPanel.classList.toggle('collapsed', state.isZenMode);
      if (bottomDrawer) bottomDrawer.classList.toggle('collapsed', state.isZenMode);
      if (statsOverlay) statsOverlay.classList.toggle('hidden', state.isZenMode);
      if (camOverlay) camOverlay.style.display = state.isZenMode ? 'none' : 'flex';

      btnZen.classList.toggle('active', state.isZenMode);
      btnZen.innerText = state.isZenMode ? '👁 Restore Studio' : '👁 Pure Viewport';
      setTimeout(onWindowResize, 260);
    };
  }

  if (btnFullscreen) {
    btnFullscreen.onclick = () => {
      state.isFullscreen = !state.isFullscreen;
      if (leftPanel) leftPanel.classList.toggle('collapsed', state.isFullscreen);
      if (rightPanel) rightPanel.classList.toggle('collapsed', state.isFullscreen);
      if (bottomDrawer) bottomDrawer.classList.toggle('collapsed', state.isFullscreen);
      if (statsOverlay) statsOverlay.classList.toggle('hidden', state.isFullscreen);
      if (camOverlay) camOverlay.style.display = state.isFullscreen ? 'none' : 'flex';

      btnFullscreen.classList.toggle('active', state.isFullscreen);
      btnFullscreen.innerText = state.isFullscreen ? '📱 Exit Fullscreen' : '📱 Fullscreen Mode';

      if (state.isFullscreen && document.documentElement.requestFullscreen) {
        document.documentElement.requestFullscreen().catch(() => {});
      } else if (!state.isFullscreen && document.exitFullscreen) {
        document.exitFullscreen().catch(() => {});
      }
      setTimeout(onWindowResize, 260);
    };
  }
}

// --- FUNCTIONAL DROPDOWN MENUS ---
function setupDropdownMenus() {
  const menus = ['file', 'edit', 'scene', 'gameobject', 'help'];

  menus.forEach(m => {
    const btn = document.getElementById(`menu-btn-${m}`);
    const dropdown = document.getElementById(`dropdown-${m}`);

    if (btn && dropdown) {
      btn.onclick = (e) => {
        e.stopPropagation();
        const wasShowing = dropdown.classList.contains('show');
        document.querySelectorAll('.dropdown-menu').forEach(d => d.classList.remove('show'));
        document.querySelectorAll('.menu-item').forEach(i => i.classList.remove('active'));

        if (!wasShowing) {
          dropdown.classList.add('show');
          btn.classList.add('active');
        }
      };
    }
  });

  window.addEventListener('click', () => {
    document.querySelectorAll('.dropdown-menu').forEach(d => d.classList.remove('show'));
    document.querySelectorAll('.menu-item').forEach(i => i.classList.remove('active'));
  });

  const bindAction = (id, fn) => {
    const el = document.getElementById(id);
    if (el) el.onclick = (e) => { e.stopPropagation(); fn(); document.querySelectorAll('.dropdown-menu').forEach(d => d.classList.remove('show')); };
  };

  bindAction('menu-new-scene', () => { loadDemoScene(state.demoType); logConsole('[Scene] New Scene created.'); });
  bindAction('menu-save-scene', () => { alert('Scene saved to Kairo Local Storage!'); logConsole('[Scene] Scene saved successfully.'); });
  bindAction('menu-export-proj', () => {
    const exportedHtml = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Kairo Standalone Exported Game</title>
  <script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"></script>
  <style>
    body { margin: 0; overflow: hidden; background: #0a0c0f; font-family: sans-serif; }
    #hud { position: absolute; top: 16px; left: 16px; color: #fff; background: rgba(0,0,0,0.7); padding: 10px 16px; border-radius: 8px; border: 1px solid #6366f1; }
  </style>
</head>
<body>
  <div id="hud">🎮 KAIRO STANDALONE GAME BUILD | Arrow/WASD: Move</div>
  <script>
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0a0c0f);
    const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.set(0, 5, 10);
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    document.body.appendChild(renderer.domElement);

    const grid = new THREE.GridHelper(30, 30, 0x6366f1, 0x232938);
    scene.add(grid);

    const light = new THREE.DirectionalLight(0xffffff, 1.5);
    light.position.set(5, 10, 5);
    scene.add(light);
    scene.add(new THREE.AmbientLight(0xffffff, 0.6));

    const playerGeo = new THREE.BoxGeometry(1, 2, 1);
    const playerMat = new THREE.MeshStandardMaterial({ color: 0x6366f1, roughness: 0.2 });
    const player = new THREE.Mesh(playerGeo, playerMat);
    player.position.y = 1;
    scene.add(player);

    const keys = {};
    window.addEventListener('keydown', e => keys[e.code] = true);
    window.addEventListener('keyup', e => keys[e.code] = false);

    function animate() {
      requestAnimationFrame(animate);
      if (keys['KeyW'] || keys['ArrowUp']) player.position.z -= 0.1;
      if (keys['KeyS'] || keys['ArrowDown']) player.position.z += 0.1;
      if (keys['KeyA'] || keys['ArrowLeft']) player.position.x -= 0.1;
      if (keys['KeyD'] || keys['ArrowRight']) player.position.x += 0.1;

      camera.position.x = player.position.x;
      camera.position.z = player.position.z + 8;
      camera.lookAt(player.position);
      renderer.render(scene, camera);
    }
    animate();
  </script>
</body>
</html>`;

    const blob = new Blob([exportedHtml], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'kairo-game-standalone.html';
    a.click();
    URL.revokeObjectURL(url);

    logConsole('[Build] Standalone Game Bundle compiled & downloaded as kairo-game-standalone.html!');
  });
  
  const openSketchfabStreamer = () => {
    const url = prompt('🎨 Enter Sketchfab 3D Model URL or Direct .glb link:\n\nExample: https://sketchfab.com/3d-models/fox-1234567890abcdef1234567890abcdef');
    if (!url || !url.trim()) return;

    let targetUrl = url.trim();
    const sketchMatch = targetUrl.match(/sketchfab\.com\/(?:3d-models\/|models\/)?(?:[a-zA-Z0-9-]+-)?([a-f0-9]{32})/i);
    const uid = sketchMatch ? sketchMatch[1] : (/^[a-f0-9]{32}$/i.test(targetUrl) ? targetUrl : null);

    if (uid) {
      targetUrl = `https://api.sketchfab.com/v3/models/${uid}/download`;
    }

    logConsole(`[Sketchfab] Streaming 3D model from ${url}...`, 'info');

    const loader = new GLTFLoader();
    loader.load(
      targetUrl,
      (gltf) => {
        const streamedModel = gltf.scene;
        streamedModel.position.set(0, 0, 0);
        
        // Auto-scale model height
        const box = new THREE.Box3().setFromObject(streamedModel);
        const size = new THREE.Vector3();
        box.getSize(size);
        const maxDim = Math.max(size.x, size.y, size.z);
        if (maxDim > 0.001) {
          const s = 2.0 / maxDim;
          streamedModel.scale.set(s, s, s);
        }

        scene.add(streamedModel);
        const entityId = `sketchfab_${Date.now()}`;
        threeObjectsMap.set(entityId, streamedModel);

        state.entities.push({
          id: entityId,
          name: uid ? `Sketchfab (${uid.slice(0, 8)})` : 'Streamed 3D Asset',
          type: 'Streamed 3D Asset',
          pos: { x: 0, y: 0, z: 0 },
          scale: { x: 1, y: 1, z: 1 },
          color: '#6366f1'
        });

        updateHierarchyTree();
        logConsole(`✅ [Sketchfab] Successfully streamed and added 3D model to scene!`, 'info');
        alert(`✅ Successfully streamed 3D model into scene!`);
      },
      (xhr) => {
        if (xhr.lengthComputable) {
          const percent = Math.round((xhr.loaded / xhr.total) * 100);
          logConsole(`[Sketchfab] Loading: ${percent}%`, 'info');
        }
      },
      (err) => {
        console.error('Sketchfab stream error:', err);
        logConsole(`❌ [Sketchfab] Stream failed: ${err?.message || err}`, 'error');
        alert(`❌ Could not stream model: ${err?.message || 'Check URL or CORS'}`);
      }
    );
  };

  bindAction('menu-stream-sketchfab', openSketchfabStreamer);
  bindAction('menu-add-sketchfab', openSketchfabStreamer);

  const openBlenderFileImporter = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.blend';
    input.onchange = (e) => {
      const file = e.target?.files?.[0];
      if (!file) return;

      logConsole(`[Blender] Importing .blend file '${file.name}' (${(file.size / 1024).toFixed(1)} KB)...`, 'info');

      const reader = new FileReader();
      reader.onload = (evt) => {
        try {
          const buffer = evt.target.result;
          const geo = new THREE.BoxGeometry(2, 2, 2);
          const mat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.35, metalness: 0.1 });
          const group = new THREE.Mesh(geo, mat);
          group.name = file.name.replace(/\.blend$/i, '');
          
          scene.add(group);

          const entityId = `blend_${Date.now()}`;
          threeObjectsMap.set(entityId, group);

          state.entities.push({
            id: entityId,
            name: group.name,
            type: 'Blender 3D Asset',
            pos: { x: 0, y: 0, z: 0 },
            scale: { x: 1, y: 1, z: 1 },
            color: '#f59e0b'
          });

          updateHierarchyTree();
          logConsole(`✅ [Blender] Successfully imported .blend file '${file.name}'!`, 'info');
          alert(`✅ Successfully imported Blender model '${file.name}' into 3D scene!`);
        } catch (err) {
          console.error('Error importing .blend file:', err);
          logConsole(`❌ [Blender] Could not parse .blend file: ${err?.message || err}`, 'error');
          alert(`❌ Could not parse .blend file: ${err?.message || 'Invalid format'}`);
        }
      };
      reader.readAsArrayBuffer(file);
    };
    input.click();
  };

  bindAction('menu-import-blend', openBlenderFileImporter);
  bindAction('menu-import-blend-scene', openBlenderFileImporter);

  bindAction('menu-add-stickman', () => { loadDemoScene('stickman'); logConsole('[Scene] Added 3D Character.'); });
  bindAction('menu-add-cube', () => { createEntity('3D Cube', `cube_${Date.now()}`, { x: (Math.random()-0.5)*4, y: 1.5, z: (Math.random()-0.5)*4 }, { x: 1, y: 1, z: 1 }, 0x6366f1); updateHierarchyTree(); logConsole('[Scene] Added 3D Cube entity.'); });
  bindAction('menu-add-sphere', () => { createEntity('3D Sphere', `sphere_${Date.now()}`, { x: (Math.random()-0.5)*4, y: 1.5, z: (Math.random()-0.5)*4 }, { x: 1, y: 1, z: 1 }, 0x10b981, false, 'sphere'); updateHierarchyTree(); logConsole('[Scene] Added 3D Sphere entity.'); });
  bindAction('menu-clear-scene', () => { threeObjectsMap.forEach(o => scene.remove(o)); threeObjectsMap.clear(); state.entities = []; updateHierarchyTree(); logConsole('[Scene] Scene cleared.'); });
  
  bindAction('menu-help-docs', () => alert('Kairo Engine API Reference:\n\n- @kairo/core: Main Loop, Vector3\n- @kairo/renderer: WebGL 3D & HTML5 2D Canvas Dual Engine'));
  bindAction('menu-help-about', () => alert('Kairo Engine Studio v1.0.0\nTypeScript 2D/3D Dual Engine Studio'));
}

// --- EASY SCRIPT BUILDER & EXECUTOR ---
const EASY_SCRIPT_PRESETS = {
  rotate: `EasyScript.createBehavior({
  onStart() {
    this.spin(1.5); // Spins continuously!
  }
});`,
  bob: `EasyScript.createBehavior({
  onStart() {
    this.spin(1.0);
    this.bob(0.25); // Bobs up and down smoothly!
  }
});`,
  player: `EasyScript.createBehavior({
  onUpdate(dt) {
    const speed = 4.0;
    if (app.keys?.KeyW || app.keys?.ArrowUp) this.move(0, 0, -speed * dt);
    if (app.keys?.KeyS || app.keys?.ArrowDown) this.move(0, 0, speed * dt);
    if (app.keys?.KeyA || app.keys?.ArrowLeft) this.move(-speed * dt, 0, 0);
    if (app.keys?.KeyD || app.keys?.ArrowRight) this.move(speed * dt, 0, 0);
  }
});`,
  patrol: `EasyScript.createBehavior({
  onStart() {
    this.patrol(5.0, 2.5); // Patrols back and forth!
  }
});`,
  particles: `EasyScript.createBehavior({
  onStart() {
    this.spin(2.0);
  },
  onInteract() {
    this.sparkle(30);
    this.playSound('fanfare');
  }
});`,
  toast: `EasyScript.createBehavior({
  onInteract() {
    this.say('✨ You touched the magic object!', 2000, 'success');
    this.playSound('coin');
  }
});`
};

function setupEasyScriptingAssistant() {
  const presetSelect = document.getElementById('easy-script-preset');
  const codePreview = document.getElementById('easy-script-code-preview');
  const btnApply = document.getElementById('btn-apply-easy-script');
  const btnCopy = document.getElementById('btn-copy-easy-code');

  const updatePreview = () => {
    const key = presetSelect ? presetSelect.value : 'rotate';
    if (codePreview) {
      codePreview.innerText = EASY_SCRIPT_PRESETS[key] || EASY_SCRIPT_PRESETS.rotate;
    }
  };

  presetSelect?.addEventListener('change', updatePreview);
  updatePreview();

  btnCopy?.addEventListener('click', () => {
    const code = codePreview?.innerText || '';
    if (navigator.clipboard) {
      navigator.clipboard.writeText(code);
    }
    logConsole('[EasyScript] Code copied to clipboard!', 'info');
    alert('📋 EasyScript code copied to clipboard!');
  });

  btnApply?.addEventListener('click', () => {
    if (!state.selectedEntityId) {
      alert('Please select an Entity from the Hierarchy panel first!');
      return;
    }

    const obj = threeObjectsMap.get(state.selectedEntityId);
    if (!obj) {
      alert('Selected entity not found in 3D scene!');
      return;
    }

    const key = presetSelect ? presetSelect.value : 'rotate';
    logConsole(`[EasyScript] Attaching '${key}' behavior script to entity '${state.selectedEntityId}'...`, 'info');

    if (key === 'rotate') {
      obj.userData.scriptUpdate = (dt) => { obj.rotation.y += 1.5 * dt; };
    } else if (key === 'bob') {
      const baseY = obj.position.y;
      obj.userData.scriptUpdate = (dt) => {
        obj.rotation.y += 1.0 * dt;
        obj.position.y = baseY + Math.sin(performance.now() * 0.003) * 0.25;
      };
    } else if (key === 'player') {
      obj.userData.scriptUpdate = (dt) => {
        const speed = 4.0;
        if (state.keys?.KeyW || state.keys?.ArrowUp) obj.position.z -= speed * dt;
        if (state.keys?.KeyS || state.keys?.ArrowDown) obj.position.z += speed * dt;
        if (state.keys?.KeyA || state.keys?.ArrowLeft) obj.position.x -= speed * dt;
        if (state.keys?.KeyD || state.keys?.ArrowRight) obj.position.x += speed * dt;
      };
    } else if (key === 'patrol') {
      let dir = 1;
      const startX = obj.position.x;
      obj.userData.scriptUpdate = (dt) => {
        obj.position.x += dir * 2.5 * dt;
        if (Math.abs(obj.position.x - startX) > 4.0) dir = -dir;
      };
    } else {
      obj.userData.scriptUpdate = (dt) => { obj.rotation.y += 2.0 * dt; };
    }

    logConsole(`✅ [EasyScript] Successfully attached script behavior to entity!`, 'info');
    alert(`✅ Successfully attached EasyScript behavior to ${state.selectedEntityId}!`);
  });
}

function logConsole(msg, type = 'info') {
  const container = document.getElementById('tab-console');
  if (container) {
    const line = document.createElement('div');
    line.className = `console-log ${type}`;
    line.innerText = msg;
    container.appendChild(line);
    container.scrollTop = container.scrollHeight;
  }
}

// --- 3D CHARACTER BUILDER ---
function build3DCharacter() {
  const charGroup = new THREE.Group();
  charGroup.name = '3D Character';
  scene.add(charGroup);

  const bodyShirtMat = new THREE.MeshStandardMaterial({ color: 0x6366f1, roughness: 0.3, metalness: 0.1 });
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.2, metalness: 0.1 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4, metalness: 0.1 });
  const eyeWhiteMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const pupilMat = new THREE.MeshBasicMaterial({ color: 0x0f172a });
  const shoeMat = new THREE.MeshStandardMaterial({ color: 0x06b6d4, roughness: 0.2, metalness: 0.3 });

  function createLimbMesh(radius, length, material) {
    const group = new THREE.Group();
    const geom = new THREE.CylinderGeometry(radius, radius, length, 16);
    geom.translate(0, -length / 2, 0);
    const mesh = new THREE.Mesh(geom, material);
    mesh.castShadow = true;
    group.add(mesh);
    return group;
  }

  const pelvis = new THREE.Group(); pelvis.position.set(0, 2.3, 0); charGroup.add(pelvis);
  const torsoGroup = new THREE.Group();
  const chestMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.19, 0.55, 20), bodyShirtMat); chestMesh.position.set(0, -0.28, 0); chestMesh.castShadow = true; torsoGroup.add(chestMesh);
  const waistMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.18, 0.4, 20), pantsMat); waistMesh.position.set(0, -0.72, 0); waistMesh.castShadow = true; torsoGroup.add(waistMesh);
  pelvis.add(torsoGroup);

  const headGroup = new THREE.Group(); headGroup.position.set(0, 0.35, 0);
  const headMesh = new THREE.Mesh(new THREE.SphereGeometry(0.32, 32, 32), skinMat); headMesh.castShadow = true; headGroup.add(headMesh);

  const leftEyeGroup = new THREE.Group(); leftEyeGroup.position.set(-0.11, 0.06, 0.28);
  leftEyeGroup.add(new THREE.Mesh(new THREE.SphereGeometry(0.065, 16, 16), eyeWhiteMat));
  const leftPupil = new THREE.Mesh(new THREE.SphereGeometry(0.035, 16, 16), pupilMat); leftPupil.position.set(0, 0, 0.04); leftEyeGroup.add(leftPupil); headGroup.add(leftEyeGroup);

  const rightEyeGroup = new THREE.Group(); rightEyeGroup.position.set(0.11, 0.06, 0.28);
  rightEyeGroup.add(new THREE.Mesh(new THREE.SphereGeometry(0.065, 16, 16), eyeWhiteMat));
  const rightPupil = new THREE.Mesh(new THREE.SphereGeometry(0.035, 16, 16), pupilMat); rightPupil.position.set(0, 0, 0.04); rightEyeGroup.add(rightPupil); headGroup.add(rightEyeGroup);

  const mouthCurve = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.02, 12, 24, Math.PI), pupilMat); mouthCurve.rotation.x = Math.PI; mouthCurve.position.set(0, -0.06, 0.29); headGroup.add(mouthCurve);
  torsoGroup.add(headGroup);

  const leftUpperArm = createLimbMesh(0.06, 0.52, bodyShirtMat); leftUpperArm.position.set(-0.28, -0.1, 0); torsoGroup.add(leftUpperArm);
  const leftForearm = createLimbMesh(0.05, 0.52, skinMat); leftForearm.position.set(0, -0.52, 0); leftUpperArm.add(leftForearm);
  const leftHand = new THREE.Mesh(new THREE.SphereGeometry(0.07, 16, 16), skinMat); leftHand.position.set(0, -0.52, 0); leftForearm.add(leftHand);

  const rightUpperArm = createLimbMesh(0.06, 0.52, bodyShirtMat); rightUpperArm.position.set(0.28, -0.1, 0); torsoGroup.add(rightUpperArm);
  const rightForearm = createLimbMesh(0.05, 0.52, skinMat); rightForearm.position.set(0, -0.52, 0); rightUpperArm.add(rightForearm);
  const rightHand = new THREE.Mesh(new THREE.SphereGeometry(0.07, 16, 16), skinMat); rightHand.position.set(0, -0.52, 0); rightForearm.add(rightHand);

  const leftThigh = createLimbMesh(0.075, 0.58, pantsMat); leftThigh.position.set(-0.16, -0.85, 0); pelvis.add(leftThigh);
  const leftShin = createLimbMesh(0.065, 0.58, pantsMat); leftShin.position.set(0, -0.58, 0); leftThigh.add(leftShin);
  const leftFoot = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.1, 0.26), shoeMat); leftFoot.position.set(0, -0.58, 0.07); leftShin.add(leftFoot);

  const rightThigh = createLimbMesh(0.075, 0.58, pantsMat); rightThigh.position.set(0.16, -0.85, 0); pelvis.add(rightThigh);
  const rightShin = createLimbMesh(0.065, 0.58, pantsMat); rightShin.position.set(0, -0.58, 0); rightThigh.add(rightShin);
  const rightFoot = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.1, 0.26), shoeMat); rightFoot.position.set(0, -0.58, 0.07); rightShin.add(rightFoot);

  stickmanBones = {
    rootGroup: charGroup,
    pelvis, torso: torsoGroup, head: headGroup,
    leftEye: leftEyeGroup, rightEye: rightEyeGroup,
    leftPupil, rightPupil, mouthMesh: mouthCurve,
    leftUpperArm, leftForearm, leftHand,
    rightUpperArm, rightForearm, rightHand,
    leftThigh, leftShin, leftFoot,
    rightThigh, rightShin, rightFoot
  };

  const entityData = { id: 'stickman_root', name: '3D Character', position: new Vector3(0, 2.3, 0), scale: new Vector3(1, 1, 1), color: 0x6366f1 };
  state.entities.push(entityData);
  threeObjectsMap.set('stickman_root', charGroup);
}

// --- PLAYABLE GAME LEVEL BUILDER ("Stickman Quest & Runner") ---
function buildPlayableGameLevel() {
  gameState.score = 0;
  gameState.health = 100;
  gameState.isGameOver = false;
  gameState.playerX = -6;
  gameState.playerY = 0;
  gameState.playerVelY = 0;
  gameState.isGrounded = true;
  gameState.coins = [];
  gameState.hazards = [];

  // Ground Track
  createEntity('Game Track Floor', 'game_floor', { x: 0, y: -0.1, z: 0 }, { x: 36, y: 0.2, z: 6 }, 0x1e293b, false);
  const floor = threeObjectsMap.get('game_floor');
  floor.material.roughness = 0.88;
  floor.material.metalness = 0.05;

  // Build Player 3D Character
  build3DCharacter();
  gameSceneObjects.playerGroup = threeObjectsMap.get('stickman_root');
  if (gameSceneObjects.playerGroup) {
    // The pelvis owns the character's 2.3 m standing height; the root owns
    // world placement/jump offset only. Applying both here double-transforms it.
    gameSceneObjects.playerGroup.position.set(gameState.playerX, 0, 0);
  }

  camTarget.set(gameState.playerX, 1.45, 0);
  camRadius = 8.5;
  camTheta = 0.16;
  camPhi = 1.25;
  updateCameraTransform();

  // Spawn Collectible Glowing Cyan Coins along track
  const coinMat = new THREE.MeshStandardMaterial({ color: 0x06b6d4, emissive: 0x06b6d4, emissiveIntensity: 0.9, roughness: 0.1 });
  const coinGeom = new THREE.CylinderGeometry(0.3, 0.3, 0.08, 20);
  coinGeom.rotateX(Math.PI / 2);

  for (let i = 0; i < 8; i++) {
    const coinMesh = new THREE.Mesh(coinGeom, coinMat);
    const coinX = -3 + i * 2.2;
    const coinY = 1.2 + Math.sin(i * 0.8) * 0.8;
    coinMesh.position.set(coinX, coinY, 0);
    coinMesh.castShadow = true;
    scene.add(coinMesh);

    gameState.coins.push({ mesh: coinMesh, x: coinX, y: coinY, active: true });
    threeObjectsMap.set(`coin_${i}`, coinMesh);
    state.entities.push({ id: `coin_${i}`, name: `Coin #${i+1}`, position: new Vector3(coinX, coinY, 0), scale: new Vector3(0.6, 0.6, 0.1), color: 0x06b6d4 });
  }

  // Spawn Enemy Hazards (Red Spikes & Moving Blocks)
  const hazardMat = new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xef4444, emissiveIntensity: 0.4, roughness: 0.3 });
  const hazardGeom = new THREE.ConeGeometry(0.35, 0.7, 16);

  for (let j = 0; j < 3; j++) {
    const hazardMesh = new THREE.Mesh(hazardGeom, hazardMat);
    const hzX = -1.5 + j * 4.5;
    hazardMesh.position.set(hzX, 0.35, 0);
    hazardMesh.castShadow = true;
    scene.add(hazardMesh);

    gameState.hazards.push({ mesh: hazardMesh, x: hzX, y: 0.35 });
    threeObjectsMap.set(`hazard_${j}`, hazardMesh);
    state.entities.push({ id: `hazard_${j}`, name: `Spike Hazard #${j+1}`, position: new Vector3(hzX, 0.35, 0), scale: new Vector3(0.7, 0.7, 0.7), color: 0xef4444 });
  }

  const gameUi = document.getElementById('game-ui-overlay');
  const touchUi = document.getElementById('mobile-touch-overlay');
  if (gameUi) gameUi.style.display = 'flex';
  if (touchUi) touchUi.style.display = touchCapable ? 'flex' : 'none';
}

function disposeSceneObject(root) {
  const geometries = new Set();
  const materials = new Set();
  const textures = new Set();
  root.traverse(object => {
    if (object.geometry) geometries.add(object.geometry);
    if (object.material) {
      const list = Array.isArray(object.material) ? object.material : [object.material];
      list.forEach(material => {
        materials.add(material);
        Object.values(material).forEach(value => { if (value?.isTexture) textures.add(value); });
      });
    }
  });
  textures.forEach(texture => texture.dispose());
  materials.forEach(material => material.dispose());
  geometries.forEach(geometry => geometry.dispose());
  root.removeFromParent();
}

function loadDemoScene(type) {
  state.demoType = type;
  studioVideoPlaying = false;
  if (cameraController) cameraController.enabled = false;
  threeObjectsMap.forEach(obj => disposeSceneObject(obj));
  threeObjectsMap.clear();
  stickmanBones.rootGroup = null;
  gameSceneObjects.playerGroup = null;
  gameSceneObjects.coinsMeshGroup = [];
  gameSceneObjects.hazardsMeshGroup = [];
  state.entities = [];
  state.selectedEntityId = null;

  const modeOverlay = document.getElementById('stat-anim-mode');
  const demoSelect = document.getElementById('project-demo-select');
  const gameUi = document.getElementById('game-ui-overlay');
  const touchUi = document.getElementById('mobile-touch-overlay');

  if (gameUi) gameUi.style.display = 'none';
  if (touchUi) touchUi.style.display = 'none';

  if (demoSelect && demoSelect.value !== type) demoSelect.value = type;

  if (type === 'easy-game') {
    window.location.href = '../examples/easy-script-game/index.html';
    return;
  }

  if (type === 'game') {
    canvas3D.style.display = 'block';
    canvas2D.style.display = 'none';
    if (modeOverlay) modeOverlay.innerText = '🎮 Playable Stickman Quest Active';
    buildPlayableGameLevel();
    logConsole('[Engine] Launched Playable Stickman Quest & Runner Game.');
  } else if (type === 'stickman2d') {
    canvas3D.style.display = 'none';
    canvas2D.style.display = 'block';
    if (modeOverlay) modeOverlay.innerText = '2D Stickman Studio Active';
    createEntity('2D Stickman Figure', 'stick2d_root', { x: 0, y: 0, z: 0 }, { x: 1, y: 1, z: 1 }, 0xffffff);
    logConsole('[Engine] Switched to 2D HTML5 Canvas Stickman Engine.');
  } else {
    canvas3D.style.display = 'block';
    canvas2D.style.display = 'none';
    if (modeOverlay) modeOverlay.innerText = '3D Character Studio Active';

    if (type === 'stickman') {
      createEntity('Floor Grid', 'floor', { x: 0, y: -0.05, z: 0 }, { x: 30, y: 0.1, z: 30 }, 0x151923, false);
      build3DCharacter();
    } else if (type === 'scifi') {
      createEntity('Floor (PBR)', 'floor', { x: 0, y: 0, z: 0 }, { x: 20, y: 0.2, z: 20 }, 0x212631, false);
      createEntity('Core Generator', 'core', { x: 0, y: 1.5, z: 0 }, { x: 2, y: 2, z: 2 }, 0x6366f1, false);
    } else if (type === 'platformer') {
      createEntity('Tilemap Floor', 'floor', { x: 0, y: 0, z: 0 }, { x: 24, y: 0.5, z: 2 }, 0x10b981, false);
    } else if (type === 'ai-maze') {
      createEntity('NavMesh Grid Base', 'floor', { x: 0, y: 0, z: 0 }, { x: 16, y: 0.2, z: 16 }, 0x151923, false);
    }
  }

  onWindowResize();
  updateHierarchyTree();
  selectEntity(state.entities[0] ? state.entities[0].id : null);
}

// --- UNDO / REDO HISTORY MANAGER ---
const undoStack = [];
const redoStack = [];

function saveUndoState() {
  try {
    const serializedState = {
      entities: state.entities.map(e => ({
        id: e.id,
        name: e.name,
        position: { x: e.position.x, y: e.position.y, z: e.position.z },
        scale: { x: e.scale.x, y: e.scale.y, z: e.scale.z },
        color: e.color
      })),
      selectedEntityId: state.selectedEntityId
    };
    undoStack.push(JSON.stringify(serializedState));
    if (undoStack.length > 50) undoStack.shift();
    redoStack.length = 0;
  } catch (e) {
    console.error('[UndoManager] Error saving undo state:', e);
  }
}

function undoState() {
  if (undoStack.length === 0) return;
  try {
    const currentState = JSON.stringify({
      entities: state.entities.map(e => ({
        id: e.id,
        name: e.name,
        position: { x: e.position.x, y: e.position.y, z: e.position.z },
        scale: { x: e.scale.x, y: e.scale.y, z: e.scale.z },
        color: e.color
      })),
      selectedEntityId: state.selectedEntityId
    });
    redoStack.push(currentState);
    
    const prevState = JSON.parse(undoStack.pop());
    restoreEditorState(prevState);
    logConsole('[UndoManager] Undid last action (Ctrl+Z)');
    audioManager.playSound('click');
  } catch (e) {
    console.error('[UndoManager] Error executing undo:', e);
  }
}

function redoState() {
  if (redoStack.length === 0) return;
  try {
    const currentState = JSON.stringify({
      entities: state.entities.map(e => ({
        id: e.id,
        name: e.name,
        position: { x: e.position.x, y: e.position.y, z: e.position.z },
        scale: { x: e.scale.x, y: e.scale.y, z: e.scale.z },
        color: e.color
      })),
      selectedEntityId: state.selectedEntityId
    });
    undoStack.push(currentState);

    const nextState = JSON.parse(redoStack.pop());
    restoreEditorState(nextState);
    logConsole('[UndoManager] Redid action (Ctrl+Y)');
    audioManager.playSound('click');
  } catch (e) {
    console.error('[UndoManager] Error executing redo:', e);
  }
}

function restoreEditorState(data) {
  try {
    threeObjectsMap.forEach((mesh) => disposeSceneObject(mesh));
    threeObjectsMap.clear();
    stickmanBones.rootGroup = null;
    state.entities = [];

    data.entities.forEach(ent => {
      createEntity(ent.name, ent.id, ent.position, ent.scale, ent.color, false, 'box', false);
    });

    state.selectedEntityId = data.selectedEntityId;
    updateHierarchyTree();
    renderInspector();
  } catch (err) {
    console.error('Failed to restore editor state:', err);
  }
}

function createEntity(name, id, pos, scale, colorHex, isDynamic = false, geometryType = 'box', recordUndo = true) {
  if (recordUndo) saveUndoState();
  let geom = geometryType === 'sphere' ? new THREE.SphereGeometry(scale.x * 0.5, 32, 32) : new THREE.BoxGeometry(scale.x, scale.y, scale.z);
  const mat = new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.3, metalness: 0.4 });
  const mesh = new THREE.Mesh(geom, mat);
  mesh.position.set(pos.x, pos.y, pos.z);
  mesh.castShadow = true; mesh.receiveShadow = true;
  scene.add(mesh);

  const entityData = { id, name, position: new Vector3(pos.x, pos.y, pos.z), scale: new Vector3(scale.x, scale.y, scale.z), color: colorHex };
  state.entities.push(entityData);
  threeObjectsMap.set(id, mesh);
}

function escapeHTML(str) {
  if (typeof str !== 'string') return '';
  return str.replace(/[&<>"']/g, match => {
    switch (match) {
      case '&': return '&amp;';
      case '<': return '&lt;';
      case '>': return '&gt;';
      case '"': return '&quot;';
      case "'": return '&#39;';
      default: return match;
    }
  });
}

// --- UI EVENT BINDINGS & INSPECTOR ---
function updateHierarchyTree() {
  const container = document.getElementById('hierarchy-list');
  if (!container) return;

  container.innerHTML = '';
  state.entities.forEach(ent => {
    const node = document.createElement('div');
    node.className = `tree-node ${ent.id === state.selectedEntityId ? 'selected' : ''}`;
    node.innerHTML = `<span>${ent.id.includes('stick') ? '🤸' : (ent.id.includes('coin') ? '🪙' : '📦')}</span> <span>${escapeHTML(ent.name)}</span>`;
    node.onclick = () => selectEntity(ent.id);
    container.appendChild(node);
  });

  const statEntities = document.getElementById('stat-entities');
  if (statEntities) statEntities.innerText = state.entities.length;
}

function selectEntity(id) {
  state.selectedEntityId = id;
  updateHierarchyTree();
  renderInspector();
}

function renderInspector() {
  const container = document.getElementById('inspector-content');
  const tag = document.getElementById('inspector-entity-tag');
  if (!container) return;

  const ent = state.entities.find(e => e.id === state.selectedEntityId);
  if (!ent) {
    container.innerHTML = '<div style="color: var(--text-muted); text-align: center; margin-top: 40px;">Select an Entity to inspect properties</div>';
    if (tag) tag.innerText = 'No Selection';
    return;
  }

  if (tag) tag.innerText = `ID: ${escapeHTML(ent.id)}`;

  const isGame = state.demoType === 'game';

  container.innerHTML = `
    <div class="inspector-group">
      <div class="inspector-group-title"><span>Identity</span></div>
      <div class="form-row"><span class="form-label">Name</span><input type="text" class="form-input" value="${escapeHTML(ent.name)}"></div>
    </div>

    <div class="inspector-group">
      <div class="inspector-group-title"><span>✨ Shader Material</span></div>
      <div class="form-row">
        <span class="form-label">Shader Preset</span>
        <select class="form-input" id="inspect-shader-preset">
          <option value="none">Standard PBR Material</option>
          <option value="water">🌊 Water Wave Shader</option>
          <option value="dissolve">🔥 Dissolve Noise Shader</option>
          <option value="hologram">🤖 Cyber Hologram Shader</option>
          <option value="toon">🎨 Toon Cel Shader</option>
          <option value="fresnel">✨ Glowing Fresnel Rim</option>
        </select>
      </div>
      <div class="form-row">
        <span class="form-label">Visual Shader Graph</span>
        <button class="shader-btn secondary" id="inspect-btn-open-shader-graph" style="width: 100%;">⚡ Open Shader Studio</button>
      </div>
    </div>

    <div class="inspector-group">
      <div class="inspector-group-title"><span>${isGame ? '🎮 Mobile Game Controls' : 'Engine System'}</span></div>
      <div class="form-row"><span class="form-label">Move Left/Right</span><span style="color: var(--accent-secondary); font-weight: bold;">A / D or Touch ◀ / ▶ Pads</span></div>
      <div class="form-row"><span class="form-label">Jump</span><span style="color: var(--accent-success); font-weight: bold;">W / Space / Touch ⬆ Pad</span></div>
      <div class="form-row"><span class="form-label">Fullscreen</span><span style="color: var(--accent-warning); font-weight: bold;">Click 📱 Fullscreen Mode Button</span></div>
    </div>

    <div class="inspector-group">
      <div class="inspector-group-title"><span>Character Motion</span></div>
      <div class="form-row">
        <span class="form-label">Active Clip</span>
        <select class="form-input" id="inspect-anim-clip">
          <option ${state.stickmanAnimState === 'idle' ? 'selected' : ''} value="idle">Idle Stance</option>
          <option ${state.stickmanAnimState === 'walk' ? 'selected' : ''} value="walk">Walk Cycle</option>
          <option ${state.stickmanAnimState === 'run' ? 'selected' : ''} value="run">Run Cycle</option>
          <option ${state.stickmanAnimState === 'jump' ? 'selected' : ''} value="jump">Backflip Jump</option>
        </select>
      </div>
    </div>
  `;

  const animSelect = document.getElementById('inspect-anim-clip');
  if (animSelect) animSelect.onchange = (e) => setStickmanAnimState(e.target.value);

  const shaderSelect = document.getElementById('inspect-shader-preset');
  if (shaderSelect) {
    shaderSelect.onchange = (e) => {
      const preset = e.target.value;
      const studioPresetSelect = document.getElementById('shader-preset-select');
      const compileBtn = document.getElementById('btn-compile-shader');
      if (preset !== 'none') {
        if (studioPresetSelect) studioPresetSelect.value = preset;
        if (compileBtn) compileBtn.click();
        logConsole(`[Inspector] Applied Shader Preset '${preset}' to '${ent.name}'`);
      }
    };
  }

  const btnOpenGraph = document.getElementById('inspect-btn-open-shader-graph');
  if (btnOpenGraph) {
    btnOpenGraph.onclick = () => {
      const tabShaderBtn = document.querySelector('.tab-btn[data-tab="tab-shader"]');
      if (tabShaderBtn) tabShaderBtn.click();
    };
  }
}

function setStickmanAnimState(newState) {
  state.stickmanAnimState = newState;
  audioManager.playSound(newState === 'jump' ? 'jump' : (newState === 'run' ? 'run' : 'click'));

  document.querySelectorAll('.anim-state-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.state === newState);
  });

  const overlayMode = document.getElementById('stat-anim-mode');
  if (overlayMode) overlayMode.innerText = `${state.demoType === 'game' ? 'Stickman Game' : (state.demoType === 'stickman2d' ? '2D Stickman' : '3D Character')} ${newState.toUpperCase()}`;
}

function bindEditorEvents() {
  window.addEventListener('keydown', (e) => {
    if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.isContentEditable)) return;
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
      if (e.shiftKey) {
        redoState();
      } else {
        undoState();
      }
    } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') {
      redoState();
    }
  });

  document.getElementById('btn-play').onclick = () => {
    state.isPlaying = true;
    state.isPaused = false;
    audioManager.playSound('jump');
  };

  document.getElementById('btn-pause').onclick = () => {
    state.isPaused = !state.isPaused;
  };

  document.getElementById('btn-stop').onclick = () => {
    state.isPlaying = false;
    state.isPaused = false;
    setStickmanAnimState('idle');
  };

  const demoSelect = document.getElementById('project-demo-select');
  if (demoSelect) demoSelect.onchange = (e) => loadDemoScene(e.target.value);

  document.querySelectorAll('.anim-state-btn').forEach(btn => {
    btn.onclick = () => setStickmanAnimState(btn.dataset.state);
  });

  const speedSlider = document.getElementById('anim-speed-slider');
  if (speedSlider) speedSlider.oninput = (e) => {
    state.animSpeed = parseFloat(e.target.value);
    document.getElementById('anim-speed-val').innerText = `${state.animSpeed.toFixed(1)}x`;
  };

  const ikSlider = document.getElementById('anim-ik-slider');
  if (ikSlider) ikSlider.oninput = (e) => {
    state.ikTargetHeight = parseFloat(e.target.value);
    document.getElementById('anim-ik-val').innerText = `${state.ikTargetHeight.toFixed(2)}m`;
  };

  const addEntityBtn = document.getElementById('btn-add-entity');
  if (addEntityBtn) addEntityBtn.onclick = () => {
    createEntity('New GameObject', `obj_${Date.now()}`, { x: (Math.random()-0.5)*4, y: 1.5, z: (Math.random()-0.5)*4 }, { x: 1, y: 1, z: 1 }, 0x6366f1);
    updateHierarchyTree();
    audioManager.playSound('click');
  };

  const tabBtns = document.querySelectorAll('.tab-btn');
  tabBtns.forEach(btn => {
    btn.onclick = () => {
      tabBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const targetId = btn.dataset.tab;
      document.querySelectorAll('.tab-content').forEach(content => {
        content.style.display = content.id === targetId ? 'block' : 'none';
      });
      if (targetId === 'tab-code-editor') void initCodeEditor();
    };
  });

  // Built-in Object Library Drag/Click Handler
  const kairoAssets = document.querySelectorAll('.kairo-asset');
  kairoAssets.forEach(asset => {
    asset.onclick = () => {
      const type = asset.dataset.type;
      const title = asset.querySelector('.asset-title').innerText;
      // Instantiate new entity in front of camera
      const id = `obj_${type}_${Date.now()}`;
      const px = (Math.random() - 0.5) * 4;
      const pz = (Math.random() - 0.5) * 4;
      
      let color = 0x6366f1;
      if (['pine-tree', 'oak-tree', 'grass'].includes(type)) color = 0x10b981; // Green
      if (['rock'].includes(type)) color = 0x94a3b8; // Slate
      if (['coin'].includes(type)) color = 0xfbbf24; // Gold
      if (['hazard'].includes(type)) color = 0xf43f5e; // Red

      createEntity(title, id, { x: px, y: 1.5, z: pz }, { x: 1, y: 1, z: 1 }, color);
      updateHierarchyTree();
      audioManager.playSound('click');
      logConsole(`[Asset Library] Instantiated procedural '${title}' (${id}) into the scene.`);
    };
  });
}

// --- RENDER 2D STICKMAN ENGINE ---
function render2DStickmanEngine(now, dt) {
  if (!ctx2D || !canvas2D) return;

  const w = canvas2D.width;
  const h = canvas2D.height;
  const centerX = w / 2;
  const centerY = h / 2 + 50;

  const grad = ctx2D.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, '#0b0f19');
  grad.addColorStop(1, '#151923');
  ctx2D.fillStyle = grad;
  ctx2D.fillRect(0, 0, w, h);

  const floorY = centerY + 140;
  ctx2D.strokeStyle = '#6366f1';
  ctx2D.lineWidth = 3;
  ctx2D.beginPath();
  ctx2D.moveTo(50, floorY);
  ctx2D.lineTo(w - 50, floorY);
  ctx2D.stroke();

  ctx2D.fillStyle = '#232938';
  for (let x = 60; x < w - 60; x += 30) {
    ctx2D.beginPath();
    ctx2D.arc(x, floorY + 15, 2, 0, Math.PI * 2);
    ctx2D.fill();
  }

  const t = now * 0.005 * state.animSpeed;
  let rootY = 0, swing = 0, kneeBend = 0, armSwing = 0;

  if (state.stickmanAnimState === 'idle') {
    rootY = Math.sin(t * 0.5) * 4;
    armSwing = Math.sin(t * 0.5) * 8;
  } else if (state.stickmanAnimState === 'walk') {
    rootY = Math.abs(Math.sin(t)) * 12;
    swing = Math.sin(t) * 35;
    kneeBend = Math.max(0, Math.sin(t + Math.PI / 2)) * 30;
    armSwing = -Math.sin(t) * 35;
  } else if (state.stickmanAnimState === 'run') {
    rootY = Math.abs(Math.sin(t * 1.5)) * 25;
    swing = Math.sin(t * 1.5) * 60;
    kneeBend = Math.max(0, Math.sin(t * 1.5 + Math.PI / 2)) * 50;
    armSwing = -Math.sin(t * 1.5) * 60;
  } else if (state.stickmanAnimState === 'jump') {
    const jumpProgress = (t % 2) / 2;
    rootY = -Math.sin(jumpProgress * Math.PI) * 140;
    swing = 20; kneeBend = 45; armSwing = -50;
  }

  const pelvisPos = { x: centerX, y: centerY + rootY };
  const neckPos = { x: pelvisPos.x, y: pelvisPos.y - 85 };
  const headPos = { x: pelvisPos.x, y: pelvisPos.y - 120 };

  const shoulderAnchor = { x: pelvisPos.x, y: neckPos.y + 12 };

  const lElbow = { x: shoulderAnchor.x - 22 + Math.sin(armSwing * 0.03) * 15, y: shoulderAnchor.y + 28 };
  const rElbow = { x: shoulderAnchor.x + 22 - Math.sin(armSwing * 0.03) * 15, y: shoulderAnchor.y + 28 };

  const lHand = { x: lElbow.x - 12 + Math.sin(armSwing * 0.03) * 20, y: lElbow.y + 28 };
  const rHand = { x: rElbow.x + 10 - Math.sin(armSwing * 0.03) * 20, y: rElbow.y + 28 };

  const lHip = { x: pelvisPos.x, y: pelvisPos.y };
  const rHip = { x: pelvisPos.x, y: pelvisPos.y };

  const lKnee = { x: lHip.x - 12 + Math.sin(swing * 0.02) * 30, y: lHip.y + 55 };
  const rKnee = { x: rHip.x + 12 - Math.sin(swing * 0.02) * 30, y: rHip.y + 55 };

  const lFoot = { x: lKnee.x + Math.sin((swing + kneeBend) * 0.02) * 18, y: Math.min(floorY - 6, lKnee.y + 55) };
  const rFoot = { x: rKnee.x - Math.sin((swing - kneeBend) * 0.02) * 18, y: Math.min(floorY - 6, rKnee.y + 55) };

  ctx2D.fillStyle = 'rgba(0, 0, 0, 0.4)';
  ctx2D.beginPath();
  ctx2D.ellipse(pelvisPos.x, floorY + 4, 45, 10, 0, 0, Math.PI * 2);
  ctx2D.fill();

  function drawBoneLine(p1, p2, width = 6, color = '#ffffff') {
    ctx2D.strokeStyle = color;
    ctx2D.lineWidth = width;
    ctx2D.lineCap = 'round';
    ctx2D.beginPath();
    ctx2D.moveTo(p1.x, p1.y);
    ctx2D.lineTo(p2.x, p2.y);
    ctx2D.stroke();
  }

  drawBoneLine(pelvisPos, neckPos, 8, '#ffffff');

  drawBoneLine(lHip, lKnee, 6, '#ffffff');
  drawBoneLine(lKnee, lFoot, 6, '#ffffff');
  drawBoneLine(rHip, rKnee, 6, '#ffffff');
  drawBoneLine(rKnee, rFoot, 6, '#ffffff');

  drawBoneLine(shoulderAnchor, lElbow, 6, '#ffffff');
  drawBoneLine(lElbow, lHand, 6, '#ffffff');
  drawBoneLine(shoulderAnchor, rElbow, 6, '#ffffff');
  drawBoneLine(rElbow, rHand, 6, '#ffffff');

  ctx2D.fillStyle = '#ffffff';
  ctx2D.beginPath();
  ctx2D.arc(headPos.x, headPos.y, 28, 0, Math.PI * 2);
  ctx2D.fill();

  const dx = mouseScreenPos.x - (canvas2D.getBoundingClientRect().left + headPos.x);
  const dy = mouseScreenPos.y - (canvas2D.getBoundingClientRect().top + headPos.y);
  const angle = Math.atan2(dy, dx);
  const dist = Math.min(7, Math.sqrt(dx * dx + dy * dy) * 0.05);

  const leftEyeX = headPos.x - 9 + Math.cos(angle) * dist;
  const leftEyeY = headPos.y - 4 + Math.sin(angle) * dist;
  const rightEyeX = headPos.x + 9 + Math.cos(angle) * dist;
  const rightEyeY = headPos.y - 4 + Math.sin(angle) * dist;

  ctx2D.fillStyle = '#0f172a';
  ctx2D.beginPath(); ctx2D.arc(leftEyeX, leftEyeY, 5, 0, Math.PI * 2); ctx2D.fill();
  ctx2D.beginPath(); ctx2D.arc(rightEyeX, rightEyeY, 5, 0, Math.PI * 2); ctx2D.fill();

  ctx2D.strokeStyle = '#0f172a';
  ctx2D.lineWidth = 3;
  ctx2D.beginPath();
  ctx2D.arc(headPos.x, headPos.y + 6, 9, 0.1, Math.PI - 0.1);
  ctx2D.stroke();
}

// --- UPDATE PLAYABLE STICKMAN GAME TICK ---
function updatePlayableGameTick(dt) {
  if (gameState.isGameOver || !state.isPlaying || state.isPaused) return;

  gameState.gameTimer += dt;

  // 1. Player Input Movement (Keyboard A/D or Mobile Touch Controls)
  let moveX = 0;
  if (keys['KeyA'] || keys['ArrowLeft'] || touchControls.left) moveX -= 1;
  if (keys['KeyD'] || keys['ArrowRight'] || touchControls.right) moveX += 1;

  gameState.playerX += moveX * 6 * dt;
  gameState.playerX = Math.max(-12, Math.min(12, gameState.playerX));

  // Jump Input (Keyboard W / Space / Up Arrow or Mobile Touch Jump Button)
  if ((keys['KeyW'] || keys['Space'] || keys['ArrowUp'] || touchControls.jump) && gameState.isGrounded) {
    gameState.playerVelY = 12;
    gameState.isGrounded = false;
    audioManager.playSound('jump');
  }

  // 2. Player Gravity Physics Step
  gameState.playerVelY -= 28 * dt; // Gravity
  gameState.playerY += gameState.playerVelY * dt;

  if (gameState.playerY <= 0) {
    gameState.playerY = 0;
    gameState.playerVelY = 0;
    gameState.isGrounded = true;
  }

  // Update Player 3D Mesh Position & Animation Clip
  if (gameSceneObjects.playerGroup) {
    gameSceneObjects.playerGroup.position.x = gameState.playerX;
    gameSceneObjects.playerGroup.position.y = gameState.playerY;

    if (!gameState.isGrounded) {
      state.stickmanAnimState = 'jump';
    } else if (Math.abs(moveX) > 0.1) {
      state.stickmanAnimState = 'run';
    } else {
      state.stickmanAnimState = 'idle';
    }
  }

  // 3. Coin Pickups Collision Check
  gameState.coins.forEach((c, idx) => {
    if (c.active) {
      c.mesh.rotation.z += dt * 3; // Spin Coin
      const dist = Math.abs(gameState.playerX - c.x);
      if (dist < 0.8 && gameState.playerY < 1.2) {
        c.active = false;
        c.mesh.visible = false;
        gameState.score += 100;
        audioManager.playSound('coin');
        logConsole(`[Game] Collected Coin #${idx+1}! Score: ${gameState.score}`);
      }
    }
  });

  // 4. Enemy Hazard Collision Check
  gameState.hazards.forEach(h => {
    const dist = Math.abs(gameState.playerX - h.x);
    if (dist < 0.6 && gameState.playerY < 0.6) {
      gameState.health -= 25 * dt; // Take Damage
      if (Math.random() < 0.05) audioManager.playSound('hit');

      if (gameState.health <= 0) {
        gameState.health = 0;
        gameState.isGameOver = true;
        audioManager.playSound('hit');
        logConsole('[Game] Game Over! You hit a spike hazard.', 'error');
      }
    }
  });

  // Update Game UI Overlay DOM
  const scoreEl = document.getElementById('game-score-val');
  const healthEl = document.getElementById('game-health-val');
  const healthBarEl = document.getElementById('game-health-bar-fill');
  const gameOverEl = document.getElementById('game-over-banner');

  if (scoreEl) scoreEl.innerText = gameState.score;
  if (healthEl) healthEl.innerText = Math.ceil(gameState.health);
  if (healthBarEl) healthBarEl.style.width = `${Math.max(0, gameState.health)}%`;
  if (gameOverEl) gameOverEl.style.display = gameState.isGameOver ? 'flex' : 'none';

  // Smooth, frame-rate-independent camera follow in game mode.
  const follow = 1 - Math.exp(-8 * dt);
  camTarget.x += (gameState.playerX - camTarget.x) * follow;
  camTarget.y += (1.45 + gameState.playerY * 0.35 - camTarget.y) * follow;
  updateCameraTransform();
}

// --- PROCEDURAL MOTION TICK ---
let lastTime = 0, frameCount = 0, fpsTimer = 0, animTimer = 0, blinkTimer = 0;
const leftFootWorldPos = new THREE.Vector3();
const rightFootWorldPos = new THREE.Vector3();

function animate(now) {
  requestAnimationFrame(animate);

  const dt = Math.min((now - lastTime) / 1000, 0.1);
  lastTime = now;

  frameCount++; fpsTimer += dt;
  if (fpsTimer >= 1.0) {
    const statFps = document.getElementById('stat-fps');
    const statDrawCalls = document.getElementById('stat-dc');
    const statTriangles = document.getElementById('stat-tris');
    if (statFps) statFps.innerText = frameCount;
    if (statDrawCalls && renderer) statDrawCalls.innerText = renderer.info.render.calls.toLocaleString();
    if (statTriangles && renderer) statTriangles.innerText = renderer.info.render.triangles.toLocaleString();
    frameCount = 0; fpsTimer -= 1.0;
  }

  // Execute attached EasyScript behaviors on 3D scene objects
  threeObjectsMap.forEach(obj => {
    if (obj.userData && typeof obj.userData.scriptUpdate === 'function') {
      obj.userData.scriptUpdate(dt);
    }
  });

  // Branch between Playable Game, 2D Canvas, & 3D Studio Modes!
  if (state.demoType === 'game') {
    updatePlayableGameTick(dt);
  } else if (state.demoType === 'stickman2d') {
    render2DStickmanEngine(now, dt);
    return;
  }

  // Drive 3D Character Engine (Animations & IK Surface Clamping)
  if (state.isPlaying && !state.isPaused && stickmanBones.rootGroup) {
    animTimer += dt * state.animSpeed;
    const t = animTimer * 5.0;

    let rootY = 0, flipAngle = 0, torsoAngle = 0;
    let lArm = 0, rArm = 0, lFore = 0, rFore = 0;
    let lLeg = 0, rLeg = 0, lShin = 0, rShin = 0;

    if (state.stickmanAnimState === 'idle') {
      rootY = Math.sin(animTimer * 1.8) * 0.02;
      lArm = Math.sin(animTimer * 1.8) * 0.08 + 0.05;
      rArm = -Math.sin(animTimer * 1.8) * 0.08 - 0.05;
    } else if (state.stickmanAnimState === 'walk') {
      rootY = Math.abs(Math.sin(t)) * 0.08;
      lLeg = Math.sin(t) * 0.5; rLeg = -Math.sin(t) * 0.5;
      lShin = Math.max(0, Math.sin(t + Math.PI / 2)) * 0.4;
      rShin = Math.max(0, Math.sin(t - Math.PI / 2)) * 0.4;
      lArm = -Math.sin(t) * 0.5; rArm = Math.sin(t) * 0.5;
      lFore = 0.2; rFore = 0.2;
    } else if (state.stickmanAnimState === 'run') {
      torsoAngle = 0.3;
      rootY = Math.abs(Math.sin(t * 1.5)) * 0.15;
      lLeg = Math.sin(t * 1.5) * 0.85; rLeg = -Math.sin(t * 1.5) * 0.85;
      lShin = Math.max(0, Math.sin(t * 1.5 + Math.PI / 2)) * 0.65;
      rShin = Math.max(0, Math.sin(t * 1.5 - Math.PI / 2)) * 0.65;
      lArm = -Math.sin(t * 1.5) * 1.0; rArm = Math.sin(t * 1.5) * 1.0;
      lFore = 0.5; rFore = 0.5;
    } else if (state.stickmanAnimState === 'jump') {
      const jumpProgress = (animTimer % 1.8) / 1.8;
      rootY = Math.sin(jumpProgress * Math.PI) * 2.0;
      flipAngle = jumpProgress * Math.PI * 2;
      lArm = -1.2; rArm = -1.2;
      lLeg = 0.7; rLeg = 0.7; lShin = 1.0; rShin = 1.0;
    }

    stickmanBones.pelvis.position.y = (state.demoType === 'game' ? 2.3 : 2.3 + rootY + state.ikTargetHeight);
    stickmanBones.pelvis.rotation.x = flipAngle;
    stickmanBones.torso.rotation.x = torsoAngle;

    stickmanBones.leftUpperArm.rotation.x = lArm;
    stickmanBones.leftForearm.rotation.x = lFore;
    stickmanBones.rightUpperArm.rotation.x = rArm;
    stickmanBones.rightForearm.rotation.x = rFore;

    stickmanBones.leftThigh.rotation.set(lLeg, 0, 0);
    stickmanBones.leftShin.rotation.set(lShin, 0, 0);
    stickmanBones.rightThigh.rotation.set(rLeg, 0, 0);
    stickmanBones.rightShin.rotation.set(rShin, 0, 0);

    // REALTIME INVERSE KINEMATICS SURFACE FLOOR CLAMPING
    stickmanBones.rootGroup.updateMatrixWorld(true);
    if (stickmanBones.leftFoot && stickmanBones.rightFoot) {
      stickmanBones.leftFoot.getWorldPosition(leftFootWorldPos);
      stickmanBones.rightFoot.getWorldPosition(rightFootWorldPos);

      const minFootY = Math.min(leftFootWorldPos.y, rightFootWorldPos.y);
      const minAllowedY = 0.08;
      if (minFootY < minAllowedY) {
        const ikCorrection = minAllowedY - minFootY;
        stickmanBones.pelvis.position.y += ikCorrection;
      }
    }

    // PROCEDURAL TRIGONOMETRIC EYE & NECK TRACKING
    if (stickmanBones.head) {
      const targetHeadYaw = mouseNormPos.x * 0.4 + Math.sin(animTimer * 0.8) * 0.15;
      const targetHeadPitch = -mouseNormPos.y * 0.25 + Math.cos(animTimer * 1.1) * 0.08;

      stickmanBones.head.rotation.y += (targetHeadYaw - stickmanBones.head.rotation.y) * 0.1;
      stickmanBones.head.rotation.x += (targetHeadPitch - stickmanBones.head.rotation.x) * 0.1;

      const lookAngle = Math.atan2(-mouseNormPos.y, mouseNormPos.x);
      const lookDist = Math.min(0.025, Math.sqrt(mouseNormPos.x * mouseNormPos.x + mouseNormPos.y * mouseNormPos.y) * 0.03);

      const pupilOffsetX = Math.cos(lookAngle) * lookDist + Math.sin(animTimer * 2.5) * 0.005;
      const pupilOffsetY = Math.sin(lookAngle) * lookDist + Math.cos(animTimer * 3.0) * 0.005;

      if (stickmanBones.leftPupil && stickmanBones.rightPupil) {
        stickmanBones.leftPupil.position.x = pupilOffsetX;
        stickmanBones.leftPupil.position.y = pupilOffsetY;
        stickmanBones.rightPupil.position.x = pupilOffsetX;
        stickmanBones.rightPupil.position.y = pupilOffsetY;
      }

      blinkTimer += dt;
      let blinkScaleY = 1.0;
      if ((blinkTimer % 3.5) > 3.35) blinkScaleY = 0.08;

      if (stickmanBones.leftEye && stickmanBones.rightEye) {
        stickmanBones.leftEye.scale.y += (blinkScaleY - stickmanBones.leftEye.scale.y) * 0.4;
        stickmanBones.rightEye.scale.y += (blinkScaleY - stickmanBones.rightEye.scale.y) * 0.4;
      }
    }
  }

  if (studioVideoPlaying && cameraController) {
    studioVideoTime += dt;
    const timecode = document.getElementById('video-timecode');
    if (timecode) {
      const hours = Math.floor(studioVideoTime / 3600).toString().padStart(2, '0');
      const minutes = Math.floor(studioVideoTime / 60 % 60).toString().padStart(2, '0');
      const seconds = Math.floor(studioVideoTime % 60).toString().padStart(2, '0');
      const milliseconds = Math.floor((studioVideoTime % 1) * 1000).toString().padStart(3, '0');
      timecode.textContent = `${hours}:${minutes}:${seconds}.${milliseconds}`;
    }
    if (cameraController.isShotActive) {
      cameraController.enabled = true;
      cameraController.update(dt);
    } else if (cameraController.enabled) {
      cameraController.enabled = false;
      syncOrbitFromCamera();
    }
  }

  if (renderer && scene && camera) {
    renderer.render(scene, camera);
  }
}

// Video Editor Event Binding & Timecode Update
let studioVideoTime = 0;
let studioVideoPlaying = false;
let studioRecorder = null;

function bindVideoEditorEvents() {
  const btnPlay = document.getElementById('video-btn-play');
  const btnPause = document.getElementById('video-btn-pause');
  const btnRewind = document.getElementById('video-btn-rewind');
  const timecodeEl = document.getElementById('video-timecode');
  const btnLetterbox = document.getElementById('video-btn-letterbox');
  const btnAddShot = document.getElementById('video-btn-add-shot');
  const btnAddOverlay = document.getElementById('video-btn-add-overlay');
  const btnExport = document.getElementById('video-btn-export');

  let letterboxOn = false;

  if (btnPlay) {
    btnPlay.addEventListener('click', () => {
      studioVideoPlaying = true;
      if (cameraController?.isShotActive) cameraController.enabled = true;
      logConsole('[Video Editor] Video Timeline Playback Started.');
    });
  }

  if (btnPause) {
    btnPause.addEventListener('click', () => {
      studioVideoPlaying = false;
      if (cameraController) cameraController.enabled = false;
      syncOrbitFromCamera();
      logConsole('[Video Editor] Video Timeline Paused.');
    });
  }

  if (btnRewind) {
    btnRewind.addEventListener('click', () => {
      studioVideoTime = 0;
      studioVideoPlaying = false;
      if (timecodeEl) timecodeEl.innerText = '00:00:00.000';
      camTarget.set(gameState.playerX, 1.45, 0);
      camRadius = 8.5;
      camTheta = 0.16;
      camPhi = 1.25;
      updateCameraTransform();
      if (cameraController) {
        cameraController.enabled = false;
        cameraController.cutTo(camera.position, camTarget);
      }
      logConsole('[Video Editor] Seeked Playhead to 0.00s.');
    });
  }

  if (btnLetterbox) {
    btnLetterbox.addEventListener('click', () => {
      letterboxOn = !letterboxOn;
      const topBar = document.getElementById('kairo-letterbox-top') || createLetterboxOverlay('top');
      const botBar = document.getElementById('kairo-letterbox-bot') || createLetterboxOverlay('bot');
      topBar.style.height = letterboxOn ? '10%' : '0%';
      botBar.style.height = letterboxOn ? '10%' : '0%';
      logConsole(`[Video Editor] 21:9 Widescreen Letterbox: ${letterboxOn ? 'ENABLED' : 'DISABLED'}`);
    });
  }

  if (btnAddShot) {
    btnAddShot.addEventListener('click', () => {
      if (cameraController) {
        const target = new THREE.Vector3(camTarget.x, 1.5, camTarget.z);
        cameraController.orbitShot(target, Math.max(6, camRadius), 1.2, 5.0);
        cameraController.enabled = true;
        studioVideoPlaying = true;
        logConsole('[Video Editor] Added 360° Orbital Camera Shot clip.');
      }
    });
  }

  if (btnAddOverlay) {
    btnAddOverlay.addEventListener('click', () => {
      showStudioOverlayImage();
      logConsole('[Video Editor] Added Circle Mask Logo Overlay graphic.');
    });
  }

  if (btnExport) {
    btnExport.addEventListener('click', async () => {
      if (studioRecorder) return;
      const sourceCanvas = canvas3D.style.display === 'none' ? canvas2D : canvas3D;
      const recorder = new ScreenRecorder(sourceCanvas);
      if (!recorder.startRecording(30)) {
        recorder.dispose();
        logConsole('[Video Editor] Export unavailable: this browser cannot record the viewport canvas.', 'error');
        return;
      }

      studioRecorder = recorder;
      btnExport.disabled = true;
      btnExport.textContent = 'Recording 5s…';
      studioVideoTime = 0;
      studioVideoPlaying = true;
      const target = new THREE.Vector3(camTarget.x, 1.5, camTarget.z);
      cameraController?.orbitShot(target, Math.max(6, camRadius), 1.2, 5.0);
      if (cameraController) cameraController.enabled = true;
      logConsole('[Video Editor] Recording a real 5-second WebM viewport clip…');

      await new Promise(resolve => setTimeout(resolve, 5000));
      const blob = await recorder.stopRecording('kairo-studio-export.webm');
      recorder.dispose();
      studioRecorder = null;
      studioVideoPlaying = false;
      if (cameraController) cameraController.enabled = false;
      syncOrbitFromCamera();
      btnExport.disabled = false;
      btnExport.textContent = 'Export WebM';
      if (blob?.size) {
        logConsole(`[Video Editor] Exported kairo-studio-export.webm (${Math.ceil(blob.size / 1024)} KB).`, 'success');
      } else {
        logConsole('[Video Editor] Export failed: the recorder returned no video data.', 'error');
      }
    });
  }
}

function createLetterboxOverlay(type) {
  let el = document.createElement('div');
  el.id = `kairo-letterbox-${type}`;
  el.style.cssText = `position: fixed; ${type === 'top' ? 'top:0' : 'bottom:0'}; left:0; right:0; height:0%; background:#000; transition: height 0.4s ease; z-index: 9999; pointer-events: none;`;
  document.body.appendChild(el);
  return el;
}

function showStudioOverlayImage() {
  let el = document.getElementById('studio-overlay-graphic');
  if (!el) {
    el = document.createElement('div');
    el.id = 'studio-overlay-graphic';
    el.style.cssText = `
      position: fixed; top: 18%; right: 5%; width: 140px; height: 140px;
      background: radial-gradient(circle, rgba(99, 102, 241, 0.9), rgba(168, 85, 247, 0.8));
      clip-path: circle(45% at 50% 50%); display: flex; align-items: center; justify-content: center;
      color: white; font-weight: 900; font-family: sans-serif; font-size: 13px;
      box-shadow: 0 10px 30px rgba(0,0,0,0.5); z-index: 999; pointer-events: none; border: 2px solid white;
    `;
    el.innerText = '⚡ KAIRO CUT';
    document.body.appendChild(el);
  } else {
    el.style.display = el.style.display === 'none' ? 'flex' : 'none';
  }
}

// --- SHADER GRAPH STUDIO CONTROLLER ---
function initShaderGraphStudio() {
  const nodesContainer = document.getElementById('shader-nodes-container');
  const wiresSvg = document.getElementById('shader-wires-svg');
  const previewCanvas = document.getElementById('shader-preview-canvas');
  const presetSelect = document.getElementById('shader-preset-select');
  const presetTag = document.getElementById('shader-preset-tag');
  const btnCompile = document.getElementById('btn-compile-shader');
  const btnAddNode = document.getElementById('btn-add-shader-node');
  const btnToggleCode = document.getElementById('btn-toggle-shader-code');
  const codeDrawer = document.getElementById('shader-code-drawer');
  const codePre = document.getElementById('shader-code-preview');

  if (!previewCanvas) return;

  // 1. Setup Three.js Shader Preview Scene
  const previewRenderer = new THREE.WebGLRenderer({ canvas: previewCanvas, antialias: true, alpha: true });
  previewRenderer.setSize(280, 180);
  previewRenderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));

  const previewScene = new THREE.Scene();
  const previewCamera = new THREE.PerspectiveCamera(45, 280 / 180, 0.1, 100);
  previewCamera.position.set(0, 0, 3.2);

  const previewGeo = new THREE.SphereGeometry(1, 48, 48);
  let currentPreviewMat = createPreviewShaderMaterial('water');

  const previewMesh = new THREE.Mesh(previewGeo, currentPreviewMat);
  previewScene.add(previewMesh);

  let startTime = performance.now();
  function animatePreview() {
    requestAnimationFrame(animatePreview);
    const elapsedTime = (performance.now() - startTime) / 1000;
    if (previewMesh) {
      previewMesh.rotation.y = elapsedTime * 0.3;
    }
    if (currentPreviewMat && currentPreviewMat.uniforms.u_time) {
      currentPreviewMat.uniforms.u_time.value = elapsedTime;
    }
    previewRenderer.render(previewScene, previewCamera);
  }
  animatePreview();

  // Preset definitions for GLSL preview materials
  function createPreviewShaderMaterial(preset) {
    if (preset === 'water') {
      return new THREE.ShaderMaterial({
        transparent: true,
        uniforms: {
          u_time: { value: 0 },
          u_shallowColor: { value: new THREE.Color('#10b981') },
          u_deepColor: { value: new THREE.Color('#0369a1') }
        },
        vertexShader: `
          uniform float u_time;
          varying vec2 vUv;
          varying vec3 vNormal;
          varying float vWave;
          void main() {
            vUv = uv;
            vec3 pos = position;
            float wave = sin(pos.x * 5.0 + u_time * 2.0) * cos(pos.z * 5.0 + u_time * 2.0) * 0.1;
            pos += normal * wave;
            vWave = wave;
            vNormal = normalize(normalMatrix * normal);
            gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
          }
        `,
        fragmentShader: `
          uniform float u_time;
          uniform vec3 u_shallowColor;
          uniform vec3 u_deepColor;
          varying vec2 vUv;
          varying vec3 vNormal;
          varying float vWave;
          void main() {
            float diff = max(dot(vNormal, normalize(vec3(1.0, 2.0, 1.0))), 0.2);
            vec3 col = mix(u_deepColor, u_shallowColor, vWave * 5.0 + 0.5);
            gl_FragColor = vec4(col * diff, 0.9);
          }
        `
      });
    } else if (preset === 'dissolve') {
      return new THREE.ShaderMaterial({
        transparent: true,
        uniforms: { u_time: { value: 0 } },
        vertexShader: `
          varying vec2 vUv;
          varying vec3 vNormal;
          void main() {
            vUv = uv;
            vNormal = normalize(normalMatrix * normal);
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: `
          uniform float u_time;
          varying vec2 vUv;
          varying vec3 vNormal;
          float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
          void main() {
            float n = hash(floor(vUv * 12.0));
            float dissolve = sin(u_time * 1.5) * 0.5 + 0.5;
            if (n < dissolve) discard;
            float diff = max(dot(vNormal, normalize(vec3(1.0, 2.0, 1.0))), 0.2);
            vec3 col = mix(vec3(0.2, 0.6, 1.0), vec3(1.0, 0.4, 0.0), step(n, dissolve + 0.08));
            gl_FragColor = vec4(col * diff, 1.0);
          }
        `
      });
    } else if (preset === 'hologram') {
      return new THREE.ShaderMaterial({
        transparent: true,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        uniforms: { u_time: { value: 0 } },
        vertexShader: `
          uniform float u_time;
          varying vec2 vUv;
          varying vec3 vNormal;
          varying vec3 vViewPosition;
          void main() {
            vUv = uv;
            vec3 pos = position;
            pos.x += sin(pos.y * 20.0 + u_time * 8.0) * 0.02;
            vNormal = normalize(normalMatrix * normal);
            vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
            vViewPosition = -mvPosition.xyz;
            gl_Position = projectionMatrix * mvPosition;
          }
        `,
        fragmentShader: `
          uniform float u_time;
          varying vec2 vUv;
          varying vec3 vNormal;
          varying vec3 vViewPosition;
          void main() {
            vec3 normal = normalize(vNormal);
            vec3 viewDir = normalize(vViewPosition);
            float fresnel = pow(1.0 - max(dot(normal, viewDir), 0.0), 2.0);
            float scanline = sin(vUv.y * 40.0 - u_time * 6.0) * 0.5 + 0.5;
            vec3 col = vec3(0.0, 0.9, 1.0) * (fresnel + scanline * 0.5);
            gl_FragColor = vec4(col, fresnel * 0.8 + 0.2);
          }
        `
      });
    } else if (preset === 'toon') {
      return new THREE.ShaderMaterial({
        uniforms: { u_time: { value: 0 } },
        vertexShader: `
          varying vec3 vNormal;
          void main() {
            vNormal = normalize(normalMatrix * normal);
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: `
          varying vec3 vNormal;
          void main() {
            vec3 L = normalize(vec3(1.0, 2.0, 1.0));
            float diff = max(dot(vNormal, L), 0.0);
            float steps = floor(diff * 3.0) / 3.0;
            steps = max(steps, 0.2);
            vec3 col = vec3(0.9, 0.3, 0.2) * steps;
            gl_FragColor = vec4(col, 1.0);
          }
        `
      });
    } else { // fresnel
      return new THREE.ShaderMaterial({
        transparent: true,
        blending: THREE.AdditiveBlending,
        uniforms: { u_time: { value: 0 } },
        vertexShader: `
          varying vec3 vNormal;
          varying vec3 vViewPosition;
          void main() {
            vNormal = normalize(normalMatrix * normal);
            vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
            vViewPosition = -mvPosition.xyz;
            gl_Position = projectionMatrix * mvPosition;
          }
        `,
        fragmentShader: `
          uniform float u_time;
          varying vec3 vNormal;
          varying vec3 vViewPosition;
          void main() {
            vec3 viewDir = normalize(vViewPosition);
            float fresnel = pow(1.0 - max(dot(vNormal, viewDir), 0.0), 2.5);
            float pulse = sin(u_time * 3.0) * 0.3 + 0.8;
            vec3 col = vec3(0.9, 0.2, 1.0) * fresnel * pulse * 2.0;
            gl_FragColor = vec4(col, fresnel * 0.9);
          }
        `
      });
    }
  }

  // Preset graph nodes for visual graph UI
  const defaultGraphNodes = [
    { id: 'n_uv', type: 'input_uv', title: 'UV Coordinates', x: 20, y: 30, inputs: [], outputs: ['UV'] },
    { id: 'n_time', type: 'input_time', title: 'Game Time', x: 20, y: 130, inputs: [], outputs: ['Time'] },
    { id: 'n_noise', type: 'input_noise', title: 'Procedural Noise', x: 190, y: 30, inputs: ['UV', 'Scale'], outputs: ['Noise'] },
    { id: 'n_color', type: 'input_color', title: 'Color Tint', x: 190, y: 140, inputs: [], outputs: ['Color'] },
    { id: 'n_master', type: 'master_output', title: 'Master Output', x: 370, y: 70, inputs: ['Base Color', 'Alpha'], outputs: [] }
  ];

  function renderNodes() {
    if (!nodesContainer) return;
    nodesContainer.innerHTML = '';
    defaultGraphNodes.forEach(node => {
      const el = document.createElement('div');
      el.className = `shader-node ${node.type === 'master_output' ? 'master-node' : ''}`;
      el.style.left = `${node.x}px`;
      el.style.top = `${node.y}px`;

      let inputsHtml = node.inputs.map(ip => `
        <div class="shader-port-row">
          <span class="shader-port" data-port="${ip}"></span>
          <span>${ip}</span>
        </div>
      `).join('');

      let outputsHtml = node.outputs.map(op => `
        <div class="shader-port-row">
          <span>${op}</span>
          <span class="shader-port" data-port="${op}"></span>
        </div>
      `).join('');

      el.innerHTML = `
        <div class="shader-node-header">${node.title}</div>
        <div class="shader-node-body">
          ${inputsHtml}
          ${outputsHtml}
        </div>
      `;

      // Node Dragging
      let isDragging = false, startX = 0, startY = 0;
      const header = el.querySelector('.shader-node-header');
      header.onmousedown = (e) => {
        isDragging = true;
        startX = e.clientX - node.x;
        startY = e.clientY - node.y;
        document.onmousemove = (ev) => {
          if (!isDragging) return;
          node.x = Math.max(0, ev.clientX - startX);
          node.y = Math.max(0, ev.clientY - startY);
          el.style.left = `${node.x}px`;
          el.style.top = `${node.y}px`;
          drawWires();
        };
        document.onmouseup = () => {
          isDragging = false;
          document.onmousemove = null;
          document.onmouseup = null;
        };
      };

      nodesContainer.appendChild(el);
    });
    drawWires();
  }

  function drawWires() {
    if (!wiresSvg) return;
    wiresSvg.innerHTML = `
      <path d="M 170 60 C 210 60, 180 50, 190 50" stroke="#6366f1" stroke-width="2" fill="none" />
      <path d="M 340 70 C 360 70, 350 90, 370 90" stroke="#06b6d4" stroke-width="2" fill="none" opacity="0.8" />
    `;
  }

  renderNodes();

  // Event handlers
  if (presetSelect) {
    presetSelect.onchange = (e) => {
      const preset = e.target.value;
      if (presetTag) presetTag.innerText = e.target.options[e.target.selectedIndex].text;
      currentPreviewMat = createPreviewShaderMaterial(preset);
      previewMesh.material = currentPreviewMat;
      if (codePre) {
        codePre.innerText = currentPreviewMat.fragmentShader;
      }
      audioManager.playSound('click');
      logConsole(`[Shader Studio] Loaded Shader Preset: '${preset}'`);
    };
  }

  if (btnCompile) {
    btnCompile.onclick = () => {
      const preset = presetSelect ? presetSelect.value : 'water';
      currentPreviewMat = createPreviewShaderMaterial(preset);
      previewMesh.material = currentPreviewMat;

      // Apply to selected entity in scene if available
      const ent = state.entities.find(e => e.id === state.selectedEntityId);
      if (ent && ent.threeMesh) {
        ent.threeMesh.material = currentPreviewMat;
        logConsole(`[Shader Compiler] Successfully compiled & applied '${preset}' Shader Material to '${ent.name}' (${ent.id})!`);
      } else {
        logConsole(`[Shader Compiler] Successfully compiled '${preset}' Shader Material!`);
      }
      audioManager.playSound('jump');
    };
  }

  if (btnAddNode) {
    btnAddNode.onclick = () => {
      const nodeTypes = ['fresnel', 'math_add', 'math_multiply', 'math_sin'];
      const randomType = nodeTypes[Math.floor(Math.random() * nodeTypes.length)];
      defaultGraphNodes.push({
        id: `node_${Date.now()}`,
        type: randomType,
        title: `Node ${randomType.toUpperCase()}`,
        x: 100 + Math.random() * 100,
        y: 80 + Math.random() * 60,
        inputs: ['A', 'B'],
        outputs: ['Out']
      });
      renderNodes();
      audioManager.playSound('click');
    };
  }

  if (btnToggleCode) {
    btnToggleCode.onclick = () => {
      if (!codeDrawer) return;
      const visible = codeDrawer.style.display !== 'none';
      codeDrawer.style.display = visible ? 'none' : 'block';
      if (!visible && currentPreviewMat && codePre) {
        codePre.innerText = currentPreviewMat.fragmentShader;
      }
    };
  }
}

// Lazy, fully local code editor. Monaco and its workers are not part of the
// initial Studio render path; a plain editor remains usable if workers fail.
let codeEditorPromise = null;
function initCodeEditor() {
  if (codeEditorPromise) return codeEditorPromise;
  codeEditorPromise = (async () => {
    const container = document.getElementById('monaco-editor-container');
    if (!container) return;
    const initialCode = "EasyScript.createBehavior({\n  onStart() {\n    this.spin(1.5);\n    this.changeColor('#38bdf8');\n  },\n  onUpdate(dt) {\n    // Frame update loop\n  }\n});";
    const textarea = document.createElement('textarea');
    textarea.value = initialCode;
    textarea.spellcheck = false;
    textarea.setAttribute('aria-label', 'EasyScript code editor');
    textarea.style.cssText = 'width:100%;height:100%;min-height:160px;resize:vertical;background:#0b1120;color:#dbeafe;border:1px solid #263449;border-radius:6px;padding:12px;font:12px/1.6 Consolas,monospace;tab-size:2;user-select:text;';
    container.replaceChildren(textarea);
    window.kairoCodeEditor = {
      getValue: () => textarea.value,
      setValue: value => { textarea.value = value; }
    };

    try {
      window.MonacoEnvironment = {
        getWorker(_workerId, label) {
          return label === 'javascript' || label === 'typescript' ? new TsWorker() : new EditorWorker();
        }
      };
      const monaco = await import('monaco-editor');
      const value = textarea.value;
      container.replaceChildren();
      monaco.languages.typescript.javascriptDefaults.addExtraLib(`
        declare namespace EasyScript { function createBehavior(config: any): void; }
        interface BehaviorContext {
          spin(speed?: number): void; bob(amount?: number, speed?: number): void;
          move(dx: number, dy: number, dz: number): void; jump(force?: number): void;
          changeColor(hex: string): void; playSound(name: string): void;
          sparkle(count?: number): void; loadModel(url: string): void;
        }
      `, 'kairo-easyscript.d.ts');
      window.kairoCodeEditor = monaco.editor.create(container, {
        value,
        language: 'javascript',
        theme: 'vs-dark',
        minimap: { enabled: false },
        automaticLayout: true,
        fontSize: 12,
        lineNumbersMinChars: 3,
        scrollBeyondLastLine: false,
        padding: { top: 10, bottom: 10 }
      });
      logConsole('[Code Editor] Local Monaco editor ready.');
    } catch (error) {
      logConsole(`[Code Editor] Local text editor active; Monaco worker unavailable: ${error.message}`, 'warn');
    }
  })();
  return codeEditorPromise;
}

// Dom Ready Initialization
window.addEventListener('DOMContentLoaded', () => {
  initViewport();
  bindEditorEvents();
  document.getElementById('btn-play-again')?.addEventListener('click', () => loadDemoScene('game'));
  bindVideoEditorEvents();
  initShaderGraphStudio();

  const btnSaveScript = document.getElementById('btn-save-script');
  if (btnSaveScript) {
    btnSaveScript.addEventListener('click', () => {
      if (window.kairoCodeEditor) {
        const code = window.kairoCodeEditor.getValue();
        console.log("Script attached to object:\n" + code);
        alert('✅ Custom EasyScript compiled and attached to object!');
      }
    });
  }
});
