import { AssetManager } from '@kairo/assets';
import { DebugRenderer, ScreenRecorder } from '@kairo/tools';
import type { KairoApp } from './KairoApp.ts';
import { SaveSystem } from './SaveSystem.ts';
import { SceneManager } from './SceneManager.ts';
import { CutsceneManager } from './Cutscene.ts';

/**
 * Lazy owner for optional application services. In particular, constructing an
 * AssetManager creates many loaders, so it must not happen for every game.
 */
export class AppServices {
  private saveSystem?: SaveSystem;
  private sceneManager?: SceneManager;
  private cutsceneManager?: CutsceneManager;
  private assetManager?: AssetManager;
  private debugRendererInstance?: DebugRenderer;
  private screenRecorderInstance?: ScreenRecorder;
  private canvas?: HTMLCanvasElement;

  constructor(
    private readonly app: KairoApp,
    private readonly gameId: string
  ) {}

  public configureCanvas(canvas: HTMLCanvasElement): void {
    this.canvas = canvas;
  }

  public get save(): SaveSystem {
    return this.saveSystem ??= new SaveSystem(this.gameId);
  }

  public get scenes(): SceneManager {
    return this.sceneManager ??= new SceneManager(this.app);
  }

  public get cutscene(): CutsceneManager {
    return this.cutsceneManager ??= new CutsceneManager(this.app);
  }

  public get assets(): AssetManager {
    return this.assetManager ??= new AssetManager();
  }

  public get debugRenderer(): DebugRenderer {
    return this.debugRendererInstance ??= new DebugRenderer(this.app);
  }

  public get screenRecorder(): ScreenRecorder {
    if (!this.canvas) throw new Error('ScreenRecorder requires a configured canvas.');
    return this.screenRecorderInstance ??= new ScreenRecorder(this.canvas);
  }

  /** Dispose only services that were actually requested. */
  public dispose(): void {
    this.screenRecorderInstance?.dispose();
    this.debugRendererInstance?.dispose();
  }
}
