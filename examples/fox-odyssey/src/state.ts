import type { HealthComponent } from '@kairo/core';

export type BossId = 'bramble' | 'leviathan' | 'behemoth';

export interface SaveData {
  acornsCollected: number;
  collectedAcornIds: number[];
  collectedWispIds: number[];
  litChimeIds: number[];
  ducksFollowing: boolean;
  isGoldenForm: boolean;
  playerPos: [number, number, number];
  currentLevel?: number;
  currentChapter?: number;
  hearts?: number;
  beastsDefeated?: number;
  campaignVersion?: number;
  owlMet?: boolean;
  brambleDefeated?: boolean;
  leviathanDefeated?: boolean;
  behemothDefeated?: boolean;
  grottoEntered?: boolean;
  peaksEntered?: boolean;
  altarAttuned?: boolean;
  geyserUsed?: boolean;
  defeatedBeastIds?: number[];
  brambleHp?: number;
  leviathanHp?: number;
  behemothHp?: number;
  timestamp: number;
}

const finiteNumber = (value: unknown, fallback: number): number =>
  typeof value === 'number' && Number.isFinite(value) ? value : fallback;

const clampInteger = (value: unknown, fallback: number, minimum: number, maximum: number): number =>
  Math.max(minimum, Math.min(maximum, Math.floor(finiteNumber(value, fallback))));

const validIds = (value: unknown, maximum: number, minimum: number = 0): number[] => {
  if (!Array.isArray(value)) return [];
  return Array.from(new Set(value.filter((id): id is number =>
    typeof id === 'number' && Number.isInteger(id) && id >= minimum && id < maximum
  )));
};

/** Parse and sanitize untrusted localStorage data before it reaches game systems. */
export function parseSaveData(raw: string | null): SaveData | null {
  if (!raw) return null;
  try {
    const data = JSON.parse(raw) as Partial<SaveData> | null;
    if (!data || typeof data !== 'object' || Array.isArray(data) ||
        typeof data.timestamp !== 'number' || !Number.isFinite(data.timestamp)) return null;

    const collectedAcornIds = validIds(data.collectedAcornIds, 20);
    const collectedWispIds = validIds(data.collectedWispIds, 5);
    const litChimeIds = validIds(data.litChimeIds, 5, 1);
    const defeatedBeastIds = validIds(data.defeatedBeastIds, 9, 1);
    const rawPosition = data.playerPos;
    const playerPos: [number, number, number] = Array.isArray(rawPosition) && rawPosition.length === 3
      ? [finiteNumber(rawPosition[0], 0), finiteNumber(rawPosition[1], 0.5), finiteNumber(rawPosition[2], 8)]
      : [0, 0.5, 8];
    const rawLevel = Math.floor(finiteNumber(data.currentLevel, 1));
    const savedLevel = clampInteger(data.currentLevel, 1, 1, 3);

    // Version-1 saves did not store encounter flags. Preserve their realm
    // access, but never interpret a wisp collection as proof of a boss kill.
    // Invalid out-of-range levels must not manufacture progression during clamping.
    const peaksEntered = data.peaksEntered === true || rawLevel === 2;
    const grottoEntered = data.grottoEntered === true || rawLevel === 3 || peaksEntered;
    const leviathanDefeated = data.leviathanDefeated === true || peaksEntered;
    const brambleDefeated = data.brambleDefeated === true || grottoEntered;
    const behemothDefeated = data.behemothDefeated === true;
    const altarAttuned = data.altarAttuned === true || behemothDefeated;
    const currentChapter = behemothDefeated || leviathanDefeated || peaksEntered
      ? 4
      : grottoEntered ? 3 : brambleDefeated ? 2 : 1;

    return {
      acornsCollected: collectedAcornIds.length,
      collectedAcornIds,
      collectedWispIds,
      litChimeIds,
      defeatedBeastIds,
      ducksFollowing: data.ducksFollowing === true,
      // Golden Form is exclusively the Behemoth finale reward in campaign v2.
      isGoldenForm: behemothDefeated,
      playerPos,
      currentLevel: savedLevel,
      currentChapter,
      hearts: clampInteger(data.hearts, 3, 0, 3),
      beastsDefeated: Math.max(
        defeatedBeastIds.length,
        clampInteger(data.beastsDefeated, 0, 0, Number.MAX_SAFE_INTEGER)
      ),
      campaignVersion: 2,
      owlMet: data.owlMet === true,
      brambleDefeated,
      leviathanDefeated,
      behemothDefeated,
      grottoEntered,
      peaksEntered,
      altarAttuned,
      geyserUsed: data.geyserUsed === true || altarAttuned,
      brambleHp: brambleDefeated ? 0 : clampInteger(data.brambleHp, 6, 1, 6),
      leviathanHp: leviathanDefeated ? 0 : clampInteger(data.leviathanHp, 7, 1, 7),
      behemothHp: behemothDefeated ? 0 : clampInteger(data.behemothHp, 8, 1, 8),
      timestamp: Math.max(0, finiteNumber(data.timestamp, 0))
    };
  } catch {
    return null;
  }
}

