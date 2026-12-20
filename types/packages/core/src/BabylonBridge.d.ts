import type * as THREE from 'three';
import type * as BABYLON from '@babylonjs/core';
export type BabylonModule = typeof import('@babylonjs/core');
export interface BabylonBridgeOptions {
    backend?: 'webgl' | 'webgpu';
    preserveDrawingBuffer?: boolean;
}
/**
 * Optional dual-renderer integration with an independent lifecycle.
 * The Babylon package is dynamically imported only when this bridge is created.
 */
export declare class BabylonBridge {
    private readonly options;
    module?: BabylonModule;
    engine?: BABYLON.Engine | BABYLON.WebGPUEngine;
    scene?: BABYLON.Scene;
    readonly canvas: HTMLCanvasElement;
    readonly ready: Promise<void>;
    private disposed;
    constructor(options?: BabylonBridgeOptions);
    private initialize;
    syncCamera(camera: THREE.Camera): void;
    resize(camera: THREE.Camera): void;
    render(): void;
    dispose(): void;
}
