import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { GameState, parseSaveData } from '../examples/fox-odyssey/src/state.ts';
import { CampaignDirector } from '../examples/fox-odyssey/src/campaign/CampaignDirector.ts';
import { QuestSystem } from '../packages/core/src/QuestSystem.ts';
import { DialogueSystem } from '../packages/core/src/DialogueSystem.ts';
import { isTargetInFront } from '../examples/fox-odyssey/src/combat/CombatGeometry.ts';
import { ShadowBeastManager } from '../examples/fox-odyssey/src/entities/ShadowBeasts.ts';
import { BrambleGolem } from '../examples/fox-odyssey/src/entities/BrambleGolem.ts';
import { AbyssalLeviathan } from '../examples/fox-odyssey/src/entities/AbyssalLeviathan.ts';

function replaceGlobal(t, key, value) {
  const descriptor = Object.getOwnPropertyDescriptor(globalThis, key);
  Object.defineProperty(globalThis, key, { value, configurable: true, writable: true });
  t.after(() => {
    if (descriptor) Object.defineProperty(globalThis, key, descriptor);
    else delete globalThis[key];
  });
}

function mockStorage(t) {
  const values = new Map();
  replaceGlobal(t, 'localStorage', {
    getItem: key => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, String(value)),
    removeItem: key => values.delete(key)
  });
  return values;
}

function createCampaign(t) {
  const values = mockStorage(t);
  const state = new GameState();
  const quests = new QuestSystem();
  const dialogue = new DialogueSystem();
  const campaign = new CampaignDirector(state, quests, dialogue);
  campaign.startNewGame();
  return { state, quests, dialogue, campaign, values };
}

function useSingletonState(t, level = 1) {
  mockStorage(t);
  const previous = GameState.instance;
  const state = new GameState();
  state.currentLevel = level;
  GameState.instance = state;
  t.after(() => { GameState.instance = previous; });
  return state;
}

const noop = () => {};
const fakeParticles = { emitBurst: noop };
const fakeAudio = { playSound: noop };

test('four-act campaign rejects shortcuts and completes only through boss checkpoints', t => {
  const { state, quests, campaign } = createCampaign(t);
  let victories = 0;
  state.on('game_won', () => { victories++; });

  assert.equal(campaign.canEnterLevel(3), false);
  assert.equal(campaign.canEnterLevel(2), false);
  assert.equal(campaign.canLightChimes(), false, 'combat cannot pre-light Act II monoliths');
  assert.equal(campaign.recordBossDefeat('bramble'), false, 'Owl and creeper objectives are mandatory');

  for (let id = 0; id < 5; id++) state.collectWisp(id, `Wisp ${id}`);
  assert.equal(state.wispsCollectedCount, 5);
  assert.equal(state.isGameWon, false);
  assert.equal(state.isGoldenForm, false);
  assert.equal(state.currentChapter, 1);

  campaign.speakWithOwl();
  for (const id of [1, 2, 3]) assert.equal(campaign.recordBeastDefeat(id), true);
  assert.equal(campaign.recordBeastDefeat(1), false, 'duplicate kill events do not farm progress');
  assert.equal(campaign.canChallengeBoss('bramble'), true);
  assert.equal(campaign.recordBossDefeat('bramble'), true);
  assert.equal(state.currentChapter, 2);
  assert.equal(campaign.canLightChimes(), true);
  assert.equal(campaign.canEnterLevel(3), false, 'Golem alone does not open the Grotto');

  for (const id of [1, 2, 3, 4]) state.lightChime(id);
  assert.equal(campaign.canEnterLevel(3), true);
  assert.deepEqual(campaign.enterLevel(3), { entered: true, firstVisit: true });
  assert.equal(state.currentChapter, 3);
  assert.equal(state.grottoEntered, true);
  assert.equal(campaign.canEnterLevel(2), false);
  assert.equal(campaign.recordBossDefeat('behemoth'), false);

  assert.equal(campaign.recordBossDefeat('leviathan'), true);
  assert.equal(state.currentChapter, 4);
  assert.equal(campaign.canEnterLevel(2), true);
  assert.deepEqual(campaign.enterLevel(2), { entered: true, firstVisit: true });
  assert.equal(state.peaksEntered, true);

  assert.equal(campaign.recordGeyser(0, -22), false, 'a distant geyser does not attune the altar');
  assert.equal(campaign.recordBossDefeat('behemoth'), false, 'the sealed boss cannot be skipped');
  assert.equal(campaign.recordGeyser(0, 7), true);
  assert.equal(campaign.recordAltarAttunement(), true);
  assert.equal(campaign.canChallengeBoss('behemoth'), true);
  assert.equal(campaign.recordBossDefeat('behemoth'), true);
  assert.equal(campaign.recordBossDefeat('behemoth'), false);
  assert.equal(victories, 1);
  assert.equal(state.isGameWon, true);
  assert.equal(state.isGoldenForm, true);
  assert.equal(state.behemothDefeated, true);
  assert.ok(quests.getFormattedObjectives('ch4_summit').every(objective => objective.completed));
});

