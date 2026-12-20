import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { clone as cloneSkeleton } from 'three/examples/jsm/utils/SkeletonUtils.js';

// Extend window object for Go WASM Kairo API
declare global {
  interface Window {
    Go: any;
    kairo: {
      update: (dt: number, dirX: number, dirZ: number, run: boolean) => void;
      getEntities: () => string;
      getScore: () => number;
      reset: () => void;
    };
  }
}

// Entity Types from Go
type EntityType = 'player' | 'tree' | 'avocado';
interface GoEntity {
  id: number;
  type: EntityType;
  x: number;
  y: number;
  z: number;
  rotY: number;
  speed: number;
  active: boolean;
}

const scoreElement = document.getElementById('score')!;
const loadingElement = document.getElementById('loading')!;
const uiElement = document.getElementById('ui')!;

// Load WASM
const go = new window.Go();
WebAssembly.instantiateStreaming(fetch((import.meta as any).env.BASE_URL + 'wasm/go-fox.wasm'), go.importObject).then((result) => {
  go.run(result.instance);
  loadingElement.style.display = 'none';
  uiElement.style.display = 'block';
  initThreeJS();
}).catch(error => {
  console.error('Failed to start Go Fox:', error);
  loadingElement.textContent = `Go Fox could not start: ${error.message}`;
  loadingElement.style.display = 'block';
});

// Scene setup
let scene: THREE.Scene, camera: THREE.PerspectiveCamera, renderer: THREE.WebGLRenderer, controls: OrbitControls;
let mixer: THREE.AnimationMixer | null = null;
let walkAction: THREE.AnimationAction | null = null;
let runAction: THREE.AnimationAction | null = null;
let idleAction: THREE.AnimationAction | null = null;
let currentAction: THREE.AnimationAction | null = null;

// Map Go IDs to Three.js Objects
const objectMap = new Map<number, THREE.Object3D>();

function initThreeJS() {
  scene = new THREE.Scene();
  scene.background = new THREE.Color(0x87ceeb);
  scene.fog = new THREE.Fog(0x87ceeb, 18, 65);

  camera = new THREE.PerspectiveCamera(55, window.innerWidth / window.innerHeight, 0.1, 100);
  // Go spawns trees at radius >= 5. Keep the initial boom inside that clearing
  // so a trunk cannot spawn between the lens and the player.
  camera.position.set(3, 3.2, 3);

  renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' });
  const isMobileDevice = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
  const maxPixelRatio = isMobileDevice ? 1.5 : 2;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, maxPixelRatio));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  document.body.appendChild(renderer.domElement);

  controls = new OrbitControls(camera, renderer.domElement);
  controls.target.set(0, 0.8, 0);
  controls.enableDamping = true;
  controls.enablePan = false;
  controls.minDistance = 2.8;
  controls.maxDistance = 12;
  controls.maxPolarAngle = Math.PI / 2 - 0.05;
  controls.update();

  // Lighting
  scene.add(new THREE.AmbientLight(0xffffff, 1.2));
  const dirLight = new THREE.DirectionalLight(0xffffff, 3.0);
  dirLight.position.set(-10, 20, -10);
  dirLight.castShadow = true;
  dirLight.shadow.mapSize.width = 2048;
  dirLight.shadow.mapSize.height = 2048;
  dirLight.shadow.camera.near = 0.5;
  dirLight.shadow.camera.far = 50;
  dirLight.shadow.camera.left = -20;
  dirLight.shadow.camera.right = 20;
  dirLight.shadow.camera.top = 20;
  dirLight.shadow.camera.bottom = -20;
  scene.add(dirLight);

  // Environment
  const floorGeo = new THREE.PlaneGeometry(100, 100);
  const floorMat = new THREE.MeshStandardMaterial({ color: 0x4a7c59, roughness: 0.9 });
  const floor = new THREE.Mesh(floorGeo, floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);

  // Prefabs
  const treeGeo = new THREE.ConeGeometry(1, 3, 8);
  const treeMat = new THREE.MeshStandardMaterial({ color: 0x2d4c1e });
  const trunkGeo = new THREE.CylinderGeometry(0.2, 0.2, 1);
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x5c4033 });

  const treeEntities: GoEntity[] = JSON.parse(window.kairo.getEntities()).filter((ent: GoEntity) => ent.type === 'tree');
  const leafInstances = new THREE.InstancedMesh(treeGeo, treeMat, treeEntities.length);
  const trunkInstances = new THREE.InstancedMesh(trunkGeo, trunkMat, treeEntities.length);
  leafInstances.castShadow = true;
  leafInstances.receiveShadow = true;
  trunkInstances.castShadow = true;
  trunkInstances.receiveShadow = true;
  const treeMatrix = new THREE.Matrix4();
  const treeQuaternion = new THREE.Quaternion();
  const treeScale = new THREE.Vector3(1, 1, 1);
  treeEntities.forEach((ent, index) => {
    treeQuaternion.setFromEuler(new THREE.Euler(0, ent.rotY, 0));
    treeMatrix.compose(new THREE.Vector3(ent.x, ent.y + 2, ent.z), treeQuaternion, treeScale);
    leafInstances.setMatrixAt(index, treeMatrix);
    treeMatrix.compose(new THREE.Vector3(ent.x, ent.y + 0.5, ent.z), treeQuaternion, treeScale);
    trunkInstances.setMatrixAt(index, treeMatrix);
  });
  leafInstances.instanceMatrix.needsUpdate = true;
  trunkInstances.instanceMatrix.needsUpdate = true;
  scene.add(leafInstances, trunkInstances);

  const gltfLoader = new GLTFLoader();
  const baseUrl = (import.meta as any).env.BASE_URL;
  Promise.all([
    gltfLoader.loadAsync(baseUrl + 'models/Fox.glb'),
    gltfLoader.loadAsync(baseUrl + 'models/Avocado.glb')
  ]).then(([foxGltf, avocadoGltf]) => {
    const foxTemplate = foxGltf.scene;
    foxTemplate.scale.setScalar(0.022);
    foxTemplate.traverse(child => {
      if ((child as THREE.Mesh).isMesh) {
        child.castShadow = true;
        child.receiveShadow = true;
      }
    });
    const avocadoTemplate = avocadoGltf.scene;
    avocadoTemplate.scale.setScalar(10);
    avocadoTemplate.traverse(child => {
      if ((child as THREE.Mesh).isMesh) {
        child.castShadow = true;
        child.receiveShadow = true;
      }
    });
    spawnEntitiesFromGo(foxTemplate, foxGltf.animations, avocadoTemplate);
    startGameLoop();
  }).catch(error => {
    console.error('Failed to load Go Fox models:', error);
    loadingElement.textContent = `Go Fox models could not load: ${error.message}`;
    loadingElement.style.display = 'block';
  });
}

