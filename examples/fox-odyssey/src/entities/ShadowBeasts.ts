import * as THREE from 'three';
import { ParticleSystem } from '@kairo/renderer';
import { ForestAudio } from '../audio/ForestAudio.ts';
import { GameState } from '../state.ts';
import { isTargetInFront } from '../combat/CombatGeometry.ts';

export interface ShadowBeast {
  id: number;
  type: 'creeper' | 'specter' | 'behemoth';
  mesh: THREE.Group;
  position: THREE.Vector3;
  spawnPosition: THREE.Vector3;
  hp: number;
  maxHp: number;
  isAlive: boolean;
  level: number;
  speed: number;
  knockback: THREE.Vector3;
  baseY: number;
  stunTimer: number;
}

export class ShadowBeastManager {
  public beasts: ShadowBeast[] = [];
  private sparkleParticles: ParticleSystem;
  private dustParticles: ParticleSystem;
  private audio: ForestAudio;
  private scene: THREE.Scene;
  private static _scratchDiff = new THREE.Vector3();

  constructor(
    scene: THREE.Scene,
    sparkleParticles: ParticleSystem,
    dustParticles: ParticleSystem,
    audio: ForestAudio
  ) {
    this.scene = scene;
    this.sparkleParticles = sparkleParticles;
    this.dustParticles = dustParticles;
    this.audio = audio;
    this.spawnBeasts();
  }

  private spawnBeasts() {
    const l1Spawns: [number, number, number][] = [
      [-10, 0.4, 12], [14, 0.4, -12], [-22, 0.4, -6], [18, 0.4, 18]
    ];
    const l2Spawns: [number, number, number, 'specter' | 'behemoth'][] = [
      [-14, 1.2, -14, 'specter'],
      [16, 1.2, 12, 'specter'],
      [-18, 1.2, 16, 'specter'],
      [0, 1.5, 12, 'behemoth']
    ];

    const shadowMat = new THREE.MeshStandardMaterial({
      color: 0x0f172a, emissive: 0x475569, roughness: 0.9, metalness: 0.1
    });
    const eyeMat = new THREE.MeshStandardMaterial({
      color: 0xef4444, emissive: 0xdc2626, emissiveIntensity: 2.5
    });
    let id = 1;

    l1Spawns.forEach(([x, y, z]) => {
      const group = new THREE.Group();
      group.position.set(x, y, z);
      const body = new THREE.Mesh(new THREE.DodecahedronGeometry(0.55), shadowMat);
      body.castShadow = true;
      group.add(body);
      for (const eyeX of [-0.2, 0.2]) {
        const eye = new THREE.Mesh(new THREE.SphereGeometry(0.1, 6, 6), eyeMat);
        eye.position.set(eyeX, 0.15, 0.45);
        group.add(eye);
      }
      this.scene.add(group);
      this.beasts.push(this.createBeast(id++, 'creeper', group, x, y, z, 1, 2, 3.8));
    });

    l2Spawns.forEach(([x, y, z, type]) => {
      const group = new THREE.Group();
      group.position.set(x, y, z);
      group.visible = false;
      const isBoss = type === 'behemoth';
      const scale = isBoss ? 1.9 : 0.8;
      const bossMat = new THREE.MeshStandardMaterial({
        color: isBoss ? 0x1e1b4b : 0x312e81,
        emissive: isBoss ? 0x7c3aed : 0xa855f7,
        emissiveIntensity: 1.8,
        roughness: 0.3
      });
      const body = new THREE.Mesh(
        isBoss ? new THREE.IcosahedronGeometry(1.2) : new THREE.OctahedronGeometry(0.7),
        bossMat
      );
      body.scale.set(scale, scale, scale);
      body.castShadow = true;
      group.add(body);
      const eye = new THREE.Mesh(new THREE.SphereGeometry(isBoss ? 0.25 : 0.14, 8, 8), eyeMat);
      eye.position.set(0, isBoss ? 0.3 : 0.2, isBoss ? 1.1 : 0.6);
      group.add(eye);
      this.scene.add(group);
      this.beasts.push(this.createBeast(
        id++, type, group, x, y, z, 2, isBoss ? 8 : 3, isBoss ? 2.6 : 4.5
      ));
    });
  }

  private createBeast(
    id: number,
    type: ShadowBeast['type'],
    mesh: THREE.Group,
    x: number,
    y: number,
    z: number,
    level: number,
    hp: number,
    speed: number
  ): ShadowBeast {
    const position = new THREE.Vector3(x, y, z);
    return {
      id, type, mesh, position,
      spawnPosition: position.clone(),
      hp, maxHp: hp, isAlive: true, level, speed,
      knockback: new THREE.Vector3(), baseY: y, stunTimer: 0
    };
  }

  public onLevelSwitch(level: number) {
    this.beasts.forEach(beast => {
      beast.mesh.visible = beast.isAlive && beast.level === level;
      beast.mesh.position.copy(beast.position);
    });
  }

  public reset(): void {
    this.beasts.forEach(beast => {
      beast.isAlive = true;
      beast.hp = beast.maxHp;
      beast.position.copy(beast.spawnPosition);
      beast.knockback.set(0, 0, 0);
      beast.stunTimer = 0;
      beast.mesh.rotation.set(0, 0, 0);
      beast.mesh.position.copy(beast.position);
    });
    this.onLevelSwitch(GameState.instance.currentLevel);
  }

