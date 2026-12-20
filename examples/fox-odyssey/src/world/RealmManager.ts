import * as THREE from 'three';
import type { GroveWorld } from './GroveWorld.ts';
import type { CrystalPeaksWorld } from './CrystalPeaksWorld.ts';
import type { AzureGrottoWorld } from './AzureGrottoWorld.ts';
import type { FoxPlayer } from '../player/FoxPlayer.ts';

interface PortalDefinition {
  realm: number;
  targetLevel: number;
  position: [number, number, number];
  color: number;
}

interface PortalRuntime extends PortalDefinition {
  arch: THREE.Mesh<THREE.TorusGeometry, THREE.MeshStandardMaterial>;
  gate: THREE.Mesh<THREE.CircleGeometry, THREE.MeshBasicMaterial>;
  unlocked: boolean | null;
}

export interface RealmManagerOptions {
  scene: THREE.Scene;
  grove: GroveWorld;
  peaks: CrystalPeaksWorld;
  grotto: AzureGrottoWorld;
  player: FoxPlayer;
  sunLight: THREE.DirectionalLight;
  skyFill: THREE.HemisphereLight;
  groveSky: THREE.Texture;
}

/** Owns realm presentation, portal meshes, spawn points, and travel proximity. */
export class RealmManager {
  public readonly portals: PortalRuntime[] = [];
  public activeLevel: number = 1;
  private portalCooldown: number = 0;
  private readonly grove: GroveWorld;
  private readonly peaks: CrystalPeaksWorld;
  private readonly grotto: AzureGrottoWorld;
  private readonly player: FoxPlayer;
  private readonly sunLight: THREE.DirectionalLight;
  private readonly skyFill: THREE.HemisphereLight;
  private readonly groveSky: THREE.Texture;
  private readonly scene: THREE.Scene;

  constructor(options: RealmManagerOptions) {
    this.scene = options.scene;
    this.grove = options.grove;
    this.peaks = options.peaks;
    this.grotto = options.grotto;
    this.player = options.player;
    this.sunLight = options.sunLight;
    this.skyFill = options.skyFill;
    this.groveSky = options.groveSky;

    const definitions: PortalDefinition[] = [
      { realm: 1, targetLevel: 3, position: [0, 2.6, -34], color: 0x38bdf8 },
      { realm: 3, targetLevel: 1, position: [0, 2.6, 32], color: 0x10b981 },
      { realm: 3, targetLevel: 2, position: [0, 2.6, -32], color: 0xc084fc },
      { realm: 2, targetLevel: 3, position: [0, 2.6, 34], color: 0x34d399 }
    ];
    definitions.forEach(definition => this.createPortal(definition));
    this.applyEnvironment(1);
  }

  private createPortal(definition: PortalDefinition): void {
    const arch = new THREE.Mesh(
      new THREE.TorusGeometry(2.6, 0.35, 16, 32),
      new THREE.MeshStandardMaterial({
        color: definition.color,
        emissive: definition.color,
        emissiveIntensity: 2.0,
        roughness: 0.2
      })
    );
    arch.position.set(...definition.position);
    const gate = new THREE.Mesh(
      new THREE.CircleGeometry(2.3, 32),
      new THREE.MeshBasicMaterial({
        color: definition.color,
        transparent: true,
        opacity: 0.32,
        side: THREE.DoubleSide,
        depthWrite: false
      })
    );
    gate.position.set(...definition.position);
    const world = definition.realm === 1 ? this.grove : definition.realm === 2 ? this.peaks : this.grotto;
    world.group.add(arch, gate);
    this.portals.push({ ...definition, arch, gate, unlocked: null });
  }

  public switchLevel(targetLevel: number, spawnAtPortal: boolean = true, fromLevel: number = 1): void {
    this.activeLevel = targetLevel;
    this.grove.group.visible = targetLevel === 1;
    this.peaks.group.visible = targetLevel === 2;
    this.grotto.group.visible = targetLevel === 3;
    this.applyEnvironment(targetLevel);
    if (spawnAtPortal) this.placeAtEntrance(targetLevel, fromLevel);
    this.portalCooldown = 1.0;
  }

