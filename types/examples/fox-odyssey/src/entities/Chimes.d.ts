import * as THREE from 'three';
import { ParticleSystem } from '../../../../packages/renderer/src/index.js';
import { ForestAudio } from '../audio/ForestAudio.js';
export interface ChimeMonolith {
    id: number;
    mesh: THREE.Group;
    runeMesh: THREE.Mesh;
    light: THREE.PointLight;
    glow: THREE.Sprite;
    position: THREE.Vector3;
    isLit: boolean;
}
export declare class ChimeManager {
    chimes: ChimeMonolith[];
    private sparkleParticles;
    private audio;
    private mobile;
    constructor(scene: THREE.Object3D, sparkleParticles: ParticleSystem, audio: ForestAudio, mobile?: boolean);
    private applyLitState;
    /** Restore lit state from the save so already-lit chimes glow on Continue. */
    syncWithSave(): void;
    checkBarkResonance(playerPos: THREE.Vector3, onLit: (chime: ChimeMonolith) => void): void;
    areAllLit(): boolean;
}
