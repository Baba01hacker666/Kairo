import * as THREE from 'three';
export interface DebugRendererHost {
    scene: THREE.Scene;
    engine: {
        events: {
            on(event: 'update', handler: () => void): () => void;
        };
    };
}
/** Debug visualizations with explicit ownership of helpers and listeners. */
export declare class DebugRenderer {
    private readonly app;
    private gridHelper;
    private axesHelper;
    private boundingBoxHelpers;
    private wireframeMaterials;
    private isWireframeMode;
    private disposed;
    constructor(app: DebugRendererHost);
    toggleGrid(size?: number, divisions?: number): void;
    toggleOriginIndicator(size?: number): void;
    /** Toggle wireframe in place, preserving material identity and GPU resources. */
    toggleWireframe(): void;
    private restoreWireframeMaterials;
    showBoundingBox(object: THREE.Object3D, color?: number): void;
    hideBoundingBox(object: THREE.Object3D): void;
    clear(): void;
    dispose(): void;
}
