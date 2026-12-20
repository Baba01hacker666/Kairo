import { AudioManager, VoiceManager } from '../../audio/src/index.js';
import { QuestSystem } from './QuestSystem.js';
import { DialogueSystem } from './DialogueSystem.js';
import { CombatSystem } from './Combat.js';
import { TweenManager } from './Tween.js';
import { CameraFX, CameraFXConfig, CameraLike } from './CameraFX.js';
import { InventorySystem } from './Inventory.js';
import { TextManager } from './TextManager.js';
/**
 * Lazy ownership boundary for optional gameplay features.
 *
 * Rendering a scene does not require quests, dialogue, combat, inventory, text,
 * or voice services. They are created on first access and only initialized
 * systems are ticked. KairoApp keeps compatibility getters for the familiar API.
 */
export declare class GameplaySystems {
    private readonly audio;
    private questSystem?;
    private dialogueSystem?;
    private combatSystem?;
    private tweenManager?;
    private cameraEffects?;
    private inventorySystem?;
    private textManager?;
    private voiceManager?;
    private camera?;
    private cameraConfig;
    constructor(audio: AudioManager);
    configureCamera(camera: CameraLike, config?: CameraFXConfig): void;
    get quests(): QuestSystem;
    get dialogue(): DialogueSystem;
    get combat(): CombatSystem;
    get tweens(): TweenManager;
    get cameraFX(): CameraFX;
    get inventory(): InventorySystem;
    get text(): TextManager;
    get voices(): VoiceManager;
    /** Tick only services that the game actually requested. */
    update(dt: number): void;
}