function spawnEntitiesFromGo(foxTemplate: THREE.Group, animations: THREE.AnimationClip[], avocadoTemplate: THREE.Group) {
  const entities: GoEntity[] = JSON.parse(window.kairo.getEntities());
  
  for (const ent of entities) {
    let obj: THREE.Object3D;
    
    if (ent.type === 'player') {
      // Object3D.clone() shares a SkinnedMesh's original skeleton. SkeletonUtils
      // clones the bone hierarchy and rebinds it to the cloned mesh.
      obj = cloneSkeleton(foxTemplate);
      mixer = new THREE.AnimationMixer(obj);
      idleAction = mixer.clipAction(animations[0]);
      walkAction = mixer.clipAction(animations[1]);
      runAction = mixer.clipAction(animations[2]);
      currentAction = idleAction;
      currentAction.play();
    } else if (ent.type === 'tree') {
      continue;
    } else {
      obj = avocadoTemplate.clone();
    }
    
    obj.position.set(ent.x, ent.y, ent.z);
    obj.rotation.y = ent.rotY;
    scene.add(obj);
    objectMap.set(ent.id, obj);
  }
}

// Input Handling
const keys = { w: false, a: false, s: false, d: false, shift: false };
window.addEventListener('keydown', (e) => { if (e.key.toLowerCase() in keys) keys[e.key.toLowerCase() as keyof typeof keys] = true; });
window.addEventListener('keyup', (e) => { if (e.key.toLowerCase() in keys) keys[e.key.toLowerCase() as keyof typeof keys] = false; });

let joystickActive = false;
let joystickVector = new THREE.Vector2(0, 0);

const joystickZone = document.getElementById('joystick-zone');
const joystickKnob = document.getElementById('joystick-knob');
const sprintBtn = document.getElementById('sprint-btn');

