import * as THREE from 'three';

export interface DebugRendererHost {
  scene: THREE.Scene;
  engine: {
    events: {
      on(event: 'update', handler: () => void): () => void;
    };
  };
}

type WireframeMaterial = THREE.Material & { wireframe?: boolean };
interface WireframeState {
  material: WireframeMaterial;
  wireframe: boolean;
}
interface BoundingBoxState {
  helper: THREE.BoxHelper;
  unsubscribe: () => void;
}

/** Debug visualizations with explicit ownership of helpers and listeners. */
export class DebugRenderer {
  private gridHelper: THREE.GridHelper | null = null;
  private axesHelper: THREE.AxesHelper | null = null;
  private boundingBoxHelpers = new Map<THREE.Object3D, BoundingBoxState>();
  private wireframeMaterials = new Map<THREE.Mesh, WireframeState[]>();
  private isWireframeMode = false;
  private disposed = false;

  constructor(private readonly app: DebugRendererHost) {}

  public toggleGrid(size: number = 100, divisions: number = 100): void {
    if (this.gridHelper) {
      this.app.scene.remove(this.gridHelper);
      this.gridHelper.dispose();
      this.gridHelper = null;
    } else {
      this.gridHelper = new THREE.GridHelper(size, divisions, 0x444444, 0x222222);
      this.app.scene.add(this.gridHelper);
    }
  }

  public toggleOriginIndicator(size: number = 5): void {
    if (this.axesHelper) {
      this.app.scene.remove(this.axesHelper);
      this.axesHelper.dispose();
      this.axesHelper = null;
    } else {
      this.axesHelper = new THREE.AxesHelper(size);
      this.app.scene.add(this.axesHelper);
    }
  }

  /** Toggle wireframe in place, preserving material identity and GPU resources. */
  public toggleWireframe(): void {
    this.isWireframeMode = !this.isWireframeMode;
    if (this.isWireframeMode) {
      this.app.scene.traverse(child => {
        if (!(child instanceof THREE.Mesh)) return;
        const materials = Array.isArray(child.material) ? child.material : [child.material];
        const states: WireframeState[] = [];
        for (const material of materials) {
          if (!('wireframe' in material)) continue;
          const wireframeMaterial = material as WireframeMaterial;
          states.push({ material: wireframeMaterial, wireframe: wireframeMaterial.wireframe === true });
          wireframeMaterial.wireframe = true;
        }
        this.wireframeMaterials.set(child, states);
      });
    } else {
      this.restoreWireframeMaterials();
    }
  }

  private restoreWireframeMaterials(): void {
    this.wireframeMaterials.forEach(states => {
      states.forEach(({ material, wireframe }) => {
        material.wireframe = wireframe;
      });
    });
    this.wireframeMaterials.clear();
  }

  public showBoundingBox(object: THREE.Object3D, color: number = 0xffff00): void {
    if (this.boundingBoxHelpers.has(object)) return;
    const helper = new THREE.BoxHelper(object, color);
    const state: BoundingBoxState = { helper, unsubscribe: () => {} };
    this.boundingBoxHelpers.set(object, state);
    this.app.scene.add(helper);
    state.unsubscribe = this.app.engine.events.on('update', () => {
      if (this.boundingBoxHelpers.get(object) === state) {
        helper.update();
      } else {
        state.unsubscribe();
      }
    });
  }

  public hideBoundingBox(object: THREE.Object3D): void {
    const state = this.boundingBoxHelpers.get(object);
    if (!state) return;
    state.unsubscribe();
    this.app.scene.remove(state.helper);
    state.helper.dispose();
    this.boundingBoxHelpers.delete(object);
  }

  public clear(): void {
    if (this.gridHelper) this.toggleGrid();
    if (this.axesHelper) this.toggleOriginIndicator();
    if (this.isWireframeMode) {
      this.isWireframeMode = false;
      this.restoreWireframeMaterials();
    }
    this.boundingBoxHelpers.forEach((state, object) => this.hideBoundingBox(object));
  }

  public dispose(): void {
    if (this.disposed) return;
    this.clear();
    this.disposed = true;
  }
}
