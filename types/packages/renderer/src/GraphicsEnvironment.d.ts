import * as THREE from 'three';
export interface GraphicsEnvironmentOptions {
    /** Strength of image-based lighting on standard/physical materials. */
    intensity?: number;
    /** Cubemap edge size. 128 is sufficient for small screens and rough materials. */
    size?: number;
}
/**
 * Owns the scene's image-based lighting resource.
 *
 * The environment is baked once from a local procedural room. This gives PBR
 * materials useful diffuse and specular lighting without a network request or
 * an HDR asset, and avoids adding a light to every forward-rendered material.
 */
export declare class GraphicsEnvironment {
    private readonly scene;
    private target;
    private disposed;
    constructor(renderer: THREE.WebGLRenderer, scene: THREE.Scene, options?: GraphicsEnvironmentOptions);
    setIntensity(intensity: number): void;
    dispose(): void;
}
