import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutlinePass } from 'three/examples/jsm/postprocessing/OutlinePass.js';
import { FilmPass } from 'three/examples/jsm/postprocessing/FilmPass.js';
import { RenderPixelatedPass } from 'three/examples/jsm/postprocessing/RenderPixelatedPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { FXAAPass } from 'three/examples/jsm/postprocessing/FXAAPass.js';
import { SMAAPass } from 'three/examples/jsm/postprocessing/SMAAPass.js';
import type { Pass } from 'three/examples/jsm/postprocessing/Pass.js';

export type PostAntialiasing = 'none' | 'fxaa' | 'smaa';

export interface PostProcessOptions {
  /** Post AA is useful when the default framebuffer did not receive MSAA. */
  antialias?: PostAntialiasing;
  /** Multisample count for offscreen targets (0 disables target MSAA). */
  samples?: number;
}

/** Lazy, explicitly disposed post-processing resources. */
export class PostProcessManager {
  private composer: EffectComposer | null = null;
  private bloomPass: UnrealBloomPass | null = null;
  private outlinePass: OutlinePass | null = null;
  private filmPass: FilmPass | null = null;
  private pixelatedPass: RenderPixelatedPass | null = null;
  private outputPass: OutputPass | null = null;
  private antialiasPass: FXAAPass | SMAAPass | null = null;
  private disposed = false;
  private readonly antialias: PostAntialiasing;
  private readonly samples: number;

  public enabled = false;

  private getViewportSize(): { width: number; height: number } {
    const canvas = this.renderer.domElement;
    return {
      width: Math.max(1, canvas?.clientWidth || (typeof window === 'undefined' ? 1 : window.innerWidth)),
      height: Math.max(1, canvas?.clientHeight || (typeof window === 'undefined' ? 1 : window.innerHeight))
    };
  }

  private readonly handleResize = (): void => {
    if (!this.composer) return;
    const { width, height } = this.getViewportSize();
    this.composer.setSize(width, height);
  };

  constructor(
    private readonly renderer: THREE.WebGLRenderer,
    private readonly scene: THREE.Scene,
    private readonly camera: THREE.Camera,
    options: PostProcessOptions = {}
  ) {
    this.antialias = options.antialias ?? 'none';
    this.samples = Math.max(0, Math.floor(options.samples ?? 0));
    this.enabled = this.antialias !== 'none';
    // Full-resolution targets are deferred until an effect is actually used.
    if (typeof window !== 'undefined') {
      window.addEventListener('resize', this.handleResize);
    }
  }

  private ensureComposer(): EffectComposer | null {
    if (this.disposed) return null;
    if (this.composer) return this.composer;

    const { width, height } = this.getViewportSize();
    const ratio = this.renderer.getPixelRatio();
    const target = new THREE.WebGLRenderTarget(width * ratio, height * ratio, {
      type: THREE.HalfFloatType,
      samples: this.samples
    });
    target.texture.name = 'Kairo.Composer';
    const composer = new EffectComposer(this.renderer, target);
    composer.addPass(new RenderPass(this.scene, this.camera));

    if (this.antialias === 'fxaa') {
      this.antialiasPass = new FXAAPass();
      composer.addPass(this.antialiasPass);
    } else if (this.antialias === 'smaa') {
      this.antialiasPass = new SMAAPass();
      composer.addPass(this.antialiasPass);
    }

    this.outputPass = new OutputPass();
    composer.addPass(this.outputPass);
    composer.setSize(width, height);
    this.composer = composer;
    return composer;
  }

  private addPass(pass: Pass): void {
    const composer = this.ensureComposer();
    if (!composer) return;
    composer.addPass(pass);
    // Effects run before AA; OutputPass always remains last.
    composer.passes.splice(composer.passes.indexOf(pass), 1);
    const anchor = this.antialiasPass || this.outputPass;
    const anchorIndex = anchor ? composer.passes.indexOf(anchor) : composer.passes.length;
    composer.passes.splice(Math.max(0, anchorIndex), 0, pass);
    const ratio = this.renderer.getPixelRatio();
    const { width, height } = this.getViewportSize();
    pass.setSize(width * ratio, height * ratio);
  }

