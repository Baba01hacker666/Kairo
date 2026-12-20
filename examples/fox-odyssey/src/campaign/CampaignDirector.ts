import type { DialogueSystem, QuestSystem } from '@kairo/core';
import { GameState, type BossId, type SaveData } from '../state.ts';
import { questForChapter, registerFoxQuests, syncFoxQuestProgress } from '../quests.ts';
import { STORY_SCRIPTS } from './story.ts';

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
export class CampaignDirector {
  constructor(
    public readonly state: GameState,
    private readonly quests: QuestSystem,
    private readonly dialogue: DialogueSystem,
    private readonly hooks: CampaignDirectorHooks = {}
  ) {
    registerFoxQuests(quests);
    dialogue.typewriterCps = 0;
    dialogue.registerAll(STORY_SCRIPTS);

    state.on('chapter_changed', chapter => {
      quests.start(questForChapter(chapter));
    });
    state.on('owl_met', () => this.sync());
    state.on('beast_defeated', () => this.sync());
    state.on('boss_defeated', () => this.sync());
    state.on('acorn_collected', () => this.sync());
    state.on('wisp_collected', () => this.sync());
    state.on('chime_lit', count => {
      this.sync();
      if (count === 4 && state.brambleDefeated && !state.grottoEntered) {
        dialogue.play('chimes_complete');
        hooks.onToast?.('The northern Grotto gateway is open!', '🔔');
      }
    });
    state.on('game_won', () => this.sync());
  }

  /** Rebuild quest objectives from authoritative state without resetting them. */
  public sync(): void {
    syncFoxQuestProgress(this.quests, this.state);
    this.quests.start(questForChapter(this.state.currentChapter));
  }

  public startNewGame(): void {
    this.state.clearSaveData();
    this.quests.reset();
    this.sync();
    this.dialogue.play('intro');
  }

  public continueGame(): SaveData | null {
    const save = this.state.loadGame();
    if (!save) return null;
    this.quests.reset();
    this.sync();
    this.dialogue.play('returning');
    return save;
  }

  public speakWithOwl(): void {
    this.state.markOwlMet();
    this.dialogue.play(`owl_${this.state.deriveChapter()}`);
  }

  public recordBeastDefeat(id: number): boolean {
    return this.state.recordBeastDefeat(id);
  }

  public getCreepersDefeated(): number {
    const identified = [1, 2, 3, 4].filter(id => this.state.defeatedBeastIds.has(id)).length;
    const legacy = this.state.defeatedBeastIds.size === 0 ? this.state.beastsDefeated : 0;
    return Math.min(3, Math.max(identified, legacy));
  }

  public canChallengeBoss(id: BossId): boolean {
    if (id === 'bramble') return this.state.owlMet && this.getCreepersDefeated() >= 3;
    if (id === 'leviathan') return this.state.grottoEntered;
    return this.state.altarAttuned;
  }

  public canLightChimes(): boolean {
    return this.state.brambleDefeated;
  }

  public recordBossDefeat(id: BossId): boolean {
    if (!this.canChallengeBoss(id) || !this.state.markBossDefeated(id)) return false;

    if (id === 'bramble') this.state.setChapter(2);
    if (id === 'leviathan') this.state.setChapter(4);
    if (id === 'behemoth') {
      this.state.setChapter(4);
      this.state.completeCampaign();
    }

    this.sync();
    // Players may explore and ring chimes before the Golem; preserve that story
    // beat instead of telling them to complete an already-finished objective.
    if (id === 'bramble' && this.state.litChimeIds.size === 4) {
      this.dialogue.play([...STORY_SCRIPTS.boss_bramble, ...STORY_SCRIPTS.chimes_complete]);
      this.hooks.onToast?.('The northern Grotto gateway is open!', '🔔');
    } else {
      this.dialogue.play(`boss_${id}`);
    }
    return true;
  }

  public recordGeyser(x: number, z: number): boolean {
    if (this.state.geyserUsed || Math.hypot(x, z - 12) > 6) return false;
    this.state.geyserUsed = true;
    this.state.saveGame();
    this.sync();
    return true;
  }

  /** The altar requires both a real geyser launch and presence at the summit. */
  public recordAltarAttunement(): boolean {
    if (this.state.currentLevel !== 2 || !this.state.geyserUsed || this.state.altarAttuned) return false;
    this.state.altarAttuned = true;
    this.state.saveGame();
    this.sync();
    this.dialogue.play('altar_attuned');
    this.hooks.onToast?.('The Moon Altar breaks the Behemoth’s seal!', '💎');
    return true;
  }

  public getLevelBarrier(targetLevel: number): string | null {
    if (targetLevel === 1) return null;
    if (targetLevel === 3) {
      if (!this.state.brambleDefeated) return 'Cleanse the Bramblewood Golem before entering the Grotto.';
      const remaining = Math.max(0, 4 - this.state.litChimeIds.size);
      if (remaining > 0) return `Awaken ${remaining} more Ancient Chime${remaining === 1 ? '' : 's'} to open the Grotto.`;
      return null;
    }
    if (targetLevel === 2) {
      return this.state.leviathanDefeated
        ? null
        : 'The crystalline barrier answers only to the cleansed Leviathan.';
    }
    return 'That realm does not exist.';
  }

  public canEnterLevel(targetLevel: number): boolean {
    return this.getLevelBarrier(targetLevel) === null;
  }

  /** Apply a realm checkpoint only after the portal rule has accepted entry. */
  public enterLevel(targetLevel: number, force: boolean = false): LevelEntryResult {
    const reason = this.getLevelBarrier(targetLevel);
    if (!force && reason) return { entered: false, firstVisit: false, reason };

    const firstVisit = targetLevel === 3
      ? !this.state.grottoEntered
      : targetLevel === 2 ? !this.state.peaksEntered : false;

    if (targetLevel === 3) this.state.grottoEntered = true;
    if (targetLevel === 2) this.state.peaksEntered = true;
    this.state.setLevel(targetLevel);
    this.state.setChapter(this.state.deriveChapter());
    this.state.saveGame();
    this.sync();
    return { entered: true, firstVisit };
  }

  public playRealmIntro(level: number): void {
    if (level === 3) this.dialogue.play('realm_grotto');
    else if (level === 2) this.dialogue.play('realm_peaks');
  }
}
