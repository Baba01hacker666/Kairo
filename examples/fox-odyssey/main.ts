import * as THREE from 'three';
import { KairoApp } from '@kairo/core';
import { ParticleSystem } from '@kairo/renderer';

import { GameState } from './src/state.ts';
import { MobileInput } from './src/input/MobileInput.ts';
import { ForestAudio } from './src/audio/ForestAudio.ts';
import { FoxPlayer, FOX_SPAWN } from './src/player/FoxPlayer.ts';
import { GroveWorld } from './src/world/GroveWorld.ts';
import { CrystalPeaksWorld } from './src/world/CrystalPeaksWorld.ts';
import { AzureGrottoWorld } from './src/world/AzureGrottoWorld.ts';
import { RealmManager } from './src/world/RealmManager.ts';
import { ElderOwl } from './src/entities/ElderOwl.ts';
import { ShadowBeastManager } from './src/entities/ShadowBeasts.ts';
import { BrambleGolem } from './src/entities/BrambleGolem.ts';
import { AbyssalLeviathan } from './src/entities/AbyssalLeviathan.ts';
import { WispManager } from './src/entities/Wisps.ts';
import { AcornManager } from './src/entities/Acorns.ts';
import { ChimeManager } from './src/entities/Chimes.ts';
import { MushroomManager } from './src/entities/Mushrooms.ts';
import { DuckManager } from './src/entities/Ducks.ts';
import { EndgameShrineManager } from './src/entities/EndgameShrine.ts';
import { GameHUD } from './src/ui/GameHUD.ts';
import { CampaignDirector } from './src/campaign/CampaignDirector.ts';
import { CombatDirector } from './src/combat/CombatDirector.ts';
import { questForChapter } from './src/quests.ts';

// --- Renderer and shared services -------------------------------------------------
const isMobile = typeof navigator !== 'undefined' && (/Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) || window.innerWidth < 768);
const hasTouchControls = navigator.maxTouchPoints > 0 || window.matchMedia('(pointer: coarse)').matches;
document.body.classList.toggle('touch-controls', hasTouchControls);

const app = new KairoApp({
  canvas: '#game-canvas',
  background: 0x91b4c2,
  shadows: !isMobile,
  fogColor: 0x9fb9aa,
  fogNear: 45,
  fogFar: 130,
  antialias: true,
  maxPixelRatio: isMobile ? 1.5 : 2,
  minPixelRatio: 1,
  renderSamples: 4,
  environment: true,
  environmentIntensity: isMobile ? 0.3 : 0.38,
  environmentMapSize: isMobile ? 128 : 256,
  pauseOnHidden: true,
  adaptiveQuality: true
});
app.cameraController.enabled = false;

function createGroveSky(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 32;
  canvas.height = 512;
  const context = canvas.getContext('2d')!;
  const gradient = context.createLinearGradient(0, 0, 0, canvas.height);
  gradient.addColorStop(0, '#527fae');
  gradient.addColorStop(0.48, '#9cc9d8');
  gradient.addColorStop(0.78, '#d9dfc5');
  gradient.addColorStop(1, '#f0cf9d');
  context.fillStyle = gradient;
  context.fillRect(0, 0, canvas.width, canvas.height);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.minFilter = THREE.LinearFilter;
  texture.magFilter = THREE.LinearFilter;
  return texture;
}
const groveSky = createGroveSky();
app.scene.background = groveSky;
app.pipeline.setToneMappingExposure(0.96);

const sunLight = app.setLighting({
  sunPosition: [30, 45, 20],
  sunColor: 0xfff3d6,
  sunIntensity: 2.0,
  ambientColor: 0xd2dec1,
  ambientIntensity: 0.2,
  shadowMapSize: isMobile ? 512 : 1024,
  shadowNormalBias: 0.035
}).sun;
app.scene.add(sunLight.target);
const skyFill = new THREE.HemisphereLight(0xb9d7ff, 0x31462d, 0.5);
app.scene.add(skyFill);

