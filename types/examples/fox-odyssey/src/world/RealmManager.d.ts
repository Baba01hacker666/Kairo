import * as THREE from 'three';
import type { GroveWorld } from './GroveWorld.js';
import type { CrystalPeaksWorld } from './CrystalPeaksWorld.js';
import type { AzureGrottoWorld } from './AzureGrottoWorld.js';
import type { FoxPlayer } from '../player/FoxPlayer.js';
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
export declare class RealmManager {
    readonly portals: PortalRuntime[];
    activeLevel: number;
    private portalCooldown;
    private readonly grove;
    private readonly peaks;
    private readonly grotto;
    private readonly player;
    private readonly sunLight;
    private readonly skyFill;
    private readonly groveSky;
    private readonly scene;
    constructor(options: RealmManagerOptions);
    private createPortal;
    switchLevel(targetLevel: number, spawnAtPortal?: boolean, fromLevel?: number): void;
    private placeAtEntrance;
    respawnPlayer(): void;
    private applyEnvironment;
    /** Rotate active portals, refresh lock colors, and report one nearby exit. */
    update(dt: number, playerPosition: THREE.Vector3, canEnter: (targetLevel: number) => boolean, onPortal: (targetLevel: number) => void): void;
    /** Only visible realm arches participate in follow-camera collision. */
    getCameraObstacles(): THREE.Object3D[];
}
export {};
