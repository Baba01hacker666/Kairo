import * as THREE from 'three';
import { Engine, EngineState } from './Engine.ts';
import { World, EntityHandle } from '@kairo/ecs';
import { PhysicsWorld } from '@kairo/physics';
import { Vector3 } from '@kairo/math';
import { CameraController, RenderPipeline, CpuProfileMap } from '@kairo/renderer';
import type { PostAntialiasing } from '@kairo/renderer';
import { GlobalInput, InputManager } from '@kairo/input';
import { GlobalAudio, AudioManager } from '@kairo/audio';
import { GlobalUI, UIManager } from '@kairo/ui';
import { GlobalDebugInspector, GlobalGameBugDetector } from '@kairo/tools';
import type { DebugInspector, ScreenRecorder, DebugRenderer, GameBugDetector, VideoTimeline } from '@kairo/tools';
import { Time } from './Time.ts';
import type { SaveSystem } from './SaveSystem.ts';
import type { SceneManager } from './SceneManager.ts';
import type { CutsceneManager } from './Cutscene.ts';
import type { QuestSystem } from './QuestSystem.ts';
import type { DialogueSystem } from './DialogueSystem.ts';
import type { CombatSystem } from './Combat.ts';
import type { TweenManager } from './Tween.ts';
import type { CameraFX } from './CameraFX.ts';
import type { InventorySystem } from './Inventory.ts';
import type { TextManager } from './TextManager.ts';
import type { VoiceManager } from '@kairo/audio';
import { GameplaySystems } from './GameplaySystems.ts';
import { AppServices } from './AppServices.ts';
import type { AssetManager } from '@kairo/assets';
import { animate } from 'motion';
import type * as BABYLON from '@babylonjs/core';
import { BabylonBridge } from './BabylonBridge.ts';
import { EngineDiagnostics } from './EngineDiagnostics.ts';
import { AppVideoSuite } from './AppVideoSuite.ts';
import { EntityFactory } from './EntityFactory.ts';
import type { CreateBoxOptions, AttachPhysicsOptions, CreateBabylonBoxOptions, CreateBlock2DOptions, CreateText3DOptions } from './EntityFactory.ts';

export interface KairoAppConfig {
  canvas?: HTMLCanvasElement | string;
  background?: string | number;
  gravity?: [number, number, number];
  shadows?: boolean;
  fogColor?: number | string;
  fogNear?: number;
  fogFar?: number;
  gameId?: string;
  mode?: '2d' | '3d';
  pixelArt?: boolean;
  orthoScale?: number;
  enableBabylon?: boolean; // Experimental dual-engine mode
  rendererBackend?: 'webgl' | 'webgpu'; // WebGPU support!
  /** Auto-tune resolution & shadow quality to hold a smooth frame rate (default: true). */
  adaptiveQuality?: boolean;
  /** Cap the initial device pixel ratio (default: 2). */
  maxPixelRatio?: number;
  /** Absolute resolution floor for adaptive quality (default: min(0.75, maxPixelRatio)). */
  minPixelRatio?: number;
  /** Post-process AA fallback. By default: none with MSAA, FXAA without it. */
  postAntialiasing?: PostAntialiasing;
  /** MSAA sample count for post-processing render targets (default: 4 when available). */
  renderSamples?: number;
  /** Bake local image-based lighting for PBR materials (default: true for 3D). */
  environment?: boolean;
  /** Image-based lighting strength (default: 0.65). */
  environmentIntensity?: number;
  /** Environment cubemap edge size; use 128 on constrained devices (default: 256). */
  environmentMapSize?: number;
  /** Enable MSAA where supported (default: true). */
  antialias?: boolean;
  /** Preserve WebGL pixels between frames. Only enable for external canvas readers (default: false). */
  preserveDrawingBuffer?: boolean;
  /** Pause the simulation while the document is hidden and resume it on return (default: false). */
  pauseOnHidden?: boolean;
}

/**
 * Modern High-Level Production Game Engine Wrapper
 * Manages Rendering, Camera, Physics, Input, Audio, UI, Profiler, ScreenRecorder, and Scene Lifecycle.
 */