const sparkleParticles = new ParticleSystem(isMobile ? 180 : 350, 0xfde047);
const dustParticles = new ParticleSystem(isMobile ? 120 : 250, 0xd1fae5);
const splashParticles = new ParticleSystem(isMobile ? 120 : 250, 0x38bdf8);
app.scene.add(sparkleParticles.mesh, dustParticles.mesh, splashParticles.mesh);

// --- Worlds, player, and encounter entities --------------------------------------
const audio = new ForestAudio(app.audio);
const input = new MobileInput();
const state = GameState.instance;
const worldL1 = new GroveWorld(app.scene, isMobile);
const worldL2 = new CrystalPeaksWorld(app.scene);
const worldL3 = new AzureGrottoWorld(app.scene);
const player = new FoxPlayer(app.scene, dustParticles, sparkleParticles, audio);
const elderOwl = new ElderOwl(worldL1.group, sparkleParticles, audio);
const shadowBeasts = new ShadowBeastManager(app.scene, sparkleParticles, dustParticles, audio);
const brambleGolem = new BrambleGolem(worldL1.group, sparkleParticles, dustParticles, audio);
const abyssalLeviathan = new AbyssalLeviathan(worldL3.group, sparkleParticles, splashParticles, audio);

let hudRef: GameHUD | null = null;
const campaign = new CampaignDirector(state, app.quests, app.dialogue, {
  onToast: (text, icon) => hudRef?.showToast(text, icon)
});
const realms = new RealmManager({
  scene: app.scene,
  grove: worldL1,
  peaks: worldL2,
  grotto: worldL3,
  player,
  sunLight,
  skyFill,
  groveSky
});

// Engine-backed hearts retain the classic HUD events.
const foxHealth = app.combat.add('fox', state.maxHearts);
foxHealth.invulnerabilityDuration = 1.2;
state.health = foxHealth;
foxHealth.on('damaged', event => {
  state.hearts = event.current;
  state.emit('player_damaged', event.current);
});
foxHealth.on('died', () => {
  state.emit('player_fainted');
  hudRef?.showToast('💫 You fainted... waking at the realm entrance', '💫');
  app.cameraFX.shake(0.6, 0.5);

  // Drop real collectible IDs so the penalty survives saving and respawns in-world.
  const penalty = Math.max(1, Math.floor(state.acornsCollected * 0.2));
  const dropped = Array.from(state.collectedAcornIds).slice(-penalty);
  dropped.forEach(id => state.collectedAcornIds.delete(id));
  state.acornsCollected = state.collectedAcornIds.size;
  if (dropped.length > 0) {
    state.emit('acorn_collected', state.acornsCollected);
    acorns.syncWithSave();
    hudRef?.showToast(`Lost ${dropped.length} acorns in the shadows 🌰`, '💔');
  }

  respawnAtRealmEntrance();
  player.invulnerabilityTimer = 2.0;
  foxHealth.revive(state.maxHearts);
  state.saveGame();
});
foxHealth.on('revived', event => {
  state.hearts = event.current;
  state.emit('player_revived', event.current);
});
foxHealth.on('healed', event => {
  state.hearts = event.current;
  state.emit('player_healed', event.current);
});

// --- Collectibles and side activities --------------------------------------------
const wisps = new WispManager(worldL1.group, sparkleParticles, audio);
const acorns = new AcornManager(worldL1.group, sparkleParticles, audio, (x, z) => worldL1.getTerrainHeight(x, z));
const chimes = new ChimeManager(worldL1.group, sparkleParticles, audio, isMobile);
const mushrooms = new MushroomManager(worldL1.group, sparkleParticles, audio);
const ducks = new DuckManager(worldL1.group, sparkleParticles);
const endgameShrine = new EndgameShrineManager(worldL1.group, sparkleParticles, audio);

