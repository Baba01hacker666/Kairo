import * as THREE from 'three';
import { ParticleSystem } from '../../../../packages/renderer/src/index.js';
import { ForestAudio } from '../audio/ForestAudio.js';
export declare class BrambleGolem {
    group: THREE.Group;
    position: THREE.Vector3;
    hp: number;
    maxHp: number;
    isAlive: boolean;
    isVulnerable: boolean;
    private coreMesh;
    private coreMat;
    private fistLeft;
    private fistRight;
    private shockwaveRing;
    private shockwaveMat;
    private sparkleParticles;
    private dustParticles;
    private audio;
    private attackTimer;
    private slamAnimTimer;
    private shockwaveActive;
    private shockwaveRadius;
    private vulnerableTimer;
    private static readonly _scratchDist;
    private static readonly _dustPos;
    constructor(scene: THREE.Object3D, sparkleParticles: ParticleSystem, dustParticles: ParticleSystem, audio: ForestAudio);
    reset(): void;
    syncWithSave(): void;
    /** Returns true only when an exposed core actually accepted the hit. */
    takeDamage(damage: number, onDefeated: () => void): boolean;
    update(dt: number, timeSeconds: number, playerPos: THREE.Vector3, isPlayerGrounded: boolean, onDamagePlayer: () => void): void;
}
