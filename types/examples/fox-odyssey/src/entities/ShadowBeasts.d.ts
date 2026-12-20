import * as THREE from 'three';
import { ParticleSystem } from '../../../../packages/renderer/src/index.js';
import { ForestAudio } from '../audio/ForestAudio.js';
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
export declare class ShadowBeastManager {
    beasts: ShadowBeast[];
    private sparkleParticles;
    private dustParticles;
    private audio;
    private scene;
    private static _scratchDiff;
    constructor(scene: THREE.Scene, sparkleParticles: ParticleSystem, dustParticles: ParticleSystem, audio: ForestAudio);
    private spawnBeasts;
    private createBeast;
    onLevelSwitch(level: number): void;
    reset(): void;
    /** Restore persistent kills and the Behemoth checkpoint without duplicating rewards. */
    syncWithSave(): void;
    getBehemoth(): ShadowBeast | undefined;
    /** Returns the number of enemies hit, including nonlethal hits. */
    handlePlayerPounceAttack(playerPos: THREE.Vector3, playerRotY: number, onDefeat: (beast: ShadowBeast) => void): number;
    /** Spirit Call is radial, but still cannot hurt the sealed Behemoth. */
    handlePlayerSpiritBark(playerPos: THREE.Vector3, onDefeat: (beast: ShadowBeast) => void): number;
    private killBeast;
    update(dt: number, timeSeconds: number, playerPos: THREE.Vector3, isPlayerInvulnerable: boolean, onDamagePlayer: (damage: number) => void): void;
}
