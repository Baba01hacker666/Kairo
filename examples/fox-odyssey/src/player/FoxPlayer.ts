import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { AnimationStateMachine } from '@kairo/animation';
import { ParticleSystem } from '@kairo/renderer';
import { GameState } from '../state.ts';
import { ForestAudio } from '../audio/ForestAudio.ts';

/** Fresh-game spawn: outside the shrine dais, with a clear view of the great tree. */
export const FOX_SPAWN: readonly [number, number, number] = [6, 1, 18];

export class FoxPlayer {
  public position: THREE.Vector3 = new THREE.Vector3(...FOX_SPAWN);
  public velocity: THREE.Vector3 = new THREE.Vector3(0, 0, 0);
  // Opening three-quarter hero pose; the first movement input turns the Fox
  // toward the camera-relative travel direction.
  public rotationY: number = 0.35;
  public isGrounded: boolean = true;
  public airJumpsLeft: number = 1;
  public isPouncing: boolean = false;
  public invulnerabilityTimer: number = 0;
  private _goldenHitToggle: boolean = false;

  public container: THREE.Group;
  private loadedModel: THREE.Object3D | null = null;
  private fallbackGroup: THREE.Group;
  private animStateMachine: AnimationStateMachine | null = null;

  public walkSpeed: number = 7.5;
  public pounceSpeed: number = 13.5;
  public jumpForce: number = 11.5;

  private barkTimer: number = 0;
  private footstepTimer: number = 0;
  private pounceCooldown: number = 0;
  private spiritCallCooldown: number = 0;
  private auraRing: THREE.Mesh;
  private auraMaterial: THREE.MeshBasicMaterial;
  private contactShadow: THREE.Mesh;
  private contactShadowMaterial: THREE.MeshBasicMaterial;

  private dustParticles: ParticleSystem;
  private sparkleParticles: ParticleSystem;
  private audio: ForestAudio;

  constructor(scene: THREE.Scene, dustParticles: ParticleSystem, sparkleParticles: ParticleSystem, audio: ForestAudio) {
    this.dustParticles = dustParticles;
    this.sparkleParticles = sparkleParticles;
    this.audio = audio;

    this.container = new THREE.Group();
    this.container.position.copy(this.position);
    scene.add(this.container);

    // A terrain-bound contact shadow keeps the fox grounded on mobile, where
    // dynamic shadow maps are disabled, and softens landings on desktop.
    const shadowCanvas = document.createElement('canvas');
    shadowCanvas.width = 128;
    shadowCanvas.height = 128;
    const shadowContext = shadowCanvas.getContext('2d')!;
    const gradient = shadowContext.createRadialGradient(64, 64, 4, 64, 64, 62);
    gradient.addColorStop(0, 'rgba(0, 0, 0, 0.72)');
    gradient.addColorStop(0.45, 'rgba(0, 0, 0, 0.38)');
    gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
    shadowContext.fillStyle = gradient;
    shadowContext.fillRect(0, 0, 128, 128);
    const shadowTexture = new THREE.CanvasTexture(shadowCanvas);
    this.contactShadowMaterial = new THREE.MeshBasicMaterial({
      map: shadowTexture,
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
      toneMapped: false
    });
    this.contactShadow = new THREE.Mesh(
      new THREE.PlaneGeometry(1.9, 1.9),
      this.contactShadowMaterial
    );
    this.contactShadow.rotation.x = -Math.PI / 2;
    this.contactShadow.position.set(this.position.x, 0.035, this.position.z);
    this.contactShadow.renderOrder = 2;
    scene.add(this.contactShadow);

    // 1. Stylized Procedural Fallback Mesh
    this.fallbackGroup = this.createFallbackFox();
    this.container.add(this.fallbackGroup);

    // 2. Spirit Call Aura Wave
    const auraGeo = new THREE.RingGeometry(0.2, 0.5, 32);
    this.auraMaterial = new THREE.MeshBasicMaterial({
      color: 0xfbbf24,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.0
    });
    this.auraRing = new THREE.Mesh(auraGeo, this.auraMaterial);
    this.auraRing.rotation.x = -Math.PI / 2;
    this.auraRing.position.y = 0.05;
    this.container.add(this.auraRing);

    // 3. Load GLTF Fox Model
    this.loadFoxModel();
  }