test('mid-campaign saves restore kills, boss HP, realm flags, and derived quests', t => {
  const { state, campaign, values } = createCampaign(t);
  campaign.speakWithOwl();
  for (const id of [1, 2, 3]) campaign.recordBeastDefeat(id);
  campaign.recordBossDefeat('bramble');
  for (const id of [1, 2, 3, 4]) state.lightChime(id);
  campaign.enterLevel(3);
  campaign.recordBeastDefeat(5);
  state.setBossHealth('leviathan', 4);
  state.saveGame([1, 2, 3]);

  const savedRaw = Array.from(values.values())[0];
  assert.equal(JSON.parse(savedRaw).campaignVersion, 2);
  const restored = new GameState();
  const quests = new QuestSystem();
  const dialogue = new DialogueSystem();
  const restoredCampaign = new CampaignDirector(restored, quests, dialogue);
  const save = restoredCampaign.continueGame();
  assert.ok(save);
  assert.equal(restored.currentLevel, 3);
  assert.equal(restored.currentChapter, 3);
  assert.equal(restored.brambleDefeated, true);
  assert.equal(restored.grottoEntered, true);
  assert.equal(restored.leviathanDefeated, false);
  assert.equal(restored.leviathanHp, 4);
  assert.deepEqual(Array.from(restored.defeatedBeastIds).sort(), [1, 2, 3, 5]);
  assert.deepEqual(save.playerPos, [1, 2, 3]);
  const objectives = quests.getFormattedObjectives('ch3_abyssal_oath');
  assert.equal(objectives.find(objective => objective.id === 'grotto').completed, true);
  assert.equal(objectives.find(objective => objective.id === 'leviathan').completed, false);

  restoredCampaign.startNewGame();
  assert.equal(restored.currentLevel, 1);
  assert.equal(restored.currentChapter, 1);
  assert.equal(restored.leviathanHp, 7);
  assert.equal(restored.defeatedBeastIds.size, 0);
  assert.equal(restored.brambleDefeated, false);
});

test('legacy wisp victory migrates without inventing boss flags or Golden Form', () => {
  const save = parseSaveData(JSON.stringify({
    timestamp: 10,
    playerPos: [0, 0.5, 8],
    collectedWispIds: [0, 1, 2, 3, 4],
    currentLevel: 1,
    currentChapter: 4,
    isGoldenForm: true
  }));
  assert.ok(save);
  assert.equal(save.isGoldenForm, false);
  assert.equal(save.behemothDefeated, false);
  assert.equal(save.leviathanDefeated, false);
  assert.equal(save.currentChapter, 1);
});