// --- Combat coordination ----------------------------------------------------------
let blockedBossToastAt = 0;
const combat = new CombatDirector(state, player, shadowBeasts, brambleGolem, abyssalLeviathan, {
  canDamageBoss: id => campaign.canChallengeBoss(id),
  onBossBlocked: id => {
    const now = performance.now();
    if (now - blockedBossToastAt < 1800) return;
    blockedBossToastAt = now;
    const message = id === 'bramble'
      ? 'The Golem is shielded. Speak to the Owl and cleanse three creepers first.'
      : id === 'leviathan' ? 'The Leviathan is beyond your reach.' : 'The Behemoth is sealed by the Moon Altar.';
    hudRef?.showToast(message, '🔒');
  },
  onBeastDefeated: beast => {
    if (beast.type === 'behemoth') {
      campaign.recordBossDefeat('behemoth');
      return;
    }
    if (campaign.recordBeastDefeat(beast.id)) {
      state.healPlayer(1);
      hudRef?.showToast(`✨ Cleansed ${beast.type.toUpperCase()}!`, '✨');
    }
  },
  onBossHit: (id, hp, maxHp) => {
    if (hp > 0) hudRef?.showToast(`${id === 'bramble' ? 'Golem core' : 'Leviathan crest'}: ${hp}/${maxHp}`, '⚡');
  },
  onBossDefeated: id => {
    if (!campaign.recordBossDefeat(id)) return;
    if (id === 'bramble') hudRef?.showToast('🏆 Golem cleansed! Ring the four Ancient Chimes.', '🌟');
    if (id === 'leviathan') hudRef?.showToast('🏆 Leviathan cleansed! The northern pass is open.', '🌟');
  }
});

// --- Follow camera ----------------------------------------------------------------
const CAMERA_TARGET_HEIGHT = 0.95;
let targetYaw = 0.92;
let currentYaw = 0.92;
let targetPitch = 0.23;
let currentPitch = 0.23;
let targetDistance = isMobile ? 9.2 : 8.2;
let currentDistance = isMobile ? 9.2 : 8.2;
const _camDesiredPos = new THREE.Vector3();
const _camTargetLookAt = new THREE.Vector3();
const _currentCamLookAt = new THREE.Vector3();
const cameraObstacles: THREE.Object3D[] = [];

function refreshCameraObstacles(): void {
  cameraObstacles.length = 0;
  if (realms.activeLevel === 1) {
    cameraObstacles.push(worldL1.shrineGroup, ...chimes.chimes.map(chime => chime.mesh));
  } else if (realms.activeLevel === 2) {
    cameraObstacles.push(worldL2.shrineGroup);
  }
  cameraObstacles.push(...realms.getCameraObstacles());
}

function snapCameraToPlayer(): void {
  currentYaw = targetYaw;
  currentPitch = targetPitch;
  currentDistance = targetDistance;
  _camTargetLookAt.set(player.position.x, player.position.y + CAMERA_TARGET_HEIGHT, player.position.z);
  _currentCamLookAt.copy(_camTargetLookAt);
  const horizontal = currentDistance * Math.cos(currentPitch);
  app.camera.position.set(
    player.position.x + Math.sin(currentYaw) * horizontal,
    player.position.y + CAMERA_TARGET_HEIGHT + currentDistance * Math.sin(currentPitch),
    player.position.z + Math.cos(currentYaw) * horizontal
  );
  app.camera.lookAt(_currentCamLookAt);
}

// --- Realm travel -----------------------------------------------------------------
let portalGateToastAt = 0;
function showPortalGateToast(message: string): void {
  const now = performance.now();
  if (now - portalGateToastAt < 2500) return;
  portalGateToastAt = now;
  hudRef?.showToast(`🔒 ${message}`, '🚫');
}