  private createFallbackFox(): THREE.Group {
    const group = new THREE.Group();
    const bodyMat = new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.65 });
    const chestMat = new THREE.MeshStandardMaterial({ color: 0xffedd5, roughness: 0.7 });

    const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.3, 0.7, 4, 8), bodyMat);
    body.rotation.x = Math.PI / 2;
    body.position.y = 0.5;
    group.add(body);

    const head = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.55, 6), bodyMat);
    head.rotation.x = Math.PI / 2;
    head.position.set(0, 0.65, 0.55);
    group.add(head);

    const snout = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 8), chestMat);
    snout.position.set(0, 0.62, 0.85);
    group.add(snout);

    const chest = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 8), chestMat);
    chest.scale.set(0.9, 1.2, 0.5);
    chest.position.set(0, 0.52, 0.35);
    group.add(chest);

    const tail = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.85, 8), bodyMat);
    tail.rotation.x = -Math.PI / 3;
    tail.position.set(0, 0.65, -0.6);
    group.add(tail);

    return group;
  }

  private loadFoxModel() {
    const loader = new GLTFLoader();
    // Vite's base URL works for nested deployments as well as the dev server.
    const candidateUrls = [`${(import.meta as any).env.BASE_URL}models/Fox.glb`];

    const tryLoad = (index: number) => {
      if (index >= candidateUrls.length) {
        console.warn('Fallback procedural fox mesh active.');
        return;
      }
      const url = candidateUrls[index];
      loader.load(
        url,
        gltf => {
          this.container.remove(this.fallbackGroup);
          const model = gltf.scene;
          model.scale.set(0.022, 0.022, 0.022);
          model.rotation.y = 0; // Model faces forward (+Z in local coords)
          model.traverse(child => {
            if (child instanceof THREE.Mesh) {
              child.castShadow = true;
              child.receiveShadow = true;
            }
          });

          this.container.add(model);
          this.loadedModel = model;

          if (GameState.instance.isGoldenForm) {
            this.setGoldenAura();
          }

          if (gltf.animations && gltf.animations.length >= 3) {
            this.animStateMachine = new AnimationStateMachine(model);
            this.animStateMachine.registerState('Idle', gltf.animations[0], { fadeDuration: 0.2 });
            this.animStateMachine.registerState('Walk', gltf.animations[1], { fadeDuration: 0.15 });
            this.animStateMachine.registerState('Run', gltf.animations[2], { fadeDuration: 0.15 });
            this.animStateMachine.setState('Idle');
          }
        },
        undefined,
        () => {
          tryLoad(index + 1);
        }
      );
    };

    tryLoad(0);
  }

  public get pounceCooldownRemaining(): number { return this.pounceCooldown; }
  public get spiritCallCooldownRemaining(): number { return this.spiritCallCooldown; }

  public jump(): boolean {
    const isGolden = GameState.instance.isGoldenForm;
    const force = isGolden ? this.jumpForce * 1.25 : this.jumpForce;

    if (this.isGrounded) {
      this.velocity.y = force;
      this.isGrounded = false;
      this.airJumpsLeft = isGolden ? 2 : 1; // Triple jump in Golden form
      this.dustParticles.emitBurst(this.position, 'dust_footstep', 15);
      this.audio.playSound('jump');
      return true;
    } else if (this.airJumpsLeft > 0) {
      this.velocity.y = force * 0.95;
      this.airJumpsLeft--;
      this.sparkleParticles.emitBurst(this.position, 'sparkle', isGolden ? 40 : 25);
      this.audio.playSound('teleport');
      return true;
    }
    return false;
  }

  public pounce(): boolean {
    const state = GameState.instance;
    if (this.pounceCooldown > 0 || (!state.isGoldenForm && state.stamina <= 5)) return false;
    this.pounceCooldown = 0.45;
    this.isPouncing = true;
    if (!state.isGoldenForm) state.stamina = Math.max(0, state.stamina - 10);
    this.audio.playSound('push');
    this.dustParticles.emitBurst(this.position, 'dust_footstep', 20);
    return true;
  }

  public spiritBark(): boolean {
    if (this.spiritCallCooldown > 0) return false;
    this.spiritCallCooldown = 1.25;
    this.barkTimer = 1.0;
    this.audio.playSound('fanfare');
    this.sparkleParticles.emitBurst(
      this.position,
      'sparkle',
      GameState.instance.isGoldenForm ? 65 : 40
    );
    return true;
  }

  public takeDamage(knockbackDir?: THREE.Vector3) {
    if (this.invulnerabilityTimer > 0) return;
    if (GameState.instance.isGoldenForm) {
      // Golden form resists damage (blocks every other hit) instead of
      // granting total invulnerability.
      this._goldenHitToggle = !this._goldenHitToggle;
      if (this._goldenHitToggle) {
        this.sparkleParticles.emitBurst(this.position, 'sparkle', 12);
        return;
      }
    }
    this.invulnerabilityTimer = 1.2;
    this.audio.playSound('push');
    this.dustParticles.emitBurst(this.position, 'dust_footstep', 30);

    if (knockbackDir) {
      this.velocity.x = knockbackDir.x * 10;
      this.velocity.y = 5.0;
      this.velocity.z = knockbackDir.z * 10;
    } else {
      this.velocity.y = 6.0;
    }
    GameState.instance.damagePlayer(1);
  }

  public setGoldenAura() {
    if (this.loadedModel) {
      this.loadedModel.traverse(child => {
        if (!(child instanceof THREE.Mesh)) return;
        const materials = Array.isArray(child.material) ? child.material : [child.material];
        materials.forEach(material => {
          if (material instanceof THREE.MeshStandardMaterial) {
            material.emissive.setHex(0xf59e0b);
            material.emissiveIntensity = 1.2;
          }
        });
      });
    }
    this.auraMaterial.color.setHex(0xfde047);
  }

  public update(
    dt: number,
    inputX: number,
    inputZ: number,
    getTerrainHeight: (x: number, z: number) => number,
    camYaw: number = 0
  ) {
    const state = GameState.instance;
    const isGolden = state.isGoldenForm;
    this.pounceCooldown = Math.max(0, this.pounceCooldown - dt);
    this.spiritCallCooldown = Math.max(0, this.spiritCallCooldown - dt);

    // Invulnerability flashing feedback
    if (this.invulnerabilityTimer > 0) {
      this.invulnerabilityTimer -= dt;
      this.container.visible = Math.floor(this.invulnerabilityTimer * 12) % 2 === 0;
    } else {
      this.container.visible = true;
    }

    // Golden Form Speed Boost & Infinite Stamina
    const currentWalkSpeed = isGolden ? this.walkSpeed * 1.25 : this.walkSpeed;
    const currentPounceSpeed = isGolden ? this.pounceSpeed * 1.35 : this.pounceSpeed;

    // Stamina Regeneration & Decay
    if (isGolden) {
      state.stamina = state.maxStamina;
    } else if (!this.isPouncing) {
      state.stamina = Math.min(state.maxStamina, state.stamina + dt * 65.0);
    } else {
      state.stamina = Math.max(0, state.stamina - dt * 14.0);
      if (state.stamina <= 0) this.isPouncing = false;
    }

    // Convert Screen/Joystick inputs to World Space relative to Camera Yaw
    // inputX: -1 (Left) / +1 (Right)
    // inputZ: -1 (Forward) / +1 (Backward)
    const worldMoveX = inputX * Math.cos(camYaw) + inputZ * Math.sin(camYaw);
    const worldMoveZ = -inputX * Math.sin(camYaw) + inputZ * Math.cos(camYaw);

    const inputMag = Math.hypot(worldMoveX, worldMoveZ);
    const speed = this.isPouncing ? currentPounceSpeed : currentWalkSpeed;

    if (inputMag > 0.05) {
      const nx = worldMoveX / inputMag;
      const nz = worldMoveZ / inputMag;
      this.velocity.x = nx * speed;
      this.velocity.z = nz * speed;

      // Smooth Orientation to face movement vector
      const targetAngle = Math.atan2(nx, nz);
      let diff = targetAngle - this.rotationY;
      while (diff < -Math.PI) diff += Math.PI * 2;
      while (diff > Math.PI) diff -= Math.PI * 2;
      this.rotationY += diff * Math.min(1.0, dt * 18);

      if (this.animStateMachine) {
        this.animStateMachine.setState(this.isPouncing ? 'Run' : 'Walk');
      }

      if (this.isGrounded) {
        this.footstepTimer -= dt;
        if (this.footstepTimer <= 0) {
          this.dustParticles.emitBurst(this.position, isGolden ? 'sparkle' : 'dust_footstep', 2);
          this.footstepTimer = this.isPouncing ? 0.07 : 0.14;
        }
      } else {
        this.footstepTimer = 0;
      }
    } else {
      this.footstepTimer = 0;
      // Snappy deceleration so the fox stops immediately when input ceases
      this.velocity.x *= Math.exp(-22 * dt);
      this.velocity.z *= Math.exp(-22 * dt);
      if (Math.abs(this.velocity.x) < 0.02) this.velocity.x = 0;
      if (Math.abs(this.velocity.z) < 0.02) this.velocity.z = 0;

      if (this.animStateMachine && this.isGrounded) {
        this.animStateMachine.setState('Idle');
      }
    }

    // Gravity
    this.velocity.y -= 25.0 * dt;
    this.position.x += this.velocity.x * dt;
    this.position.y += this.velocity.y * dt;
    this.position.z += this.velocity.z * dt;

    // Clamp first so terrain collision and the contact shadow sample the same
    // final X/Z position, including at the world boundary.
    const dist = Math.hypot(this.position.x, this.position.z);
    if (dist > 72) {
      this.position.x = (this.position.x / dist) * 72;
      this.position.z = (this.position.z / dist) * 72;
    }

    // Terrain Collision
    const surfaceY = getTerrainHeight(this.position.x, this.position.z);
    if (this.position.y <= surfaceY + 0.1) {
      this.position.y = surfaceY + 0.1;
      this.velocity.y = 0;
      this.isGrounded = true;
      this.airJumpsLeft = isGolden ? 2 : 1;
    } else {
      this.isGrounded = false;
    }

    this.container.position.copy(this.position);
    this.container.rotation.y = this.rotationY;

    const heightAboveGround = Math.max(0, this.position.y - surfaceY);
    const shadowScale = 1 + Math.min(1.1, heightAboveGround * 0.12);
    this.contactShadow.position.set(this.position.x, surfaceY + 0.035, this.position.z);
    this.contactShadow.scale.set(shadowScale, shadowScale, 1);
    this.contactShadowMaterial.opacity = 0.55 * Math.max(0.12, 1 - heightAboveGround / 7);

    // Spirit Wave Animation
    if (this.barkTimer > 0) {
      this.barkTimer -= dt;
      const progress = 1.0 - this.barkTimer;
      this.auraRing.scale.set(progress * 18, progress * 18, progress * 18);
      this.auraMaterial.opacity = Math.max(0, Math.sin(progress * Math.PI));
    }

    if (this.animStateMachine) {
      this.animStateMachine.update(dt);
    }
  }
}
