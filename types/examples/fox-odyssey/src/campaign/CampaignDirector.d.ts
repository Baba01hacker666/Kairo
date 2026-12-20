import type { DialogueSystem, QuestSystem } from '../../../../packages/core/src/index.js';
import { GameState, type BossId, type SaveData } from '../state.js';
export interface LevelEntryResult {
    entered: boolean;
    firstVisit: boolean;
    reason?: string;
}
export interface CampaignDirectorHooks {
    onToast?: (text: string, icon?: string) => void;
}
/**
 * Owns story checkpoints, act transitions, dialogue, and realm unlock rules.
 * Rendering and combat report events here instead of mutating chapter numbers.
 */
export declare class CampaignDirector {
    readonly state: GameState;
    private readonly quests;
    private readonly dialogue;
    private readonly hooks;
    constructor(state: GameState, quests: QuestSystem, dialogue: DialogueSystem, hooks?: CampaignDirectorHooks);
    /** Rebuild quest objectives from authoritative state without resetting them. */
    sync(): void;
    startNewGame(): void;
    continueGame(): SaveData | null;
    speakWithOwl(): void;
    recordBeastDefeat(id: number): boolean;
    getCreepersDefeated(): number;
    canChallengeBoss(id: BossId): boolean;
    canLightChimes(): boolean;
    recordBossDefeat(id: BossId): boolean;
    recordGeyser(x: number, z: number): boolean;
    /** The altar requires both a real geyser launch and presence at the summit. */
    recordAltarAttunement(): boolean;
    getLevelBarrier(targetLevel: number): string | null;
    canEnterLevel(targetLevel: number): boolean;
    /** Apply a realm checkpoint only after the portal rule has accepted entry. */
    enterLevel(targetLevel: number, force?: boolean): LevelEntryResult;
    playRealmIntro(level: number): void;
}