function switchLevel(targetLevel: number, spawnAtPortal = true, force = false, announce = true): boolean {
  const fromLevel = state.currentLevel;
  const entry = campaign.enterLevel(targetLevel, force);
  if (!entry.entered) {
    showPortalGateToast(entry.reason ?? 'This road is sealed.');
    return false;
  }

  realms.switchLevel(targetLevel, spawnAtPortal, fromLevel);
  shadowBeasts.onLevelSwitch(targetLevel);
  refreshCameraObstacles();
  snapCameraToPlayer();

  if (announce) {
    const labels: Record<number, [string, string]> = {
      1: ['🌲 Entered Realm: The Ancient Grove', '🦊'],
      2: ['❄️ Entered Realm: Moonlit Crystal Peaks', '💎'],
      3: ['💧 Entered Realm: Whispering Azure Grotto', '💧']
    };
    const [label, icon] = labels[targetLevel];
    hudRef?.showToast(label, icon);
    sparkleParticles.emitBurst(player.position, 'sparkle', 60);
    audio.playSound('teleport');
    app.cameraFX.punchZoom(3).shake(0.3, 0.4);
  }
  if (entry.firstVisit) campaign.playRealmIntro(targetLevel);
  state.saveGame([player.position.x, player.position.y, player.position.z]);
  return true;
}

function respawnAtRealmEntrance(): void {
  realms.respawnPlayer();
  snapCameraToPlayer();
  sparkleParticles.emitBurst(player.position, 'sparkle', 50);
}

// --- HUD and start/continue flow --------------------------------------------------
const hud = new GameHUD(
  isContinue => {
    input.reset();
    audio.resumeAudio();
    state.gameStartTime = performance.now();

    if (isContinue) {
      const save = campaign.continueGame();
      if (save) {
        switchLevel(save.currentLevel ?? 1, false, true, false);
        if (save.playerPos) {
          player.position.set(...save.playerPos);
          player.velocity.set(0, 0, 0);
          player.container.position.copy(player.position);
        }
        combat.restoreEncounters();
        acorns.syncWithSave();
        wisps.syncWithSave();
        chimes.syncWithSave();
        ducks.syncWithSave();
        foxHealth.reset();
        foxHealth.current = Math.min(foxHealth.max, Math.max(1, save.hearts ?? state.maxHearts));
        state.hearts = foxHealth.current;
        if (save.isGoldenForm) player.setGoldenAura();
        hud.syncSavedUI();
        refreshCameraObstacles();
        snapCameraToPlayer();
        state.saveGame([player.position.x, player.position.y, player.position.z]);
        hud.showToast('💾 Adventure Progress Restored!', '✨');
      }
    } else {
      campaign.startNewGame();
      switchLevel(1, false, true, false);
      player.position.set(...FOX_SPAWN);
      player.velocity.set(0, 0, 0);
      player.rotationY = 0.35;
      player.container.position.copy(player.position);
      player.container.rotation.y = player.rotationY;
      combat.resetEncounters();
      acorns.syncWithSave();
      wisps.syncWithSave();
      chimes.syncWithSave();
      ducks.syncWithSave();
      foxHealth.reset();
      state.hearts = foxHealth.current;
      hud.syncSavedUI();
      refreshCameraObstacles();
      snapCameraToPlayer();
      hud.showToast('🌲 A new journey begins...', '🦊');
    }
    void app.start();
  },
  () => app.captureScreenshot(`FoxOdyssey_${Date.now()}.png`),
  () => audio.playSound('click'),
  app.quests,
  app.dialogue
);
hudRef = hud;

// The HUD probes Continue during construction; synchronize world and quests to it.
campaign.sync();
acorns.syncWithSave();
wisps.syncWithSave();
chimes.syncWithSave();
ducks.syncWithSave();
combat.restoreEncounters();
realms.switchLevel(state.currentLevel, false, 1);
refreshCameraObstacles();
snapCameraToPlayer();

