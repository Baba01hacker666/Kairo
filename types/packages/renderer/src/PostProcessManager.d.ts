import * as THREE from 'three';
export type PostAntialiasing = 'none' | 'fxaa' | 'smaa';
export interface PostProcessOptions {
    /** Post AA is useful when the default framebuffer did not receive MSAA. */
    antialias?: PostAntialiasing;
    /** Multisample count for offscreen targets (0 disables target MSAA). */
    samples?: number;
}
/** Lazy, explicitly disposed post-processing resources. */
export declare class PostProcessManager {
    private readonly renderer;
    private readonly scene;
    private readonly camera;
    private composer;
    private bloomPass;
    private outlinePass;
    private filmPass;
    private pixelatedPass;
    private outputPass;
    private antialiasPass;
    private disposed;
    private readonly antialias;
    private readonly samples;
    enabled: boolean;
    private getViewportSize;
    private readonly handleResize;
    constructor(renderer: THREE.WebGLRenderer, scene: THREE.Scene, camera: THREE.Camera, options?: PostProcessOptions);
    private ensureComposer;
    private addPass;
    private getBloomPass;
    private getOutlinePass;
    private getFilmPass;
    private getPixelatedPass;
    render(dt: number): void;
    setPixelRatio(ratio: number): void;
    dispose(): void;
    toggleBloom(enabled: boolean, intensity?: number): void;
    toggleFilmGrain(enabled: boolean): void;
    togglePixelation(enabled: boolean, pixelSize?: number): void;
    setSelectionOutline(objects: THREE.Object3D[], color?: string): void;
    private checkEnabled;
}
