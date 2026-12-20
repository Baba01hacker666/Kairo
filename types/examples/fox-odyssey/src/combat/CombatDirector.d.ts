import { GameState, type BossId } from '../state.js';
import type { FoxPlayer } from '../player/FoxPlayer.js';
import { ShadowBeastManager, type ShadowBeast } from '../entities/ShadowBeasts.js';
import type { BrambleGolem } from '../entities/BrambleGolem.js';
import type { AbyssalLeviathan } from '../entities/AbyssalLeviathan.js';
export interface CombatDirectorHooks {
    onAttack?: (kind: 'pounce' | 'spirit', hit: boolean) => void;
    onBeastDefeated?: (beast: ShadowBeast) => void;
    onBossHit?: (id: BossId, hp: number, maxHp: number) => void;
    onBossDefeated?: (id: BossId) => void;
    canDamageBoss?: (id: BossId) => boolean;
    onBossBlocked?: (id: BossId) => void;
}
/** Coordinates input actions, hit tests, damage, and encounter rewards. */
export declare class CombatDirector {
    private readonly state;
    private readonly player;
    private readonly beasts;
    private readonly golem;
    private readonly leviathan;
    private readonly hooks;
    constructor(state: GameState, player: FoxPlayer, beasts: ShadowBeastManager, golem: BrambleGolem, leviathan: AbyssalLeviathan, hooks?: CombatDirectorHooks);
    performPounce(): boolean;
    performSpiritCall(): boolean;
    restoreEncounters(): void;
    resetEncounters(): void;
    private canDamageBoss;
    private syncBossHealth;
}