  /** Restore persistent kills and the Behemoth checkpoint without duplicating rewards. */
  public syncWithSave(): void {
    const state = GameState.instance;
    this.beasts.forEach(beast => {
      const defeated = beast.type === 'behemoth'
        ? state.behemothDefeated
        : state.defeatedBeastIds.has(beast.id);
      beast.isAlive = !defeated;
      beast.hp = beast.type === 'behemoth'
        ? state.behemothHp
        : defeated ? 0 : beast.maxHp;
      if (beast.type === 'behemoth' && beast.hp <= 0) beast.isAlive = false;
      beast.position.copy(beast.spawnPosition);
      beast.knockback.set(0, 0, 0);
      beast.stunTimer = 0;
      beast.mesh.position.copy(beast.position);
    });
    this.onLevelSwitch(state.currentLevel);
  }

  public getBehemoth(): ShadowBeast | undefined {
    return this.beasts.find(beast => beast.type === 'behemoth');
  }

  /** Returns the number of enemies hit, including nonlethal hits. */
  public handlePlayerPounceAttack(
    playerPos: THREE.Vector3,
    playerRotY: number,
    onDefeat: (beast: ShadowBeast) => void
  ): number {
    const state = GameState.instance;
    let hits = 0;
    this.beasts.forEach(beast => {
      if (!beast.isAlive || beast.level !== state.currentLevel) return;
      if (beast.type === 'behemoth' && !state.altarAttuned) return;
      const range = beast.type === 'behemoth' ? 4.4 : 2.4;
      if (!isTargetInFront(playerPos, playerRotY, beast.position, range)) return;

      hits++;
      beast.hp -= 1;
      beast.stunTimer = 0.6;
      beast.knockback.set(Math.sin(playerRotY) * 8.0, 3.0, Math.cos(playerRotY) * 8.0);
      this.dustParticles.emitBurst(beast.position, 'dust_footstep', 25);
      this.sparkleParticles.emitBurst(beast.position, 'sparkle', 15);
      this.audio.playSound('push');
      if (beast.type === 'behemoth') state.setBossHealth('behemoth', beast.hp);
      if (beast.hp <= 0) this.killBeast(beast, onDefeat);
    });
    return hits;
  }

  /** Spirit Call is radial, but still cannot hurt the sealed Behemoth. */
  public handlePlayerSpiritBark(
    playerPos: THREE.Vector3,
    onDefeat: (beast: ShadowBeast) => void
  ): number {
    const state = GameState.instance;
    let hits = 0;
    this.beasts.forEach(beast => {
      if (!beast.isAlive || beast.level !== state.currentLevel) return;
      if (beast.type === 'behemoth' && !state.altarAttuned) return;
      if (playerPos.distanceTo(beast.position) >= 12.0) return;

      hits++;
      beast.hp -= state.isGoldenForm ? 4 : 2;
      beast.stunTimer = 1.2;
      ShadowBeastManager._scratchDiff.subVectors(beast.position, playerPos).normalize().multiplyScalar(10.0);
      beast.knockback.copy(ShadowBeastManager._scratchDiff);
      beast.knockback.y = 4.0;
      this.sparkleParticles.emitBurst(beast.position, 'sparkle', 35);
      if (beast.type === 'behemoth') state.setBossHealth('behemoth', beast.hp);
      if (beast.hp <= 0) this.killBeast(beast, onDefeat);
    });
    return hits;
  }

  private killBeast(beast: ShadowBeast, onDefeat: (beast: ShadowBeast) => void) {
    if (!beast.isAlive) return;
    beast.isAlive = false;
    beast.hp = 0;
    beast.mesh.visible = false;
    if (beast.type === 'behemoth') GameState.instance.setBossHealth('behemoth', 0);
    this.sparkleParticles.emitBurst(beast.position, 'sparkle', 60);
    this.audio.playSound('fanfare');
    onDefeat(beast);
  }

  public update(
    dt: number,
    timeSeconds: number,
    playerPos: THREE.Vector3,
    isPlayerInvulnerable: boolean,
    onDamagePlayer: (damage: number) => void
  ) {
    const state = GameState.instance;
    this.beasts.forEach(beast => {
      if (!beast.isAlive || beast.level !== state.currentLevel) return;
      beast.mesh.visible = true;

      // The sealed boss is visible as an altar guardian but cannot chase or hurt.
      if (beast.type === 'behemoth' && !state.altarAttuned) {
        beast.position.y = beast.baseY + Math.sin(timeSeconds * 1.8) * 0.12;
        beast.mesh.position.copy(beast.position);
        beast.mesh.rotation.y += dt * 0.35;
        return;
      }

      if (beast.knockback.lengthSq() > 0.01) {
        beast.position.addScaledVector(beast.knockback, dt);
        beast.knockback.multiplyScalar(Math.exp(-8 * dt));
        beast.position.y = Math.max(beast.baseY, beast.position.y - 15 * dt);
      }

      if (beast.stunTimer > 0) {
        beast.stunTimer -= dt;
        beast.mesh.rotation.y += dt * 8.0;
      } else {
        const distance = playerPos.distanceTo(beast.position);
        if (distance < 14.0 && distance > 1.2) {
          ShadowBeastManager._scratchDiff.subVectors(playerPos, beast.position).normalize();
          beast.position.x += ShadowBeastManager._scratchDiff.x * beast.speed * dt;
          beast.position.z += ShadowBeastManager._scratchDiff.z * beast.speed * dt;
          beast.mesh.lookAt(playerPos.x, beast.position.y, playerPos.z);
        }
        if (beast.type !== 'creeper') {
          beast.position.y = beast.baseY + Math.sin(timeSeconds * 3 + beast.id) * 0.3;
        }
        const contactRange = beast.type === 'behemoth' ? 2.8 : 1.4;
        if (distance < contactRange && !isPlayerInvulnerable) {
          onDamagePlayer(1);
          this.dustParticles.emitBurst(playerPos, 'dust_footstep', 20);
        }
      }
      beast.mesh.position.copy(beast.position);
    });
  }
}