// --- Input actions ----------------------------------------------------------------
input.onJump = () => {
  if (state.isGameStarted) player.jump();
};
input.onPounce = () => {
  if (!state.isGameStarted) return;
  if (combat.performPounce()) app.cameraFX.punchZoom(2);
};
input.onSpiritCall = () => {
  if (!state.isGameStarted || !combat.performSpiritCall()) return;
  app.cameraFX.punchZoom(2.5).shake(0.15, 0.3);
  hud.showToast('Spirit Call Resonated!', '🔔');

  if (state.currentLevel === 1) {
    if (campaign.canLightChimes()) {
      chimes.checkBarkResonance(player.position, chime => {
        hud.showToast(`Ancient Chime #${chime.id} Awakened!`, '✨');
        if (chimes.areAllLit()) {
          hud.showToast('🌟 Ancient Sanctuary Chimes In Harmony!', '🌟');
          audio.playSound('fanfare');
          const treeLight = new THREE.PointLight(0xfde047, 5, 30);
          treeLight.position.set(0, 5, 0);
          treeLight.visible = !isMobile;
          worldL1.shrineGroup.add(treeLight);
        }
      });
    } else if (chimes.chimes.some(chime =>
      !chime.isLit && player.position.distanceTo(chime.position) < 14.0
    )) {
      hud.showToast('The Ancient Chimes are dormant. Cleanse the Golem to awaken them.', '🔒');
    }
    ducks.checkBarkCall(player.position, () => hud.showToast('A duckling joined your pack!', '🦆'));

    // Post-game sky harmonization remains an optional Grove activity.
    if (state.isGoldenForm && Math.hypot(player.position.x, player.position.z) < 8.0) {
      if (endgameShrine.skyState === 'noon') {
        endgameShrine.skyState = 'sunset';
        app.scene.background = new THREE.Color(0x311b28);
        sunLight.color.setHex(0xfb923c);
        sunLight.intensity = 2.2;
        skyFill.color.setHex(0xfdba74);
        skyFill.intensity = 0.6;
        hud.showToast('🌅 Golden Sunset Sky Harmonized', '✨');
      } else if (endgameShrine.skyState === 'sunset') {
        endgameShrine.skyState = 'aurora';
        app.scene.background = new THREE.Color(0x061118);
        sunLight.color.setHex(0x38bdf8);
        sunLight.intensity = 1.0;
        skyFill.color.setHex(0x67e8f9);
        skyFill.intensity = 0.55;
        hud.showToast('🌌 Starry Aurora Twilight Harmonized', '✨');
      } else {
        endgameShrine.skyState = 'noon';
        app.scene.background = groveSky;
        sunLight.color.setHex(0xfff3d6);
        sunLight.intensity = 2.0;
        skyFill.color.setHex(0xb9d7ff);
        skyFill.intensity = 0.5;
        hud.showToast('☀️ Radiant Grove Noon Harmonized', '✨');
      }
    }
  }
};
input.onTogglePhotoMode = () => {
  if (state.isGameStarted) hud.togglePhotoMode();
};

state.on('game_won', () => {
  player.setGoldenAura();
  audio.playSound('fanfare');
  hud.showToast('🌟 Golden Fox Awakened! Triple Jump & Infinite Sprint Unlocked!', '🌟');
});

document.addEventListener('visibilitychange', () => {
  if (document.hidden) input.reset();
});

