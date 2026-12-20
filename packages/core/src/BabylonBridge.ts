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
export class BabylonBridge {
  public module?: BabylonModule;
  public engine?: BABYLON.Engine | BABYLON.WebGPUEngine;
  public scene?: BABYLON.Scene;
  public readonly canvas: HTMLCanvasElement;
  public readonly ready: Promise<void>;
  private disposed = false;

  constructor(private readonly options: BabylonBridgeOptions = {}) {
    if (typeof document === 'undefined' || !document.body) {
      throw new Error('Babylon dual-engine requires a DOM environment (document/body is undefined). Set enableBabylon=false for SSR.');
    }
    this.canvas = document.createElement('canvas');
    this.canvas.id = 'babylon-canvas';
    this.canvas.style.position = 'absolute';
    this.canvas.style.top = '0';
    this.canvas.style.left = '0';
    this.canvas.style.width = '100%';
    this.canvas.style.height = '100%';
    this.canvas.style.pointerEvents = 'none';
    this.canvas.style.zIndex = '2';
    document.body.appendChild(this.canvas);
    this.ready = this.initialize();
  }

  private async initialize(): Promise<void> {
    try {
      const module = await import('@babylonjs/core');
      if (this.disposed) return;
      this.module = module;

      if (this.options.backend === 'webgpu') {
        try {
          const webGpuEngine = new module.WebGPUEngine(this.canvas, { stencil: true });
          await webGpuEngine.initAsync();
          if (this.disposed) {
            webGpuEngine.dispose();
            return;
          }
          this.engine = webGpuEngine;
        } catch (error) {
          console.error('Kairo: Babylon WebGPU failed; falling back to WebGL.', error);
        }
        if (this.disposed) return;
      }

      if (!this.engine) {
        this.engine = new module.Engine(this.canvas, true, {
          preserveDrawingBuffer: this.options.preserveDrawingBuffer === true,
          stencil: true,
          alpha: true
        });
      }
      if (this.disposed) return;

      this.scene = new module.Scene(this.engine);
      this.scene.clearColor = new module.Color4(0, 0, 0, 0);
      const camera = new module.FreeCamera(
        'babylonCam',
        new module.Vector3(0, 6, 12),
        this.scene
      );
      camera.setTarget(module.Vector3.Zero());
    } catch (error) {
      console.error('Failed to initialize Babylon.js dual-engine layer:', error);
    }
  }

  public syncCamera(camera: THREE.Camera): void {
    const activeCamera = this.scene?.activeCamera;
    if (!this.module || !activeCamera) return;
    activeCamera.position.set(camera.position.x, camera.position.y, camera.position.z);
    const quaternion = camera.quaternion;
    const target = activeCamera as BABYLON.FreeCamera;
    if (!target.rotationQuaternion) {
      target.rotationQuaternion = new this.module.Quaternion();
    }
    target.rotationQuaternion.set(quaternion.x, quaternion.y, quaternion.z, quaternion.w);
  }

  public resize(camera: THREE.Camera): void {
    this.engine?.resize();
    if (this.scene?.activeCamera && 'fov' in camera && typeof camera.fov === 'number') {
      (this.scene.activeCamera as BABYLON.FreeCamera).fov = camera.fov * (Math.PI / 180);
    }
  }

  public render(): void {
    if (!this.scene) return;
    try {
      this.scene.render();
    } catch (error) {
      console.error('Babylon render error:', error);
    }
  }

  public dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    this.scene?.dispose();
    this.engine?.dispose();
    this.canvas.remove();
    this.scene = undefined;
    this.engine = undefined;
    this.module = undefined;
  }
}
