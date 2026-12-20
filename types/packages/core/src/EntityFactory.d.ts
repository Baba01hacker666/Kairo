import * as THREE from 'three';
import { RigidBody, Collider } from '../../physics/src/index.js';
import type { KairoApp } from './KairoApp.js';
export interface CreateBoxOptions {
    size?: [number, number, number];
    position?: [number, number, number];
    color?: number | string;
    physics?: 'static' | 'dynamic';
    mass?: number;
    roughness?: number;
    metalness?: number;
}
export interface AttachPhysicsOptions {
    type?: 'static' | 'dynamic';
    mass?: number;
    colliderType?: 'box' | 'sphere' | 'capsule';
    size?: [number, number, number];
    addToScene?: boolean;
    castShadow?: boolean;
}
export interface CreateBabylonBoxOptions {
    name?: string;
    size?: [number, number, number];
    position?: [number, number, number];
    color?: [number, number, number];
    physics?: 'static' | 'dynamic';
    mass?: number;
}
export interface CreateBlock2DOptions {
    size?: [number, number];
    position?: [number, number, number];
    textureUrl?: string;
    color?: number | string;
    pixelArt?: boolean;
    billboard?: boolean;
    physics?: 'static' | 'dynamic';
    mass?: number;
    lockZAxis?: boolean;
    fixedRotation?: boolean;
}
export interface CreateText3DOptions {
    text: string;
    position?: [number, number, number];
    font?: string;
    color?: string;
    size?: number;
    billboard?: boolean;
    align?: 'left' | 'center' | 'right';
}
/** Mesh/text/terrain construction and physics-binding ownership. */
export declare class EntityFactory {
    private readonly app;
    constructor(app: KairoApp);
    createProceduralTerrain(options: any): import("../../geometry/src/index.js").TerrainResult;
    createBox(opts: CreateBoxOptions): {
        mesh: THREE.Mesh<THREE.BoxGeometry, THREE.MeshStandardMaterial, THREE.Object3DEventMap>;
        rb: RigidBody;
        col: Collider;
        dispose: () => void;
    } | {
        mesh: THREE.Mesh<THREE.BoxGeometry, THREE.MeshStandardMaterial, THREE.Object3DEventMap>;
        rb?: undefined;
        col?: undefined;
        dispose?: undefined;
    };
    attachPhysics(mesh: THREE.Object3D, opts?: AttachPhysicsOptions): {
        mesh: THREE.Object3D<THREE.Object3DEventMap>;
        rb: RigidBody;
        collider: Collider;
        dispose: () => void;
    };
    createBabylonBox(opts: CreateBabylonBoxOptions): {
        mesh: import("node_modules/@babylonjs/core/index.js").Mesh;
        rb: RigidBody;
        col: Collider;
        dispose: () => void;
    } | {
        mesh: import("node_modules/@babylonjs/core/index.js").Mesh;
        dispose: () => void;
        rb?: undefined;
        col?: undefined;
    };
    setBackgroundImage(url: string, pixelArt?: boolean): void;
    createBlock2D(opts: CreateBlock2DOptions): {
        mesh: THREE.Mesh<THREE.PlaneGeometry, THREE.Material<THREE.MaterialEventMap>, THREE.Object3DEventMap>;
        rb: RigidBody;
        col: Collider;
        dispose: () => void;
    } | {
        mesh: THREE.Mesh<THREE.PlaneGeometry, THREE.Material<THREE.MaterialEventMap>, THREE.Object3DEventMap>;
        dispose: () => void;
        rb?: undefined;
        col?: undefined;
    };
    createText3D(opts: CreateText3DOptions): {
        mesh: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial, THREE.Object3DEventMap>;
        setText: (newText: string) => void;
        dispose: () => void;
    };
}