export class KairoApp {
  public engine: Engine;
  public world: World;
  public physics: PhysicsWorld;
  public scene: THREE.Scene;
  public camera: THREE.Camera;
  public cameraController: CameraController;
  public config: KairoAppConfig;
  public renderer: THREE.WebGLRenderer;
  public pipeline: RenderPipeline;
  public readonly diagnostics: EngineDiagnostics;
  public readonly services: AppServices;
  public get screenRecorder(): ScreenRecorder { return this.services.screenRecorder; }
  public get save(): SaveSystem { return this.services.save; }
  public get scenes(): SceneManager { return this.services.scenes; }
  public get cutscene(): CutsceneManager { return this.services.cutscene; }
  public get assets(): AssetManager { return this.services.assets; }

  // Optional dual-engine integration, composed only when explicitly enabled.
  private babylonBridge?: BabylonBridge;
  public get babylonEngine(): any { return this.babylonBridge?.engine; }
  public get babylonScene(): BABYLON.Scene | undefined { return this.babylonBridge?.scene; }
  public get babylonCanvas(): HTMLCanvasElement | undefined { return this.babylonBridge?.canvas; }
  public get babylonModule(): typeof BABYLON | undefined { return this.babylonBridge?.module; }

  public input: InputManager = GlobalInput;
  public audio: AudioManager = GlobalAudio;
  public ui: UIManager = GlobalUI;
  public debug: DebugInspector = GlobalDebugInspector;
  public get debugRenderer(): DebugRenderer { return this.services.debugRenderer; }
  public readonly video: AppVideoSuite;
  public readonly entities: EntityFactory;
  public get videoTimeline(): VideoTimeline { return this.video.videoTimeline; }
  public bugDetector: GameBugDetector = GlobalGameBugDetector;
  
  // Optional gameplay services are lazy; the renderer does not pay for them.
  public readonly gameplay: GameplaySystems;
  public get quests(): QuestSystem { return this.gameplay.quests; }
  public get dialogue(): DialogueSystem { return this.gameplay.dialogue; }
  public get combat(): CombatSystem { return this.gameplay.combat; }
  public get tweens(): TweenManager { return this.gameplay.tweens; }
  public get cameraFX(): CameraFX { return this.gameplay.cameraFX; }
  public get inventory(): InventorySystem { return this.gameplay.inventory; }
  public get text(): TextManager { return this.gameplay.text; }
  public get voices(): VoiceManager { return this.gameplay.voices; }
  private sceneObstacles: THREE.Object3D[] = [];
  private resumeAfterVisibility = false;
  private disposed = false;

  private readonly handleVisibilityChange = (): void => {
    if (!this.config.pauseOnHidden || typeof document === 'undefined') return;
    if (document.hidden) {
      if (this.engine.state === EngineState.Running) {
        this.resumeAfterVisibility = true;
        this.engine.pause();
      }
    } else if (this.resumeAfterVisibility) {
      this.resumeAfterVisibility = false;
      this.engine.resume();
    }
  };

