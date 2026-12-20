import * as THREE from 'three';
import { ParticleSystem } from '../../../../packages/renderer/src/index.js';
import { ForestAudio } from '../audio/ForestAudio.js';
export declare class AbyssalLeviathan {
    group: THREE.Group;
    position: THREE.Vector3;
    hp: number;
    maxHp: number;
    isAlive: boolean;
    isSurfaced: boolean;
    private bodySegments;
    private crestMesh;
    private crestMat;
    private sparkleParticles;
    private splashParticles;
    private audio;
    private swimTimer;
    private diveTimer;
    private surfaceTimer;
    constructor(scene: THREE.Object3D, sparkleParticles: ParticleSystem, splashParticles: ParticleSystem, audio: ForestAudio);
    reset(): void;
    syncWithSave(): void;
    takeDamage(damage: number, onDefeated: () => void): boolean;
    update(dt: number, timeSeconds: number, playerPos: THREE.Vector3, onGeyserHit: () => void): void;
}