export class GameState {
  public static instance: GameState = new GameState();

  public isGameStarted: boolean = false;
  public currentLevel: number = 1; // 1 Grove, 2 Crystal Peaks, 3 Azure Grotto
  public currentChapter: number = 1; // Four story acts across the three realms

  public hearts: number = 3;
  public maxHearts: number = 3;
  public beastsDefeated: number = 0;
  public defeatedBeastIds: Set<number> = new Set();

  /** Engine HealthComponent backing the spirit hearts, wired by main.ts. */
  public health?: HealthComponent;

  public acornsCollected: number = 0;
  public totalAcorns: number = 20;
  public totalWisps: number = 5;
  public wispsCollectedCount: number = 0;
  public collectedAcornIds: Set<number> = new Set();
  public collectedWispIds: Set<number> = new Set();
  public litChimeIds: Set<number> = new Set();
  public ducksFollowing: boolean = false;

  // Explicit campaign checkpoints. Collectibles never substitute for these.
  public owlMet: boolean = false;
  public brambleDefeated: boolean = false;
  public leviathanDefeated: boolean = false;
  public behemothDefeated: boolean = false;
  public grottoEntered: boolean = false;
  public peaksEntered: boolean = false;
  public altarAttuned: boolean = false;
  public geyserUsed: boolean = false;
  public brambleHp: number = 6;
  public leviathanHp: number = 7;
  public behemothHp: number = 8;

  public stamina: number = 200;
  public maxStamina: number = 200;
  public isGoldenForm: boolean = false;
  public isGameWon: boolean = false;
  public soundEnabled: boolean = true;
  public isPhotoMode: boolean = false;
  public gameStartTime: number = performance.now();
  private lastPlayerPos: [number, number, number] = [0, 0.5, 8];

  private listeners: Map<string, Array<(data?: any) => void>> = new Map();
  private static readonly SAVE_KEY = 'kairo_fox_odyssey_save_v1';

  public on(event: string, callback: (data?: any) => void) {
    if (!this.listeners.has(event)) this.listeners.set(event, []);
    this.listeners.get(event)!.push(callback);
  }

  public emit(event: string, data?: any) {
    const list = this.listeners.get(event);
    if (list) list.forEach(cb => cb(data));
  }

  public damagePlayer(amount: number = 1): number {
    if (this.health) {
      this.health.damage(amount, { source: 'enemy' });
      this.saveGame();
      return this.health.current;
    }
    this.hearts = Math.max(0, this.hearts - amount);
    this.emit('player_damaged', this.hearts);
    if (this.hearts <= 0) {
      this.emit('player_fainted');
      this.hearts = this.maxHearts;
      this.emit('player_revived', this.hearts);
    }
    this.saveGame();
    return this.hearts;
  }

  public healPlayer(amount: number = 1): number {
    if (this.health) {
      this.health.heal(amount);
      this.saveGame();
      return this.health.current;
    }
    this.hearts = Math.min(this.maxHearts, this.hearts + amount);
    this.emit('player_healed', this.hearts);
    this.saveGame();
    return this.hearts;
  }