  constructor(config: KairoAppConfig | string = {}) {
    const opts: KairoAppConfig = typeof config === 'string' ? { canvas: config } : config;
    this.config = opts;
    this.services = new AppServices(this, opts.gameId || 'default');
    this.video = new AppVideoSuite(this);
    this.entities = new EntityFactory(this);
    this.gameplay = new GameplaySystems(this.audio);
    this.engine = new Engine();
    this.world = new World();
    this.world.setApp(this);
    
    // Setup physics
    this.physics = new PhysicsWorld();
    this.physics.gravity = opts.gravity ? new Vector3(...opts.gravity) : new Vector3(0, -9.81, 0);

    // Setup scene & environment
    this.scene = new THREE.Scene();
    const bgColor = opts.background ?? 0x09090b;
    this.scene.background = new THREE.Color(bgColor);

    if (opts.fogColor) {
      this.scene.fog = new THREE.Fog(
        new THREE.Color(opts.fogColor),
        opts.fogNear ?? 15,
        opts.fogFar ?? 65
      );
    }

    // Setup Canvas & Renderer
    let canvasObj: HTMLCanvasElement;
    if (typeof opts.canvas === 'string') {
      if (typeof document === 'undefined') {
        canvasObj = {} as any;
      } else {
        const el = document.getElementById(opts.canvas.replace('#', ''));
        if (!el) {
          throw new Error(`Canvas element with id "${opts.canvas}" was not found`);
        }
        if (!(el instanceof HTMLCanvasElement)) {
          throw new Error(`Element with id "${opts.canvas}" is not an HTMLCanvasElement`);
        }
        canvasObj = el;
      }
    } else if (opts.canvas) {
      canvasObj = opts.canvas;
    } else {
      canvasObj = typeof document !== 'undefined' ? document.createElement('canvas') : {} as any;
      if (typeof document !== 'undefined' && document.body) {
        document.body.appendChild(canvasObj);
      }
    }

    this.renderer = new THREE.WebGLRenderer({
      canvas: canvasObj,
      antialias: opts.antialias !== false,
      powerPreference: 'high-performance',
      alpha: true,
      // Screenshot capture renders immediately before reading the canvas, so
      // preserving a full drawing buffer every frame is unnecessary by default.
      preserveDrawingBuffer: opts.preserveDrawingBuffer === true
    });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    const maxPixelRatio = Math.max(0.5, opts.maxPixelRatio ?? 2);
    const minPixelRatio = Math.max(0.1, Math.min(maxPixelRatio, opts.minPixelRatio ?? 0.75));
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxPixelRatio));
    const nativeMsaa = this.renderer.getContext().getContextAttributes()?.antialias === true;
    const postAntialiasing = opts.postAntialiasing ?? (
      opts.antialias === false ? 'none' : (nativeMsaa ? 'none' : 'fxaa')
    );
    const renderSamples = opts.renderSamples ?? (
      opts.antialias === false ? 0 : Math.min(4, this.renderer.capabilities.maxSamples || 0)
    );
    
    // Set Three.js canvas CSS for layering
    if (canvasObj.style) {
      canvasObj.style.position = 'absolute';
      canvasObj.style.top = '0';
      canvasObj.style.left = '0';
      canvasObj.style.zIndex = '1';
    }

    // The optional renderer owns its canvas, async initialization and disposal.
    if (opts.enableBabylon) {
      this.babylonBridge = new BabylonBridge({
        backend: opts.rendererBackend,
        preserveDrawingBuffer: opts.preserveDrawingBuffer
      });
    }

    this.services.configureCanvas(canvasObj);

    // Setup Camera & Controller
    const aspect = window.innerWidth / window.innerHeight;
    if (this.config.mode === '2d') {
      const frustumSize = this.config.orthoScale ?? 10;
      this.camera = new THREE.OrthographicCamera(
        -frustumSize * aspect / 2, frustumSize * aspect / 2,
        frustumSize / 2, -frustumSize / 2,
        0.1, 1000
      );
      this.camera.position.set(0, 0, 10);
    } else {
      this.camera = new THREE.PerspectiveCamera(55, aspect, 0.1, 200);
      this.camera.position.set(0, 6, 12);
    }
    this.cameraController = new CameraController(this.camera);
    // Seed smooth lookAt from the camera's real forward direction (THREE Vector3).
    // Configuration is cheap; CameraFX and its tween manager remain lazy.
    const fxLookDir = new THREE.Vector3();
    this.gameplay.configureCamera(this.camera, {
      getLookTarget: () => {
        this.camera.getWorldDirection(fxLookDir);
        return {
          x: this.camera.position.x + fxLookDir.x,
          y: this.camera.position.y + fxLookDir.y,
          z: this.camera.position.z + fxLookDir.z
        };
      }
    });

    // Setup Render Pipeline
    this.pipeline = new RenderPipeline(
      this.renderer,
      this.scene,
      this.camera,
      opts.shadows !== false,
      {
        environment: opts.environment ?? (opts.mode !== '2d' && !opts.pixelArt),
        environmentIntensity: opts.environmentIntensity,
        environmentMapSize: opts.environmentMapSize,
        postAntialiasing,
        renderSamples,
        minPixelRatio
      }
    );
    this.pipeline.setAdaptiveQuality(opts.adaptiveQuality !== false);
    this.diagnostics = new EngineDiagnostics(this);
    if (opts.shadows !== false) {
      this.pipeline.setupLighting({});
    }

    window.addEventListener('resize', this.handleResize);
    window.addEventListener('orientationchange', this.handleResize);
    if (opts.pauseOnHidden && typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', this.handleVisibilityChange);
    }

    // Core loops
    this.engine.events.on('fixedUpdate', () => {
      // Physics advances on the fixed-timestep accumulator so it stays
      // deterministic and consistent with fixedUpdate gameplay systems.
      // The wrapper steps cannon internally at FIXED_TIMESTEP.
      this.physics.step(Time.fixedDeltaTime);
    });

    this.engine.events.on('update', (dt: number) => {
      // Only gameplay services requested by the game are ticked.
      this.gameplay.update(dt);

      if (this.cameraController.enabled) {
        this.cameraController.update(dt, this.sceneObstacles);
      }
      
      this.babylonBridge?.syncCamera(this.camera);
      
      this.input.endFrame();
    });

    this.engine.events.on('render', () => {
      this.pipeline.render();
      this.babylonBridge?.render();
      this.debug.update(this.pipeline.metrics, this.engine.activeScene.root.children.length);
    });

    // Expose global KairoAPI for external scripts/automation to generate videos and interact with the engine programmatically
    if (typeof window !== 'undefined') {
      (window as any).KairoAPI = {
        app: this,
        startVideoRecording: (fps: number = 60) => this.startRecording(fps),
        stopVideoRecording: (filename?: string) => this.stopRecording(filename),
        captureScreenshot: (filename?: string) => this.captureScreenshot(filename),
        recordGameplaySequence: async (durationMs: number, filename?: string) => {
          this.startRecording(60);
          await new Promise(resolve => setTimeout(resolve, durationMs));
          return await this.stopRecording(filename);
        }
      };
    }
  }

  private readonly handleResize = (): void => {
    const width = window.innerWidth;
    const height = window.innerHeight;
    const aspect = width / Math.max(1, height);

    if (this.camera instanceof THREE.PerspectiveCamera) {
      this.camera.aspect = aspect;
      this.camera.updateProjectionMatrix();
    } else if (this.camera instanceof THREE.OrthographicCamera) {
      const frustumSize = this.config.orthoScale ?? 10;
      this.camera.left = -frustumSize * aspect / 2;
      this.camera.right = frustumSize * aspect / 2;
      this.camera.top = frustumSize / 2;
      this.camera.bottom = -frustumSize / 2;
      this.camera.updateProjectionMatrix();
    }
    this.renderer.setSize(width, height);

    this.babylonBridge?.resize(this.camera);
  };

  /** Native mobile touch joystick & action buttons helper */
  public mobileControls(): this {
    if (this.input) {
      this.input.setupMobileControls();
    }
    return this;
  }

  public registerObstacle(object: THREE.Object3D): void {
    this.sceneObstacles.push(object);
  }

  public createEntity(name?: string): EntityHandle {
    return this.world.add(name);
  }

  public createSharedContext(id: string, properties: Record<string, any>) {
    return this.world.createSharedContext(id, properties);
  }

  public createEntityWithSharedContext(contextId: string, name?: string): EntityHandle {
    return this.world.entity(name).sharedContext(contextId);
  }

  public audit() {
    return this.bugDetector.audit(this);
  }

  public runFuzzTest(durationSeconds: number = 3.0) {
    return this.bugDetector.runFuzzTest(this, durationSeconds);
  }

  public toggleBugInspector(): void {
    this.bugDetector.toggleOverlay();
  }

  public clearObstacles(): void {
    this.sceneObstacles = [];
  }

  public setLighting(options: {
    sunPosition?: [number, number, number];
    sunColor?: number;
    sunIntensity?: number;
    ambientColor?: number;
    ambientIntensity?: number;
    ambient?: number | string;
    shadowMapSize?: number;
    shadowNormalBias?: number;
  }) {
    const ambientIntensity = typeof options.ambient === 'number' ? options.ambient : options.ambientIntensity;
    return this.pipeline.setupLighting({
      ...options,
      ambientIntensity,
      shadows: this.config.shadows !== false
    });
  }

  public isKeyDown(code: string): boolean {
    return this.input.isKeyDown(code);
  }

  public animate(target: any, keyframes: any, options?: any): any {
    return animate(target, keyframes, options);
  }

  public onUpdate(callback: (dt: number) => void): () => void {
    return this.engine.events.on('update', callback);
  }

  public onRender(callback: () => void): () => void {
    return this.engine.events.on('render', callback);
  }

  public createProceduralTerrain(options: any) {
    return this.entities.createProceduralTerrain(options);
  }

  public async start() {
    if (this.disposed) throw new Error('Cannot restart a disposed KairoApp instance.');
    this.audio.setupUserGestureUnlock();
    // Avoid a microtask delay for the default non-Babylon path.
    if (this.babylonBridge) await this.babylonBridge.ready;
    if (this.disposed) return;

    // Three.js currently uses its WebGL renderer for both backend settings.
    this.engine.start();
  }

  public stop() {
    this.resumeAfterVisibility = false;
    this.engine.stop();
  }

  /** Release DOM listeners and GPU resources owned by the app. */
  public dispose(): void {
    if (this.disposed) return;
    this.stop();
    this.disposed = true;
    window.removeEventListener('resize', this.handleResize);
    window.removeEventListener('orientationchange', this.handleResize);
    if (typeof document !== 'undefined') {
      document.removeEventListener('visibilitychange', this.handleVisibilityChange);
    }
    this.services.dispose();
    this.pipeline.dispose();
    this.babylonBridge?.dispose();
    this.renderer.dispose();
    if (typeof window !== 'undefined' && (window as any).KairoAPI?.app === this) {
      delete (window as any).KairoAPI;
    }
  }

  /** Mesh creation delegates; implementations live in EntityFactory. */
  public createBox(opts: CreateBoxOptions) {
    return this.entities.createBox(opts);
  }

  public attachPhysics(mesh: THREE.Object3D, opts: AttachPhysicsOptions = {}) {
    return this.entities.attachPhysics(mesh, opts);
  }

  public createBabylonBox(opts: CreateBabylonBoxOptions) {
    return this.entities.createBabylonBox(opts);
  }

  public setBackgroundImage(url: string, pixelArt: boolean = false): void {
    this.entities.setBackgroundImage(url, pixelArt);
  }

  public createBlock2D(opts: CreateBlock2DOptions) {
    return this.entities.createBlock2D(opts);
  }

  public createText3D(opts: CreateText3DOptions) {
    return this.entities.createText3D(opts);
  }

  /**
   * Capture a WebGL screenshot without requiring a preserved drawing buffer.
   * Rendering and reading happen in the same task, before the browser clears it.
   */
  public captureScreenshot(filename?: string): string {
    this.pipeline.postProcessing.render(0);
    return this.screenRecorder.captureScreenshot(filename);
  }

  /**
   * Start 60 FPS video recording of WebGL canvas stream
   */
  public startRecording(fps: number = 60): boolean {
    return this.screenRecorder.startRecording(fps);
  }

  /**
   * Stop video recording and download video file
   */
  public stopRecording(filename?: string): Promise<Blob | null> {
    return this.screenRecorder.stopRecording(filename);
  }

  /**
   * Generate Real-Time CPU Execution Profile Map
   */
  public getCpuProfileMap(): CpuProfileMap {
    return this.diagnostics.getCpuProfileMap();
  }

  public getMemoryMapDump() {
    return this.diagnostics.getMemoryMapDump();
  }

  // Optional video-editing delegates; the timeline itself is lazy.
  public createVideoTimeline(durationSeconds: number = 10.0): VideoTimeline {
    return this.video.createVideoTimeline(durationSeconds);
  }

  public addCameraShot(time: number, duration: number, shotType: 'orbit' | 'pan' | 'dolly' | 'crane', config: any): void {
    this.video.addCameraShot(time, duration, shotType, config);
  }

  public addVideoOverlay(time: number, duration: number, url: string, maskConfig?: any): void {
    this.video.addVideoOverlay(time, duration, url, maskConfig);
  }

  public addVideoText(time: number, duration: number, text: string): void {
    this.video.addVideoText(time, duration, text);
  }

  public addVideoTransition(time: number, duration: number, transitionType: 'wipeLeft' | 'wipeRight' | 'fadeBlack' | 'circleWipe' | 'glitch'): void {
    this.video.addVideoTransition(time, duration, transitionType);
  }

  public addVideoColorGrading(time: number, duration: number, preset: 'cinematicWarm' | 'cyberpunkNeon' | 'noir' | 'sepia' | 'vintage' | 'none'): void {
    this.video.addVideoColorGrading(time, duration, preset);
  }

  public playVideo(): void { this.video.playVideo(); }
  public pauseVideo(): void { this.video.pauseVideo(); }
  public seekVideo(timeSeconds: number): void { this.video.seekVideo(timeSeconds); }

  public exportVideo(filename: string = 'kairo-video-edit.webm'): Promise<void> {
    return this.video.exportVideo(filename);
  }
}