test('melee geometry accepts targets in front and rejects behind or out of range', () => {
  const player = new THREE.Vector3(0, 0, 0);
  const front = new THREE.Vector3(0, 0.2, 2);
  const behind = new THREE.Vector3(0, 0.2, -2);
  assert.equal(isTargetInFront(player, 0, front, 2.4), true);
  assert.equal(isTargetInFront(player, 0, behind, 2.4), false);
  assert.equal(isTargetInFront(player, Math.PI, behind, 2.4), true);
  assert.equal(isTargetInFront(player, 0, new THREE.Vector3(0, 0, 5), 2.4), false);
});

test('shadow attacks respect facing and the Behemoth altar seal', t => {
  const state = useSingletonState(t, 1);
  const manager = new ShadowBeastManager(new THREE.Scene(), fakeParticles, fakeParticles, fakeAudio);
  const creeper = manager.beasts.find(beast => beast.id === 1);
  creeper.position.set(0, 0.4, 2);
  const player = new THREE.Vector3(0, 0, 0);
  const defeated = [];

  assert.equal(manager.handlePlayerPounceAttack(player, Math.PI, beast => defeated.push(beast.id)), 0);
  assert.equal(creeper.hp, 2);
  assert.equal(manager.handlePlayerPounceAttack(player, 0, beast => defeated.push(beast.id)), 1);
  assert.equal(creeper.hp, 1);
  assert.equal(manager.handlePlayerPounceAttack(player, 0, beast => defeated.push(beast.id)), 1);
  assert.equal(creeper.isAlive, false);
  assert.deepEqual(defeated, [1]);

  state.currentLevel = 2;
  const behemoth = manager.getBehemoth();
  const nearBoss = behemoth.position.clone();
  nearBoss.z -= 3;
  assert.equal(manager.handlePlayerSpiritBark(nearBoss, beast => defeated.push(beast.id)), 0);
  assert.equal(behemoth.hp, 8);
  state.altarAttuned = true;
  assert.equal(manager.handlePlayerSpiritBark(nearBoss, beast => defeated.push(beast.id)), 1);
  assert.equal(behemoth.hp, 6);
  assert.equal(state.behemothHp, 6);
  behemoth.hp = 1;
  assert.equal(manager.handlePlayerPounceAttack(nearBoss, 0, beast => defeated.push(beast.id)), 1);
  assert.equal(behemoth.isAlive, false);
  assert.deepEqual(defeated, [1, 8]);
});

test('bosses enforce vulnerability and Leviathan targeting follows its rendered orbit', t => {
  const state = useSingletonState(t, 1);
  const golem = new BrambleGolem(new THREE.Group(), fakeParticles, fakeParticles, fakeAudio);
  let golemDefeats = 0;
  assert.equal(golem.takeDamage(1, () => { golemDefeats++; }), false);
  assert.equal(golem.hp, 6);
  golem.isVulnerable = true;
  assert.equal(golem.takeDamage(2, () => { golemDefeats++; }), true);
  assert.equal(golem.hp, 4);
  assert.equal(state.brambleHp, 4);
  golem.hp = 1;
  golem.isVulnerable = true;
  assert.equal(golem.takeDamage(1, () => { golemDefeats++; }), true);
  assert.equal(golemDefeats, 1);
  assert.equal(golem.isAlive, false);

  state.currentLevel = 3;
  const leviathan = new AbyssalLeviathan(new THREE.Group(), fakeParticles, fakeParticles, fakeAudio);
  assert.equal(leviathan.takeDamage(1, noop), false, 'submerged bosses reject damage');
  leviathan.update(5.1, 5.1, new THREE.Vector3(100, 0, 100), noop);
  assert.equal(leviathan.isSurfaced, true);
  assert.ok(leviathan.position.distanceTo(leviathan.group.position) < 1e-10);
  assert.equal(leviathan.takeDamage(1, noop), true);
  assert.equal(leviathan.hp, 6);
  leviathan.update(5.1, 10.2, new THREE.Vector3(100, 0, 100), noop);
  assert.equal(leviathan.isSurfaced, false);
  assert.ok(leviathan.position.distanceTo(leviathan.group.position) < 1e-10);
});