  private getBloomPass(): UnrealBloomPass | null {
    if (this.disposed) return null;
    if (!this.bloomPass) {
      const { width, height } = this.getViewportSize();
      this.bloomPass = new UnrealBloomPass(new THREE.Vector2(width, height), 1.5, 0.4, 0.85);
      this.bloomPass.enabled = false;
      this.addPass(this.bloomPass);
    }
    return this.bloomPass;
  }

  private getOutlinePass(): OutlinePass | null {
    if (this.disposed) return null;
    if (!this.outlinePass) {
      const { width, height } = this.getViewportSize();
      this.outlinePass = new OutlinePass(new THREE.Vector2(width, height), this.scene, this.camera);
      this.outlinePass.edgeStrength = 3.0;
      this.outlinePass.edgeGlow = 0.5;
      this.outlinePass.edgeThickness = 1.0;
      this.outlinePass.visibleEdgeColor.set('#ffffff');
      this.outlinePass.hiddenEdgeColor.set('#222222');
      this.outlinePass.enabled = false;
      this.addPass(this.outlinePass);
    }
    return this.outlinePass;
  }

  private getFilmPass(): FilmPass | null {
    if (this.disposed) return null;
    if (!this.filmPass) {
      this.filmPass = new FilmPass();
      this.filmPass.enabled = false;
      this.addPass(this.filmPass);
    }
    return this.filmPass;
  }

  private getPixelatedPass(): RenderPixelatedPass | null {
    if (this.disposed) return null;
    if (!this.pixelatedPass) {
      this.pixelatedPass = new RenderPixelatedPass(6, this.scene, this.camera);
      this.pixelatedPass.enabled = false;
      this.addPass(this.pixelatedPass);
    }
    return this.pixelatedPass;
  }

  public render(dt: number): void {
    if (!this.enabled) {
      this.renderer.render(this.scene, this.camera);
      return;
    }
    const composer = this.ensureComposer();
    if (composer) composer.render(dt);
    else this.renderer.render(this.scene, this.camera);
  }

  public setPixelRatio(ratio: number): void {
    this.composer?.setPixelRatio(ratio);
  }

  public dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    if (typeof window !== 'undefined') {
      window.removeEventListener('resize', this.handleResize);
    }
    if (this.composer) {
      // EffectComposer owns its buffers/copy pass, not the added passes.
      for (const pass of this.composer.passes) pass.dispose();
      this.composer.passes.length = 0;
      this.composer.dispose();
    }
    this.composer = null;
    this.bloomPass = null;
    this.outlinePass = null;
    this.filmPass = null;
    this.pixelatedPass = null;
    this.outputPass = null;
    this.antialiasPass = null;
    this.enabled = false;
  }

  public toggleBloom(enabled: boolean, intensity: number = 1.5): void {
    if (!enabled && !this.bloomPass) return;
    const pass = this.getBloomPass();
    if (!pass) return;
    pass.enabled = enabled;
    pass.strength = intensity;
    this.checkEnabled();
  }

  public toggleFilmGrain(enabled: boolean): void {
    if (!enabled && !this.filmPass) return;
    const pass = this.getFilmPass();
    if (!pass) return;
    pass.enabled = enabled;
    this.checkEnabled();
  }

  public togglePixelation(enabled: boolean, pixelSize: number = 6): void {
    if (!enabled && !this.pixelatedPass) return;
    const pass = this.getPixelatedPass();
    if (!pass) return;
    pass.enabled = enabled;
    pass.setPixelSize(pixelSize);
    this.checkEnabled();
  }

  public setSelectionOutline(objects: THREE.Object3D[], color: string = '#ffffff'): void {
    if (objects.length > 0) {
      const pass = this.getOutlinePass();
      if (!pass) return;
      pass.enabled = true;
      pass.selectedObjects = objects;
      pass.visibleEdgeColor.set(color);
      this.enabled = true;
    } else if (this.outlinePass) {
      this.outlinePass.enabled = false;
      this.outlinePass.selectedObjects = [];
      this.checkEnabled();
    }
  }

  private checkEnabled(): void {
    this.enabled = this.antialias !== 'none' || Boolean(
      this.bloomPass?.enabled ||
      this.filmPass?.enabled ||
      this.pixelatedPass?.enabled ||
      this.outlinePass?.enabled
    );
  }
}
