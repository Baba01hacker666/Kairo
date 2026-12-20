import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { ParticleSystem } from '@kairo/renderer';
import { ForestAudio } from '../audio/ForestAudio.ts';
import { GameState } from '../state.ts';
import { createGlowSprite } from './GlowSprite.ts';

export interface ChimeMonolith {
  id: number;
  mesh: THREE.Group;
  runeMesh: THREE.Mesh;
  light: THREE.PointLight;
  glow: THREE.Sprite;
  position: THREE.Vector3;
  isLit: boolean;
}

function createRuneGeometry(): THREE.BufferGeometry {
  const ring = new THREE.TorusGeometry(0.34, 0.055, 8, 32);
  const diamond = new THREE.RingGeometry(0.09, 0.15, 4);
  diamond.rotateZ(Math.PI / 4);
  diamond.translate(0, 0, 0.005);
  const merged = mergeGeometries([ring, diamond], false)!;
  ring.dispose();
  diamond.dispose();
  return merged;
}

export class ChimeManager {
  public chimes: ChimeMonolith[] = [];
  private sparkleParticles: ParticleSystem;
  private audio: ForestAudio;
  private mobile: boolean;

  constructor(scene: THREE.Object3D, sparkleParticles: ParticleSystem, audio: ForestAudio, mobile = false) {
    this.sparkleParticles = sparkleParticles;
    this.audio = audio;
    this.mobile = mobile;

    const chimeCoords = [
      { id: 1, x: 0, z: -14, label: 'North' },
      { id: 2, x: 16, z: 0, label: 'East' },
      { id: 3, x: 0, z: 14, label: 'South' },
      { id: 4, x: -16, z: 0, label: 'West' }
    ];

    const stoneMat = new THREE.MeshStandardMaterial({ color: 0x65766f, roughness: 0.88, flatShading: true });
    const baseMat = new THREE.MeshStandardMaterial({ color: 0x4c5e57, roughness: 0.95, flatShading: true });
    const pillarGeo = new THREE.CylinderGeometry(0.46, 0.68, 2.85, 6, 2);
    const baseGeo = new THREE.CylinderGeometry(0.78, 0.92, 0.24, 8);
    const runeGeo = createRuneGeometry();

    chimeCoords.forEach(item => {
      const g = new THREE.Group();
      g.name = `chime-${item.label.toLowerCase()}`;
      g.position.set(item.x, 0, item.z);
      // Local +Z faces the shrine, so the inlay reads from the play space.
      g.rotation.y = Math.atan2(-item.x, -item.z);

      const base = new THREE.Mesh(baseGeo, baseMat);
      base.position.y = 0.12;
      base.castShadow = !mobile;
      base.receiveShadow = true;
      g.add(base);

      const pillar = new THREE.Mesh(pillarGeo, stoneMat);
      pillar.position.y = 1.62;
      pillar.rotation.y = item.id * 0.37;
      pillar.castShadow = !mobile;
      pillar.receiveShadow = true;
      g.add(pillar);

      const runeMaterial = new THREE.MeshStandardMaterial({
        color: 0x9ad8c7,
        emissive: 0x2a7f6f,
        emissiveIntensity: 0.65,
        roughness: 0.35,
        metalness: 0.15,
        side: THREE.DoubleSide
      });
      const rune = new THREE.Mesh(runeGeo, runeMaterial);
      rune.position.set(0, 1.95, 0.57);
      g.add(rune);

      const glow = createGlowSprite(0x62d6bd, 1.65, 0.18);
      glow.position.set(0, 1.95, 0.42);
      g.add(glow);

      const isLit = GameState.instance.litChimeIds.has(item.id);
      const pLight = new THREE.PointLight(0xfde047, isLit && !mobile ? 3.0 : 0, 12);
      pLight.position.set(0, 2.0, 0.8);
      pLight.visible = isLit && !mobile;
      g.add(pLight);

      scene.add(g);
      const chime: ChimeMonolith = {
        id: item.id,
        mesh: g,
        runeMesh: rune,
        light: pLight,
        glow,
        position: new THREE.Vector3(item.x, 0, item.z),
        isLit
      };
      this.applyLitState(chime, isLit);
      this.chimes.push(chime);
    });
  }

  private applyLitState(chime: ChimeMonolith, lit: boolean): void {
    chime.isLit = lit;
    const material = chime.runeMesh.material as THREE.MeshStandardMaterial;
    material.color.setHex(lit ? 0xffe29a : 0x9ad8c7);
    material.emissive.setHex(lit ? 0xf59e0b : 0x2a7f6f);
    material.emissiveIntensity = lit ? 2.4 : 0.65;
    const glowMaterial = chime.glow.material as THREE.SpriteMaterial;
    glowMaterial.color.setHex(lit ? 0xfbbf24 : 0x62d6bd);
    glowMaterial.opacity = lit ? 0.65 : 0.18;
    chime.glow.scale.setScalar(lit ? 2.5 : 1.65);
    chime.light.intensity = lit && !this.mobile ? 3.5 : 0;
    chime.light.visible = lit && !this.mobile;
  }

  /** Restore lit state from the save so already-lit chimes glow on Continue. */
  public syncWithSave() {
    this.chimes.forEach(chime => {
      this.applyLitState(chime, GameState.instance.litChimeIds.has(chime.id));
    });
  }

  public checkBarkResonance(playerPos: THREE.Vector3, onLit: (chime: ChimeMonolith) => void) {
    this.chimes.forEach(chime => {
      const d = playerPos.distanceTo(chime.position);
      if (d < 14.0 && !chime.isLit) {
        GameState.instance.lightChime(chime.id);
        this.applyLitState(chime, true);
        const burstPosition = chime.position.clone();
        burstPosition.y += 1.8;
        this.sparkleParticles.emitBurst(burstPosition, 'sparkle', 60);
        this.audio.playSound('coin');
        onLit(chime);
      }
    });
  }

  public areAllLit(): boolean {
    return this.chimes.length > 0 && this.chimes.every(c => c.isLit);
  }
}