if (joystickZone && joystickKnob) {
  let stickCenter = { x: 0, y: 0 };
  let maxRadius = 60;
  const onTouchMove = (e: TouchEvent) => {
    e.preventDefault();
    if (!joystickActive) return;
    const touch = Array.from(e.touches).find(t => t.target === joystickZone || t.target === joystickKnob);
    if (!touch) return;
    let dx = touch.clientX - stickCenter.x;
    let dy = touch.clientY - stickCenter.y;
    const dist = Math.sqrt(dx * dx + dy * dy);
    if (dist > maxRadius) { dx = (dx / dist) * maxRadius; dy = (dy / dist) * maxRadius; }
    joystickKnob.style.transform = `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px))`;
    joystickVector.set(dx / maxRadius, dy / maxRadius);
  };
  joystickZone.addEventListener('touchstart', (e) => {
    e.preventDefault();
    joystickActive = true;
    const rect = joystickZone.getBoundingClientRect();
    stickCenter = { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
    onTouchMove(e);
  }, { passive: false });
  joystickZone.addEventListener('touchmove', onTouchMove, { passive: false });
  const resetJoystick = () => { joystickActive = false; joystickVector.set(0, 0); joystickKnob.style.transform = `translate(-50%, -50%)`; };
  joystickZone.addEventListener('touchend', resetJoystick);
  joystickZone.addEventListener('touchcancel', resetJoystick);
}

if (sprintBtn) {
  sprintBtn.addEventListener('touchstart', (e) => { e.preventDefault(); keys.shift = true; }, { passive: false });
  sprintBtn.addEventListener('touchend', (e) => { e.preventDefault(); keys.shift = false; }, { passive: false });
  sprintBtn.addEventListener('touchcancel', (e) => { e.preventDefault(); keys.shift = false; }, { passive: false });
}

function fadeToAction(newAction: THREE.AnimationAction, duration: number) {
  if (currentAction !== newAction && newAction) {
    const prevAction = currentAction;
    currentAction = newAction;
    if (prevAction) prevAction.fadeOut(duration);
    currentAction.reset().fadeIn(duration).play();
  }
}

function startGameLoop() {
  const fixedDelta = 1 / 60;
  const maxFrameDelta = 0.05;
  let accumulator = 0;
  let lastTime = performance.now() / 1000;
  let previousEntities: GoEntity[] = JSON.parse(window.kairo.getEntities());
  let currentEntities: GoEntity[] = previousEntities.map((ent) => ({ ...ent }));
  const previousById = new Map<number, GoEntity>();
  const currentById = new Map<number, GoEntity>();
  const idealTarget = new THREE.Vector3();
  const targetDiff = new THREE.Vector3();

  function readInputDirection() {
    const cameraDirection = new THREE.Vector3();
    camera.getWorldDirection(cameraDirection);
    cameraDirection.y = 0;
    cameraDirection.normalize();
    const cameraRight = new THREE.Vector3().crossVectors(cameraDirection, new THREE.Vector3(0, 1, 0)).normalize();
    const inputDir = new THREE.Vector3();

    if (joystickActive) {
      inputDir.addScaledVector(cameraDirection, -joystickVector.y);
      inputDir.addScaledVector(cameraRight, joystickVector.x);
    } else {
      if (keys.w) inputDir.add(cameraDirection);
      if (keys.s) inputDir.sub(cameraDirection);
      if (keys.a) inputDir.sub(cameraRight);
      if (keys.d) inputDir.add(cameraRight);
    }

    return { dirX: inputDir.x, dirZ: inputDir.z };
  }

  function animate() {
    requestAnimationFrame(animate);
    const now = performance.now() / 1000;
    const frameDelta = Math.min(now - lastTime, maxFrameDelta);
    lastTime = now;
    accumulator += frameDelta;

    while (accumulator >= fixedDelta) {
      previousEntities = currentEntities.map((ent) => ({ ...ent }));
      const { dirX, dirZ } = readInputDirection();
      window.kairo.update(fixedDelta, dirX, dirZ, keys.shift);
      currentEntities = JSON.parse(window.kairo.getEntities());
      accumulator -= fixedDelta;
    }

    previousById.clear();
    currentById.clear();
    previousEntities.forEach((ent) => previousById.set(ent.id, ent));
    currentEntities.forEach((ent) => currentById.set(ent.id, ent));

    const alpha = accumulator / fixedDelta;
    let playerObj: THREE.Object3D | null = null;
    let currentSpeed = 0;

    for (const ent of currentEntities) {
      const obj = objectMap.get(ent.id);
      if (!obj) continue;
      const prev = previousById.get(ent.id) ?? ent;

      obj.visible = ent.active;
      if (ent.active) {
        obj.position.set(
          THREE.MathUtils.lerp(prev.x, ent.x, alpha),
          THREE.MathUtils.lerp(prev.y, ent.y, alpha),
          THREE.MathUtils.lerp(prev.z, ent.z, alpha)
        );
        obj.rotation.y = prev.rotY + Math.atan2(Math.sin(ent.rotY - prev.rotY), Math.cos(ent.rotY - prev.rotY)) * alpha;
      }

      if (ent.type === 'player') {
        playerObj = obj;
        currentSpeed = THREE.MathUtils.lerp(prev.speed, ent.speed, alpha);
      }
    }

    scoreElement.innerText = window.kairo.getScore().toString();

    if (playerObj && mixer) {
      if (currentSpeed > 0.1) {
        if (currentSpeed > 4.5 && runAction) fadeToAction(runAction, 0.2);
        else if (walkAction) fadeToAction(walkAction, 0.2);
      } else if (idleAction) fadeToAction(idleAction, 0.2);
      mixer.update(frameDelta);

      idealTarget.set(playerObj.position.x, playerObj.position.y + 0.8, playerObj.position.z);
      targetDiff.copy(idealTarget).sub(controls.target);
      controls.target.copy(idealTarget);
      camera.position.add(targetDiff);
    }

    controls.update();
    renderer.render(scene, camera);
  }

  animate();
}

window.addEventListener('resize', () => {
  if (camera && renderer) {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    const isMobileDevice = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
    const maxPixelRatio = isMobileDevice ? 1.5 : 2;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, maxPixelRatio));
    renderer.setSize(window.innerWidth, window.innerHeight);
  }
});
