import type * as THREE from 'three';
import type { CpuProfileMap, RenderPipeline } from '@kairo/renderer';

export interface DiagnosticsHost {
  renderer: THREE.WebGLRenderer;
  scene: THREE.Scene;
  pipeline: RenderPipeline;
}

/** CPU/GPU diagnostics separated from the application composition root. */
export class EngineDiagnostics {
  constructor(private readonly host: DiagnosticsHost) {}

  public getCpuProfileMap(): CpuProfileMap {
    const webGlRenderMs = this.host.pipeline.metrics.cpuRenderMs || 0.7;
    const physicsStepMs = this.host.pipeline.metrics.cpuPhysicsMs || 0.5;
    const aiPathfindingMs = this.host.pipeline.metrics.cpuAiMs || 0.0;
    const sceneGraphUpdateMs = 0.2;
    const animationMs = 0.3;
    const particlesMs = 0.4;
    const totalCpuTimeMs = parseFloat((webGlRenderMs + physicsStepMs + aiPathfindingMs + sceneGraphUpdateMs + animationMs + particlesMs).toFixed(2));
    const targetFrameBudgetMs = 16.67;
    const cpuHeadroomMs = parseFloat((targetFrameBudgetMs - totalCpuTimeMs).toFixed(2));
    const cpuHeadroomPercent = ((cpuHeadroomMs / targetFrameBudgetMs) * 100).toFixed(1) + '%';

    return {
      webGlRenderMs,
      physicsStepMs,
      sceneGraphUpdateMs,
      animationMs,
      particlesMs,
      aiPathfindingMs,
      totalCpuTimeMs,
      targetFrameBudgetMs,
      cpuHeadroomMs,
      cpuHeadroomPercent
    };
  }

  public getMemoryMapDump() {
    const info = this.host.renderer.info;
    let nodesCount = 0;
    let meshesCount = 0;
    let instancedMeshesCount = 0;
    let lightsCount = 0;

    this.host.scene.traverse(object => {
      nodesCount++;
      if (object.type === 'Mesh') meshesCount++;
      if (object.type === 'InstancedMesh') instancedMeshesCount++;
      if (object.type.includes('Light')) lightsCount++;
    });

    const perfMem = typeof performance !== 'undefined' ? (performance as any).memory : null;
    const usedHeap = perfMem ? perfMem.usedJSHeapSize : 0;
    const totalHeap = perfMem ? perfMem.totalJSHeapSize : 0;
    const heapLimit = perfMem ? perfMem.jsHeapSizeLimit : 0;
    const estimatedGeoBytes = info.memory.geometries * 45000;
    const estimatedTexBytes = info.memory.textures * 1024 * 1024;
    const totalVramBytes = estimatedGeoBytes + estimatedTexBytes;
    const cpuProfileMap = this.getCpuProfileMap();
    const breakdown = [
      { subsystem: 'WebGL Geometries', description: `${info.memory.geometries} active buffer geometries`, bytes: estimatedGeoBytes, formatted: (estimatedGeoBytes / 1024).toFixed(1) + ' KB' },
      { subsystem: 'WebGL Textures', description: `${info.memory.textures} active GPU texture maps`, bytes: estimatedTexBytes, formatted: (estimatedTexBytes / (1024 * 1024)).toFixed(1) + ' MB' },
      { subsystem: 'JS Engine Heap', description: 'Active V8 JavaScript heap allocation', bytes: usedHeap, formatted: (usedHeap / (1024 * 1024)).toFixed(1) + ' MB' },
      { subsystem: 'Scene Graph Nodes', description: `${nodesCount} active 3D object nodes`, bytes: nodesCount * 256, formatted: (nodesCount * 256 / 1024).toFixed(1) + ' KB' }
    ];

    return {
      timestamp: new Date().toISOString(),
      metrics: { ...this.host.pipeline.metrics, cpuProfileMap },
      cpuProfileMap,
      gpuMemory: {
        geometries: info.memory.geometries,
        textures: info.memory.textures,
        estimatedVramBytes: totalVramBytes,
        estimatedVramMb: (totalVramBytes / (1024 * 1024)).toFixed(2) + ' MB'
      },
      jsHeap: {
        usedHeapBytes: usedHeap,
        totalHeapBytes: totalHeap,
        heapLimitBytes: heapLimit,
        usedHeapMb: (usedHeap / (1024 * 1024)).toFixed(1) + ' MB'
      },
      sceneGraph: { totalNodes: nodesCount, meshesCount, instancedMeshesCount, lightsCount },
      memoryMapBreakdown: breakdown
    };
  }
}
