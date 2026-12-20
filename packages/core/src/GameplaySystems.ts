import { AudioManager, VoiceManager } from '@kairo/audio';
import { QuestSystem } from './QuestSystem.ts';
import { DialogueSystem } from './DialogueSystem.ts';
import { CombatSystem } from './Combat.ts';
import { TweenManager } from './Tween.ts';
import { CameraFX, CameraFXConfig, CameraLike } from './CameraFX.ts';
import { InventorySystem } from './Inventory.ts';
import { TextManager } from './TextManager.ts';

/**
 * Lazy ownership boundary for optional gameplay features.
 *
 * Rendering a scene does not require quests, dialogue, combat, inventory, text,
 * or voice services. They are created on first access and only initialized
 * systems are ticked. KairoApp keeps compatibility getters for the familiar API.
 */
export class GameplaySystems {
  private questSystem?: QuestSystem;
  private dialogueSystem?: DialogueSystem;
  private combatSystem?: CombatSystem;
  private tweenManager?: TweenManager;
  private cameraEffects?: CameraFX;
  private inventorySystem?: InventorySystem;
  private textManager?: TextManager;
  private voiceManager?: VoiceManager;
  private camera?: CameraLike;
  private cameraConfig: CameraFXConfig = {};

  constructor(private readonly audio: AudioManager) {}

  public configureCamera(camera: CameraLike, config: CameraFXConfig = {}): void {
    this.camera = camera;
    this.cameraConfig = config;
  }

  public get quests(): QuestSystem {
    return this.questSystem ??= new QuestSystem();
  }

  public get dialogue(): DialogueSystem {
    if (!this.dialogueSystem) {
      this.dialogueSystem = new DialogueSystem();
      this.dialogueSystem.setTextManager(this.text);
      this.dialogueSystem.setVoiceManager(this.voices);
    }
    return this.dialogueSystem;
  }

  public get combat(): CombatSystem {
    return this.combatSystem ??= new CombatSystem();
  }

  public get tweens(): TweenManager {
    return this.tweenManager ??= new TweenManager();
  }

  public get cameraFX(): CameraFX {
    if (!this.cameraEffects) {
      if (!this.camera) throw new Error('CameraFX requires a configured camera.');
      this.cameraEffects = new CameraFX(this.camera, this.tweens, this.cameraConfig);
    }
    return this.cameraEffects;
  }

  public get inventory(): InventorySystem {
    return this.inventorySystem ??= new InventorySystem();
  }

  public get text(): TextManager {
    return this.textManager ??= new TextManager();
  }

  public get voices(): VoiceManager {
    return this.voiceManager ??= new VoiceManager(this.audio);
  }

  /** Tick only services that the game actually requested. */
  public update(dt: number): void {
    this.tweenManager?.update(dt);
    this.dialogueSystem?.update(dt);
    this.combatSystem?.update(dt);
    this.cameraEffects?.update(dt);
  }
}
