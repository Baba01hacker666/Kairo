import type * as THREE from 'three';
import type { CpuProfileMap, RenderPipeline } from '../../renderer/src/index.js';
export interface DiagnosticsHost {
    renderer: THREE.WebGLRenderer;
    scene: THREE.Scene;
    pipeline: RenderPipeline;
}
/** CPU/GPU diagnostics separated from the application composition root. */
export declare class EngineDiagnostics {
    private readonly host;
    constructor(host: DiagnosticsHost);
    getCpuProfileMap(): CpuProfileMap;
    getMemoryMapDump(): {
        timestamp: string;
        metrics: {
            cpuProfileMap: CpuProfileMap;
            fps: number;
            frameTimeMs: number;
            cpuRenderMs: number;
            cpuPhysicsMs: number;
            cpuAiMs: number;
            drawCalls: number;
            triangles: number;
            geometries: number;
            textures: number;
            jsHeapMb: number;
        };
        cpuProfileMap: CpuProfileMap;
        gpuMemory: {
            geometries: number;
            textures: number;
            estimatedVramBytes: number;
            estimatedVramMb: string;
        };
        jsHeap: {
            usedHeapBytes: any;
            totalHeapBytes: any;
            heapLimitBytes: any;
            usedHeapMb: string;
        };
        sceneGraph: {
            totalNodes: number;
            meshesCount: number;
            instancedMeshesCount: number;
            lightsCount: number;
        };
        memoryMapBreakdown: {
            subsystem: string;
            description: string;
            bytes: any;
            formatted: string;
        }[];
    };
}