// --- Main simulation --------------------------------------------------------------
let worldTime = 0;
let lastSaveTime = 0;
app.onUpdate((dt: number) => {
  const now = performance.now();
  worldTime += dt;
  const timeSeconds = worldTime;
  const currentLvl = state.currentLevel;
  const activeWorld = currentLvl === 2 ? worldL2 : currentLvl === 3 ? worldL3 : worldL1;

  // HealthComponent owns its own invulnerability clock; tick it every frame.
  app.combat.update(dt);
  audio.update(timeSeconds);
  if (worldL1.group.visible) worldL1.update(dt, timeSeconds);
  if (worldL2.group.visible) worldL2.update(dt, timeSeconds);
  if (worldL3.group.visible) worldL3.update(dt, timeSeconds);

  if (state.isGameStarted) {
    const moveInput = input.update();
    player.isPouncing = input.isPouncing;
    player.update(dt, moveInput.x, moveInput.y, (x, z) => activeWorld.getTerrainHeight(x, z), currentYaw);
    hud.updateStamina(state.stamina, state.maxStamina);

    if (worldL1.group.visible) {
      elderOwl.update(dt, timeSeconds, player.position);
      elderOwl.checkProximity(player.position, state.currentChapter, () => campaign.speakWithOwl());
    }

    if (currentLvl === 1) {
      brambleGolem.update(dt, timeSeconds, player.position, player.isGrounded, () => {
        player.takeDamage();
        app.cameraFX.shake(0.9, 0.6);
        hud.showToast('💔 Struck by Golem Shockwave! Jump (Space) to dodge!', '💔');
      });
    } else if (currentLvl === 3) {
      abyssalLeviathan.update(dt, timeSeconds, player.position, () => {
        player.takeDamage();
        app.cameraFX.shake(0.6, 0.5);
        hud.showToast('💔 Struck by Leviathan Geyser!', '💔');
      });
    }

    shadowBeasts.update(dt, timeSeconds, player.position, player.invulnerabilityTimer > 0, () => {
      player.takeDamage();
      app.cameraFX.shake(0.5, 0.4);
      hud.showToast('💔 Struck by Shadow Beast!', '💔');
    });

    realms.update(dt, player.position, level => campaign.canEnterLevel(level), target => {
      switchLevel(target);
    });

    if (currentLvl === 2) {
      worldL2.checkGeyserBounce(player.position, now, (force, geyser) => {
        player.velocity.y = force;
        player.isGrounded = false;
        sparkleParticles.emitBurst(player.position, 'sparkle', 35);
        audio.playSound('teleport');
        hud.showToast('💨 Crystal Geyser Launch!', '🚀');
        campaign.recordGeyser(geyser.x, geyser.z);
        app.cameraFX.shake(0.5, 0.5);
      });
      if (state.geyserUsed && !state.altarAttuned && player.position.y > 1.0 &&
          Math.hypot(player.position.x, player.position.z - 12) < 5.5) {
        campaign.recordAltarAttunement();
      }
    }

    if (worldL1.group.visible) {
      mushrooms.checkPlayerBounce(player.position, now, force => {
        player.velocity.y = force;
        player.isGrounded = false;
        hud.showToast('🍄 Super Mushroom Bounce!', '🚀');
        app.cameraFX.shake(0.3, 0.3);
      });
      acorns.update(dt, timeSeconds, player.position, count => {
        hud.showToast(`Gathered Sun Acorn (${count}/${state.totalAcorns})`, '🌰');
        if (count >= state.totalAcorns) {
          hud.showToast('🌟 All Sun Acorns Gathered!', '🌟');
          audio.playSound('fanfare');
        }
      });
      wisps.update(dt, timeSeconds, player.position, wisp => {
        hud.showToast(`Awakened ${wisp.name}! (${state.wispsCollectedCount}/5)`, '✨');
      });
      ducks.update(dt, player.position, player.rotationY);
      endgameShrine.update(dt, timeSeconds, player.position,
        (current, total) => hud.showToast(`Celestial Ring (${current}/${total}) Passed!`, '🌟'),
        (elapsed, isNewBest) => hud.showToast(
          isNewBest ? `🏆 NEW RECORD! Grove Sprint: ${elapsed.toFixed(1)}s!` : `✨ Spirit Sprint Complete: ${elapsed.toFixed(1)}s!`,
          '🌟'
        )
      );
    }

    if (now - lastSaveTime > 4000) {
      lastSaveTime = now;
      state.saveGame([player.position.x, player.position.y, player.position.z]);
    }
  }

  if (!state.isPhotoMode) {
    const look = input.consumeLookDelta();
    if (look.x !== 0 || look.y !== 0) {
      targetYaw -= look.x * (isMobile ? 0.0038 : 0.0030);
      targetPitch = Math.max(0.10, Math.min(1.20, targetPitch + look.y * (isMobile ? 0.0032 : 0.0026)));
    }
    if (look.zoom !== 0) targetDistance = Math.max(4.5, Math.min(18.0, targetDistance + look.zoom));

    const smoothFactor = Math.min(1.0, dt * 10.0);
    currentYaw += (targetYaw - currentYaw) * smoothFactor;
    currentPitch += (targetPitch - currentPitch) * smoothFactor;
    currentDistance += (targetDistance - currentDistance) * Math.min(1.0, dt * 8.0);
    _camTargetLookAt.set(player.position.x, player.position.y + CAMERA_TARGET_HEIGHT, player.position.z);
    _currentCamLookAt.lerp(_camTargetLookAt, Math.min(1.0, dt * 10.0));

    const horizontalDist = currentDistance * Math.cos(currentPitch);
    const verticalDist = currentDistance * Math.sin(currentPitch);
    _camDesiredPos.set(
      _currentCamLookAt.x + Math.sin(currentYaw) * horizontalDist,
      _currentCamLookAt.y + verticalDist,
      _currentCamLookAt.z + Math.cos(currentYaw) * horizontalDist
    );
    const cameraBlocked = app.cameraController.resolveCollision(_currentCamLookAt, _camDesiredPos, cameraObstacles, 2.0);
    if (cameraBlocked) app.camera.position.copy(_camDesiredPos);
    else app.camera.position.lerp(_camDesiredPos, Math.min(1.0, dt * 12.0));
    app.camera.lookAt(_currentCamLookAt);

    if (sunLight.castShadow) {
      sunLight.position.set(player.position.x + 30, 45, player.position.z + 20);
      sunLight.target.position.set(player.position.x, 0, player.position.z);
      sunLight.target.updateMatrixWorld();
    }
  }

  sparkleParticles.update(dt);
  dustParticles.update(dt);
  splashParticles.update(dt);
});

