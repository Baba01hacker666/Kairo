import type { QuestSystem } from '../../../packages/core/src/index.js';
import type { GameState } from './state.js';
/** One quest per story act; realm travel alone never completes a boss objective. */
export declare const CHAPTER_QUESTS: Record<number, string>;
export declare function questForChapter(chapter: number): string;
export declare function registerFoxQuests(quests: QuestSystem): void;
/** Re-derive every objective from persisted checkpoints; safe after Continue. */
export declare function syncFoxQuestProgress(quests: QuestSystem, state: GameState): void;