  /** Record each physical enemy only once, including across save/continue. */
  public recordBeastDefeat(id?: number): boolean {
    if (id !== undefined) {
      if (this.defeatedBeastIds.has(id)) return false;
      this.defeatedBeastIds.add(id);
    }
    this.beastsDefeated++;
    this.emit('beast_defeated', { id, count: this.beastsDefeated });
    this.saveGame();
    return true;
  }

  public markOwlMet(): boolean {
    if (this.owlMet) return false;
    this.owlMet = true;
    this.emit('owl_met');
    this.saveGame();
    return true;
  }

  public markBossDefeated(id: BossId): boolean {
    const flag = `${id}Defeated` as const;
    if (this[flag]) return false;
    this[flag] = true;
    this.setBossHealth(id, 0);
    this.emit('boss_defeated', id);
    this.saveGame();
    return true;
  }

  public completeCampaign(): boolean {
    if (this.isGameWon) return false;
    this.isGameWon = true;
    this.isGoldenForm = true;
    this.emit('game_won');
    this.saveGame();
    return true;
  }

  public setBossHealth(id: BossId, hp: number): void {
    const maximum = id === 'bramble' ? 6 : id === 'leviathan' ? 7 : 8;
    const value = Math.max(0, Math.min(maximum, Math.floor(finiteNumber(hp, maximum))));
    if (id === 'bramble') this.brambleHp = value;
    else if (id === 'leviathan') this.leviathanHp = value;
    else this.behemothHp = value;
  }

  public setChapter(chapter: number) {
    const next = Math.max(1, Math.min(4, Math.floor(chapter)));
    if (this.currentChapter === next) return;
    this.currentChapter = next;
    this.emit('chapter_changed', next);
    this.saveGame();
  }

  public setLevel(level: number) {
    const next = Math.max(1, Math.min(3, Math.floor(level)));
    if (this.currentLevel === next) return;
    this.currentLevel = next;
    this.emit('level_changed', next);
    this.saveGame();
  }

  /** Story act is derived from checkpoints, never from collectible counts. */
  public deriveChapter(): number {
    if (this.behemothDefeated || this.leviathanDefeated || this.peaksEntered) return 4;
    if (this.grottoEntered) return 3;
    if (this.brambleDefeated) return 2;
    return 1;
  }

  public collectAcorn(id: number): number {
    if (this.collectedAcornIds.has(id)) return this.acornsCollected;
    this.collectedAcornIds.add(id);
    this.acornsCollected = this.collectedAcornIds.size;
    this.emit('acorn_collected', this.acornsCollected);
    this.saveGame();
    return this.acornsCollected;
  }

  public collectWisp(id: number, name: string) {
    if (this.collectedWispIds.has(id)) return;
    this.collectedWispIds.add(id);
    this.wispsCollectedCount = this.collectedWispIds.size;
    this.emit('wisp_collected', { id, name, count: this.wispsCollectedCount });
    this.saveGame();
  }

  public lightChime(id: number): number {
    if (this.litChimeIds.has(id)) return this.litChimeIds.size;
    this.litChimeIds.add(id);
    this.emit('chime_lit', this.litChimeIds.size);
    this.saveGame();
    return this.litChimeIds.size;
  }

  public toggleSound(): boolean {
    this.soundEnabled = !this.soundEnabled;
    this.emit('sound_toggled', this.soundEnabled);
    return this.soundEnabled;
  }

  public togglePhotoMode(): boolean {
    this.isPhotoMode = !this.isPhotoMode;
    this.emit('photo_mode_toggled', this.isPhotoMode);
    return this.isPhotoMode;
  }

