import * as THREE from 'three';
import { Engine } from './Engine.js';
import { World, EntityHandle } from '../../ecs/src/index.js';
import { PhysicsWorld } from '../../physics/src/index.js';
import { CameraController, RenderPipeline, CpuProfileMap } from '../../renderer/src/index.js';
import type { PostAntialiasing } from '../../renderer/src/index.js';
import { InputManager } from '../../input/src/index.js';
import { AudioManager } from '../../audio/src/index.js';
import { UIManager } from '../../ui/src/index.js';
import type { DebugInspector, ScreenRecorder, DebugRenderer, GameBugDetector, VideoTimeline } from '../../tools/src/index.js';
import type { SaveSystem } from './SaveSystem.js';
import type { SceneManager } from './SceneManager.js';
import type { CutsceneManager } from './Cutscene.js';
import type { QuestSystem } from './QuestSystem.js';
import type { DialogueSystem } from './DialogueSystem.js';
import type { CombatSystem } from './Combat.js';
import type { TweenManager } from './Tween.js';
import type { CameraFX } from './CameraFX.js';
import type { InventorySystem } from './Inventory.js';
import type { TextManager } from './TextManager.js';
import type { VoiceManager } from '../../audio/src/index.js';
import { GameplaySystems } from './GameplaySystems.js';
import { AppServices } from './AppServices.js';
import type { AssetManager } from '../../assets/src/index.js';
import type * as BABYLON from '@babylonjs/core';
import { EngineDiagnostics } from './EngineDiagnostics.js';
import { AppVideoSuite } from './AppVideoSuite.js';
import { EntityFactory } from './EntityFactory.js';
import type { CreateBoxOptions, AttachPhysicsOptions, CreateBabylonBoxOptions, CreateBlock2DOptions, CreateText3DOptions } from './EntityFactory.js';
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
    enableBabylon?: boolean;
    rendererBackend?: 'webgl' | 'webgpu';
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
export declare class KairoApp {
    engine: Engine;
    world: World;
    physics: PhysicsWorld;
    scene: THREE.Scene;
    camera: THREE.Camera;
    cameraController: CameraController;
    config: KairoAppConfig;
    renderer: THREE.WebGLRenderer;
    pipeline: RenderPipeline;
    readonly diagnostics: EngineDiagnostics;
    readonly services: AppServices;
    get screenRecorder(): ScreenRecorder;
    get save(): SaveSystem;
    get scenes(): SceneManager;
    get cutscene(): CutsceneManager;
    get assets(): AssetManager;
    private babylonBridge?;
    get babylonEngine(): any;
    get babylonScene(): BABYLON.Scene | undefined;
    get babylonCanvas(): HTMLCanvasElement | undefined;
    get babylonModule(): typeof BABYLON | undefined;
    input: InputManager;
    audio: AudioManager;
    ui: UIManager;
    debug: DebugInspector;
    get debugRenderer(): DebugRenderer;
    readonly video: AppVideoSuite;
    readonly entities: EntityFactory;
    get videoTimeline(): VideoTimeline;
    bugDetector: GameBugDetector;
    readonly gameplay: GameplaySystems;
    get quests(): QuestSystem;
    get dialogue(): DialogueSystem;
    get combat(): CombatSystem;
    get tweens(): TweenManager;
    get cameraFX(): CameraFX;
    get inventory(): InventorySystem;
    get text(): TextManager;
    get voices(): VoiceManager;
    private sceneObstacles;
    private resumeAfterVisibility;
    private disposed;
    private readonly handleVisibilityChange;
    constructor(config?: KairoAppConfig | string);
    private readonly handleResize;
    /** Native mobile touch joystick & action buttons helper */
    mobileControls(): this;
    registerObstacle(object: THREE.Object3D): void;
    createEntity(name?: string): EntityHandle;
    createSharedContext(id: string, properties: Record<string, any>): import("../../ecs/src/index.js").SharedEntityContext<Record<string, any>>;
    createEntityWithSharedContext(contextId: string, name?: string): EntityHandle;
    audit(): import("../../tools/src/index.js").BugAuditReport;
    runFuzzTest(durationSeconds?: number): Promise<import("../../tools/src/index.js").FuzzTestResult>;
    toggleBugInspector(): void;
    clearObstacles(): void;
    setLighting(options: {
        sunPosition?: [number, number, number];
        sunColor?: number;
        sunIntensity?: number;
        ambientColor?: number;
        ambientIntensity?: number;
        ambient?: number | string;
        shadowMapSize?: number;
        shadowNormalBias?: number;
    }): {
        sun: THREE.DirectionalLight;
        ambient: THREE.AmbientLight;
    };
    isKeyDown(code: string): boolean;
    animate(target: any, keyframes: any, options?: any): any;
    onUpdate(callback: (dt: number) => void): () => void;
    onRender(callback: () => void): () => void;
    createProceduralTerrain(options: any): import("./index.js").TerrainResult;
    start(): Promise<void>;
    stop(): void;
    /** Release DOM listeners and GPU resources owned by the app. */
    dispose(): void;
    /** Mesh creation delegates; implementations live in EntityFactory. */
    createBox(opts: CreateBoxOptions): {
        mesh: THREE.Mesh<THREE.BoxGeometry, THREE.MeshStandardMaterial, THREE.Object3DEventMap>;
        rb: import("../../physics/src/index.js").RigidBody;
        col: import("../../physics/src/index.js").Collider;
        dispose: () => void;
    } | {
        mesh: THREE.Mesh<THREE.BoxGeometry, THREE.MeshStandardMaterial, THREE.Object3DEventMap>;
        rb?: undefined;
        col?: undefined;
        dispose?: undefined;
    };
    attachPhysics(mesh: THREE.Object3D, opts?: AttachPhysicsOptions): {
        mesh: THREE.Object3D<THREE.Object3DEventMap>;
        rb: import("../../physics/src/index.js").RigidBody;
        collider: import("../../physics/src/index.js").Collider;
        dispose: () => void;
    };
    createBabylonBox(opts: CreateBabylonBoxOptions): {
        mesh: BABYLON.Mesh;
        rb: import("../../physics/src/index.js").RigidBody;
        col: import("../../physics/src/index.js").Collider;
        dispose: () => void;
    } | {
        mesh: BABYLON.Mesh;
        dispose: () => void;
        rb?: undefined;
        col?: undefined;
    };
    setBackgroundImage(url: string, pixelArt?: boolean): void;
    createBlock2D(opts: CreateBlock2DOptions): {
        mesh: THREE.Mesh<THREE.PlaneGeometry, THREE.Material<THREE.MaterialEventMap>, THREE.Object3DEventMap>;
        rb: import("../../physics/src/index.js").RigidBody;
        col: import("../../physics/src/index.js").Collider;
        dispose: () => void;
    } | {
        mesh: THREE.Mesh<THREE.PlaneGeometry, THREE.Material<THREE.MaterialEventMap>, THREE.Object3DEventMap>;
        dispose: () => void;
        rb?: undefined;
        col?: undefined;
    };
    createText3D(opts: CreateText3DOptions): {
        mesh: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial, THREE.Object3DEventMap>;
        setText: (newText: string) => void;
        dispose: () => void;
    };
    /**
     * Capture a WebGL screenshot without requiring a preserved drawing buffer.
     * Rendering and reading happen in the same task, before the browser clears it.
     */
    captureScreenshot(filename?: string): string;
    /**
     * Start 60 FPS video recording of WebGL canvas stream
     */
    startRecording(fps?: number): boolean;
    /**
     * Stop video recording and download video file
     */
    stopRecording(filename?: string): Promise<Blob | null>;
    /**
     * Generate Real-Time CPU Execution Profile Map
     */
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
    createVideoTimeline(durationSeconds?: number): VideoTimeline;
    addCameraShot(time: number, duration: number, shotType: 'orbit' | 'pan' | 'dolly' | 'crane', config: any): void;
    addVideoOverlay(time: number, duration: number, url: string, maskConfig?: any): void;
    addVideoText(time: number, duration: number, text: string): void;
    addVideoTransition(time: number, duration: number, transitionType: 'wipeLeft' | 'wipeRight' | 'fadeBlack' | 'circleWipe' | 'glitch'): void;
    addVideoColorGrading(time: number, duration: number, preset: 'cinematicWarm' | 'cyberpunkNeon' | 'noir' | 'sepia' | 'vintage' | 'none'): void;
    playVideo(): void;
    pauseVideo(): void;
    seekVideo(timeSeconds: number): void;
    exportVideo(filename?: string): Promise<void>;
}
