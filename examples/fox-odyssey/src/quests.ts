import type { QuestSystem } from '@kairo/core';
import type { GameState } from './state.ts';

/** One quest per story act; realm travel alone never completes a boss objective. */
export const CHAPTER_QUESTS: Record<number, string> = {
  1: 'ch1_ashen_shadow',
  2: 'ch2_harmonize',
  3: 'ch3_abyssal_oath',
  4: 'ch4_summit'
};

export function questForChapter(chapter: number): string {
  return CHAPTER_QUESTS[chapter] ?? CHAPTER_QUESTS[1];
}

export function registerFoxQuests(quests: QuestSystem): void {
  quests.registerAll([
    {
      id: 'ch1_ashen_shadow',
      title: 'Act I · The Ashen Shadow',
      objectives: [
        { id: 'speak_owl', text: 'Speak with Grand Elder Owl' },
        { id: 'creepers', text: 'Purify Shadow Creepers ({current}/3)', target: 3 },
        { id: 'golem', text: 'Cleanse the Bramblewood Golem' }
      ]
    },
    {
      id: 'ch2_harmonize',
      title: 'Act II · Grove Harmonization',
      objectives: [
        { id: 'chimes', text: 'Ring all four Ancient Chimes ({current}/4)', target: 4 },
        { id: 'wisps', text: 'Optional: Awaken Grove Wisps ({current}/5)', target: 5 }
      ]
    },
    {
      id: 'ch3_abyssal_oath',
      title: 'Act III · The Abyssal Oath',
      objectives: [
        { id: 'grotto', text: 'Enter the Whispering Azure Grotto' },
        { id: 'leviathan', text: 'Cleanse the Abyssal Leviathan when it surfaces' }
      ]
    },
    {
      id: 'ch4_summit',
      title: 'Act IV · The Moonlit Summit',
      objectives: [
        { id: 'portal', text: 'Cross the northern pass to Crystal Peaks' },
        { id: 'altar', text: 'Ride a geyser to the Moon Altar' },
        { id: 'boss', text: 'Cleanse the Shadow Behemoth' },
        { id: 'golden', text: 'Awaken the Golden Spirit Fox' }
      ]
    }
  ]);
}

/** Re-derive every objective from persisted checkpoints; safe after Continue. */
export function syncFoxQuestProgress(quests: QuestSystem, state: GameState): void {
  const set = (questId: string, objectiveId: string, value: number) => {
    quests.setProgress(questId, objectiveId, value);
  };
  const groveKills = [1, 2, 3, 4].filter(id => state.defeatedBeastIds.has(id)).length;
  const legacyKills = state.defeatedBeastIds.size === 0 ? state.beastsDefeated : 0;

  set('ch1_ashen_shadow', 'speak_owl', state.owlMet ? 1 : 0);
  set('ch1_ashen_shadow', 'creepers', Math.min(3, Math.max(groveKills, legacyKills)));
  set('ch1_ashen_shadow', 'golem', state.brambleDefeated ? 1 : 0);

  set('ch2_harmonize', 'chimes', state.litChimeIds.size);
  set('ch2_harmonize', 'wisps', state.wispsCollectedCount);

  set('ch3_abyssal_oath', 'grotto', state.grottoEntered ? 1 : 0);
  set('ch3_abyssal_oath', 'leviathan', state.leviathanDefeated ? 1 : 0);

  set('ch4_summit', 'portal', state.peaksEntered ? 1 : 0);
  set('ch4_summit', 'altar', state.altarAttuned ? 1 : 0);
  set('ch4_summit', 'boss', state.behemothDefeated ? 1 : 0);
  set('ch4_summit', 'golden', state.isGoldenForm ? 1 : 0);
}