// Development-only deterministic positioning for browser interaction tests.
// Attacks, damage, quest rules, and portals still run through the real game code.
if ((import.meta as any).env?.DEV) {
  (window as any).__FOX_ODYSSEY_DEV__ = {
    getSnapshot: () => ({
      started: state.isGameStarted,
      level: state.currentLevel,
      chapter: state.currentChapter,
      hearts: state.hearts,
      stamina: state.stamina,
      position: player.position.toArray(),
      rotationY: player.rotationY,
      pounceCooldown: player.pounceCooldownRemaining,
      spiritCooldown: player.spiritCallCooldownRemaining,
      owlMet: state.owlMet,
      brambleDefeated: state.brambleDefeated,
      leviathanDefeated: state.leviathanDefeated,
      behemothDefeated: state.behemothDefeated,
      grottoEntered: state.grottoEntered,
      peaksEntered: state.peaksEntered,
      geyserUsed: state.geyserUsed,
      altarAttuned: state.altarAttuned,
      isGoldenForm: state.isGoldenForm,
      isGameWon: state.isGameWon,
      chimes: state.litChimeIds.size,
      chimeIds: Array.from(state.litChimeIds),
      wisps: state.wispsCollectedCount,
      beastsDefeated: state.beastsDefeated,
      beasts: shadowBeasts.beasts.map(beast => ({
        id: beast.id, type: beast.type, level: beast.level, hp: beast.hp,
        alive: beast.isAlive, position: beast.position.toArray(), visible: beast.mesh.visible
      })),
      golem: {
        hp: brambleGolem.hp, alive: brambleGolem.isAlive,
        vulnerable: brambleGolem.isVulnerable, position: brambleGolem.position.toArray()
      },
      leviathan: {
        hp: abyssalLeviathan.hp, alive: abyssalLeviathan.isAlive,
        surfaced: abyssalLeviathan.isSurfaced, position: abyssalLeviathan.position.toArray()
      },
      objectives: app.quests.getFormattedObjectives(questForChapter(state.currentChapter)),
      portals: realms.portals.map(portal => ({
        realm: portal.realm, target: portal.targetLevel, unlocked: portal.unlocked,
        position: portal.position
      }))
    }),
    teleport: (x: number, y: number, z: number, rotationY?: number) => {
      player.position.set(x, y, z);
      player.velocity.set(0, 0, 0);
      if (rotationY !== undefined) player.rotationY = rotationY;
      player.container.position.copy(player.position);
      player.container.rotation.y = player.rotationY;
      snapCameraToPlayer();
    }
  };
}

console.log('🦊 Fox Odyssey multi-realm campaign ready.');