  public saveGame(playerPos?: [number, number, number]) {
    if (typeof localStorage === 'undefined') return;
    try {
      if (playerPos) this.lastPlayerPos = playerPos;
      const data: SaveData = {
        acornsCollected: this.acornsCollected,
        collectedAcornIds: Array.from(this.collectedAcornIds),
        collectedWispIds: Array.from(this.collectedWispIds),
        litChimeIds: Array.from(this.litChimeIds),
        defeatedBeastIds: Array.from(this.defeatedBeastIds),
        ducksFollowing: this.ducksFollowing,
        isGoldenForm: this.isGoldenForm,
        playerPos: this.lastPlayerPos,
        currentLevel: this.currentLevel,
        currentChapter: this.currentChapter,
        hearts: this.hearts,
        beastsDefeated: this.beastsDefeated,
        campaignVersion: 2,
        owlMet: this.owlMet,
        brambleDefeated: this.brambleDefeated,
        leviathanDefeated: this.leviathanDefeated,
        behemothDefeated: this.behemothDefeated,
        grottoEntered: this.grottoEntered,
        peaksEntered: this.peaksEntered,
        altarAttuned: this.altarAttuned,
        geyserUsed: this.geyserUsed,
        brambleHp: this.brambleHp,
        leviathanHp: this.leviathanHp,
        behemothHp: this.behemothHp,
        timestamp: Date.now()
      };
      localStorage.setItem(GameState.SAVE_KEY, JSON.stringify(data));
      this.emit('saved', data);
    } catch (err) {
      console.warn('Could not write save to localStorage', err);
    }
  }

  public loadGame(): SaveData | null {
    if (typeof localStorage === 'undefined') return null;
    try {
      const data = parseSaveData(localStorage.getItem(GameState.SAVE_KEY));
      if (!data) return null;

      this.acornsCollected = data.acornsCollected;
      this.collectedAcornIds = new Set(data.collectedAcornIds);
      this.collectedWispIds = new Set(data.collectedWispIds);
      this.litChimeIds = new Set(data.litChimeIds);
      this.defeatedBeastIds = new Set(data.defeatedBeastIds ?? []);
      this.ducksFollowing = data.ducksFollowing;
      this.wispsCollectedCount = this.collectedWispIds.size;
      this.isGoldenForm = data.isGoldenForm;
      this.isGameWon = data.behemothDefeated === true;
      this.currentLevel = data.currentLevel ?? 1;
      this.owlMet = data.owlMet === true;
      this.brambleDefeated = data.brambleDefeated === true;
      this.leviathanDefeated = data.leviathanDefeated === true;
      this.behemothDefeated = data.behemothDefeated === true;
      this.grottoEntered = data.grottoEntered === true;
      this.peaksEntered = data.peaksEntered === true;
      this.altarAttuned = data.altarAttuned === true;
      this.geyserUsed = data.geyserUsed === true;
      this.brambleHp = data.brambleHp ?? 6;
      this.leviathanHp = data.leviathanHp ?? 7;
      this.behemothHp = data.behemothHp ?? 8;
      this.currentChapter = this.deriveChapter();
      this.hearts = data.hearts ?? this.maxHearts;
      this.beastsDefeated = data.beastsDefeated ?? 0;
      this.lastPlayerPos = data.playerPos;
      return data;
    } catch (err) {
      console.warn('Failed to read save data', err);
      return null;
    }
  }

  public hasSaveData(): boolean {
    if (typeof localStorage === 'undefined') return false;
    try {
      return parseSaveData(localStorage.getItem(GameState.SAVE_KEY)) !== null;
    } catch {
      return false;
    }
  }

  public clearSaveData() {
    if (typeof localStorage !== 'undefined') {
      try {
        localStorage.removeItem(GameState.SAVE_KEY);
      } catch (err) {
        console.warn('Could not clear save data', err);
      }
    }
    this.collectedAcornIds.clear();
    this.collectedWispIds.clear();
    this.litChimeIds.clear();
    this.defeatedBeastIds.clear();
    this.acornsCollected = 0;
    this.wispsCollectedCount = 0;
    this.isGoldenForm = false;
    this.isGameWon = false;
    this.ducksFollowing = false;
    this.currentLevel = 1;
    this.currentChapter = 1;
    this.hearts = this.maxHearts;
    this.beastsDefeated = 0;
    this.owlMet = false;
    this.brambleDefeated = false;
    this.leviathanDefeated = false;
    this.behemothDefeated = false;
    this.grottoEntered = false;
    this.peaksEntered = false;
    this.altarAttuned = false;
    this.geyserUsed = false;
    this.brambleHp = 6;
    this.leviathanHp = 7;
    this.behemothHp = 8;
    this.stamina = this.maxStamina;
    this.lastPlayerPos = [0, 0.5, 8];
    this.isPhotoMode = false;
  }
}
