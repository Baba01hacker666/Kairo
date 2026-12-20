import { AssetManager } from '../../assets/src/index.js';
import { DebugRenderer, ScreenRecorder } from '../../tools/src/index.js';
import type { KairoApp } from './KairoApp.js';
import { SaveSystem } from './SaveSystem.js';
import { SceneManager } from './SceneManager.js';
import { CutsceneManager } from './Cutscene.js';
/**
 * Lazy owner for optional application services. In particular, constructing an
 * AssetManager creates many loaders, so it must not happen for every game.
 */
export declare class AppServices {
    private readonly app;
    private readonly gameId;
    private saveSystem?;
    private sceneManager?;
    private cutsceneManager?;
    private assetManager?;
    private debugRendererInstance?;
    private screenRecorderInstance?;
    private canvas?;
    constructor(app: KairoApp, gameId: string);
    configureCanvas(canvas: HTMLCanvasElement): void;
    get save(): SaveSystem;
    get scenes(): SceneManager;
    get cutscene(): CutsceneManager;
    get assets(): AssetManager;
    get debugRenderer(): DebugRenderer;
    get screenRecorder(): ScreenRecorder;
    /** Dispose only services that were actually requested. */
    dispose(): void;
}