  private placeAtEntrance(targetLevel: number, fromLevel: number): void {
    let x = 0;
    let z = targetLevel === 1 ? -28 : targetLevel === 2 ? 28 : 26;
    let rotation = targetLevel === 1 ? 0 : Math.PI;
    // Coming back through the Peaks arch uses the Grotto's northern entrance.
    if (targetLevel === 3 && fromLevel === 2) {
      z = -26;
      rotation = 0;
    }
    this.player.position.set(x, 0.6, z);
    this.player.velocity.set(0, 0, 0);
    this.player.rotationY = rotation;
    this.player.container.position.copy(this.player.position);
    this.player.container.rotation.y = rotation;
    this.player.isGrounded = false;
  }

  public respawnPlayer(): void {
    this.placeAtEntrance(this.activeLevel, this.activeLevel === 3 ? 1 : 3);
  }

  private applyEnvironment(level: number): void {
    const fog = this.scene.fog as THREE.Fog | null;
    if (level === 3) {
      this.scene.background = new THREE.Color(0x040d1a);
      fog?.color.setHex(0x081b2e);
      this.sunLight.color.setHex(0x38bdf8);
      this.sunLight.intensity = 1.4;
      this.skyFill.color.setHex(0x67e8f9);
      this.skyFill.groundColor.setHex(0x07111f);
      this.skyFill.intensity = 0.55;
    } else if (level === 2) {
      this.scene.background = new THREE.Color(0x070919);
      fog?.color.setHex(0x0e1329);
      this.sunLight.color.setHex(0x818cf8);
      this.sunLight.intensity = 1.6;
      this.skyFill.color.setHex(0xc4b5fd);
      this.skyFill.groundColor.setHex(0x111226);
      this.skyFill.intensity = 0.5;
    } else {
      this.scene.background = this.groveSky;
      fog?.color.setHex(0x9fb9aa);
      this.sunLight.color.setHex(0xfff3d6);
      this.sunLight.intensity = 2.0;
      this.skyFill.color.setHex(0xb9d7ff);
      this.skyFill.groundColor.setHex(0x31462d);
      this.skyFill.intensity = 0.5;
    }
  }

  /** Rotate active portals, refresh lock colors, and report one nearby exit. */
  public update(
    dt: number,
    playerPosition: THREE.Vector3,
    canEnter: (targetLevel: number) => boolean,
    onPortal: (targetLevel: number) => void
  ): void {
    this.portalCooldown = Math.max(0, this.portalCooldown - dt);
    this.portals.forEach(portal => {
      const active = portal.realm === this.activeLevel;
      if (active) portal.arch.rotation.z += dt * 0.8;
      const unlocked = canEnter(portal.targetLevel);
      if (portal.unlocked !== unlocked) {
        portal.unlocked = unlocked;
        portal.arch.material.color.setHex(unlocked ? portal.color : 0x475569);
        portal.arch.material.emissive.setHex(unlocked ? portal.color : 0x1e293b);
        portal.arch.material.emissiveIntensity = unlocked ? 2.0 : 0.35;
        portal.gate.material.color.setHex(unlocked ? portal.color : 0x334155);
        portal.gate.material.opacity = unlocked ? 0.32 : 0.12;
      }
      if (!active || this.portalCooldown > 0) return;
      const distance = Math.hypot(
        playerPosition.x - portal.position[0],
        playerPosition.z - portal.position[2]
      );
      if (distance < 2.8 && Math.abs(playerPosition.y - portal.position[1]) < 4.0) {
        this.portalCooldown = 0.8;
        onPortal(portal.targetLevel);
      }
    });
  }

  /** Only visible realm arches participate in follow-camera collision. */
  public getCameraObstacles(): THREE.Object3D[] {
    return this.portals.filter(portal => portal.realm === this.activeLevel).map(portal => portal.arch);
  }
}
