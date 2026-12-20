import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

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
export class GraphicsEnvironment {
  private target: THREE.WebGLRenderTarget | null = null;
  private disposed = false;

  constructor(
    renderer: THREE.WebGLRenderer,
    private readonly scene: THREE.Scene,
    options: GraphicsEnvironmentOptions = {}
  ) {
    const room = new RoomEnvironment();
    const generator = new THREE.PMREMGenerator(renderer);
    try {
      this.target = generator.fromScene(room, 0.04, 0.1, 100, {
        size: Math.max(64, Math.round(options.size ?? 256))
      });
      this.scene.environment = this.target.texture;
      this.scene.environmentIntensity = Math.max(0, options.intensity ?? 0.65);
    } finally {
      // The baked target owns the GPU texture; the source scene and generator
      // do not need to remain alive for the lifetime of the application.
      room.dispose();
      generator.dispose();
    }
  }

  public setIntensity(intensity: number): void {
    this.scene.environmentIntensity = Math.max(0, intensity);
  }

  public dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    if (this.target) {
      if (this.scene.environment === this.target.texture) {
        this.scene.environment = null;
      }
      this.target.dispose();
      this.target = null;
    }
  }
}
