import { GameState, type BossId } from '../state.ts';
import type { FoxPlayer } from '../player/FoxPlayer.ts';
import { ShadowBeastManager, type ShadowBeast } from '../entities/ShadowBeasts.ts';
import type { BrambleGolem } from '../entities/BrambleGolem.ts';
import type { AbyssalLeviathan } from '../entities/AbyssalLeviathan.ts';
import { isTargetInFront } from './CombatGeometry.ts';

export interface CombatDirectorHooks {
  onAttack?: (kind: 'pounce' | 'spirit', hit: boolean) => void;
  onBeastDefeated?: (beast: ShadowBeast) => void;
  onBossHit?: (id: BossId, hp: number, maxHp: number) => void;
  onBossDefeated?: (id: BossId) => void;
  canDamageBoss?: (id: BossId) => boolean;
  onBossBlocked?: (id: BossId) => void;
}

/** Coordinates input actions, hit tests, damage, and encounter rewards. */
export class CombatDirector {
  constructor(
    private readonly state: GameState,
    private readonly player: FoxPlayer,
    private readonly beasts: ShadowBeastManager,
    private readonly golem: BrambleGolem,
    private readonly leviathan: AbyssalLeviathan,
    private readonly hooks: CombatDirectorHooks = {}
  ) {}

  public performPounce(): boolean {
    if (!this.player.pounce()) return false;
    let hit = false;

    const beastHits = this.beasts.handlePlayerPounceAttack(this.player.position, this.player.rotationY, beast => {
      this.hooks.onBeastDefeated?.(beast);
    });
    hit = beastHits > 0;

    if (this.state.currentLevel === 1 && this.golem.isAlive &&
        isTargetInFront(this.player.position, this.player.rotationY, this.golem.position, 3.8)) {
      if (this.canDamageBoss('bramble') && this.golem.takeDamage(1, () => this.hooks.onBossDefeated?.('bramble'))) {
        hit = true;
        this.hooks.onBossHit?.('bramble', this.golem.hp, this.golem.maxHp);
      }
    }

    if (this.state.currentLevel === 3 && this.leviathan.isAlive &&
        isTargetInFront(this.player.position, this.player.rotationY, this.leviathan.position, 4.2)) {
      if (this.canDamageBoss('leviathan') && this.leviathan.takeDamage(1, () => this.hooks.onBossDefeated?.('leviathan'))) {
        hit = true;
        this.hooks.onBossHit?.('leviathan', this.leviathan.hp, this.leviathan.maxHp);
      }
    }

    this.syncBossHealth();
    this.hooks.onAttack?.('pounce', hit);
    return true;
  }

  public performSpiritCall(): boolean {
    if (!this.player.spiritBark()) return false;
    let hit = false;

    const beastHits = this.beasts.handlePlayerSpiritBark(this.player.position, beast => {
      this.hooks.onBeastDefeated?.(beast);
    });
    hit = beastHits > 0;

    if (this.state.currentLevel === 1 && this.golem.isAlive &&
        this.player.position.distanceTo(this.golem.position) < 7.0) {
      if (this.canDamageBoss('bramble') && this.golem.takeDamage(1, () => this.hooks.onBossDefeated?.('bramble'))) {
        hit = true;
        this.hooks.onBossHit?.('bramble', this.golem.hp, this.golem.maxHp);
      }
    }

    if (this.state.currentLevel === 3 && this.leviathan.isAlive &&
        this.player.position.distanceTo(this.leviathan.position) < 7.0) {
      if (this.canDamageBoss('leviathan') && this.leviathan.takeDamage(1, () => this.hooks.onBossDefeated?.('leviathan'))) {
        hit = true;
        this.hooks.onBossHit?.('leviathan', this.leviathan.hp, this.leviathan.maxHp);
      }
    }

    this.syncBossHealth();
    this.hooks.onAttack?.('spirit', hit);
    return true;
  }

  public restoreEncounters(): void {
    this.beasts.syncWithSave();
    this.golem.syncWithSave();
    this.leviathan.syncWithSave();
  }

  public resetEncounters(): void {
    this.beasts.reset();
    this.golem.reset();
    this.leviathan.reset();
  }

  private canDamageBoss(id: BossId): boolean {
    const allowed = this.hooks.canDamageBoss?.(id) ?? true;
    if (!allowed) this.hooks.onBossBlocked?.(id);
    return allowed;
  }

  private syncBossHealth(): void {
    this.state.setBossHealth('bramble', this.golem.hp);
    this.state.setBossHealth('leviathan', this.leviathan.hp);
    const behemoth = this.beasts.beasts.find(beast => beast.type === 'behemoth');
    if (behemoth) this.state.setBossHealth('behemoth', behemoth.hp);
  }
}
