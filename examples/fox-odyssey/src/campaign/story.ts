export interface StoryLine {
  speaker: string;
  avatar: string;
  text: string;
}

/** Authored story beats live apart from runtime progression and rendering. */
export const STORY_SCRIPTS: Record<string, StoryLine[]> = {
  intro: [
    {
      speaker: 'Grand Elder Owl', avatar: '🦉',
      text: 'Little Fox, the Ashen Shadow has bound our grove. Its creepers feed the Bramblewood Golem, and the old roads are closing one by one.'
    },
    {
      speaker: 'Grand Elder Owl', avatar: '🦉',
      text: 'Face a shadow and press Shift to Pounce. Press E for Spirit Call, a purifying wave with a short recovery. Space jumps over the Golem’s shockwave.'
    },
    {
      speaker: 'Grand Elder Owl', avatar: '🦉',
      text: 'Cleanse three creepers, then watch the Golem’s fists. When its heart glows amber, strike the core. Will you restore the four old roads?'
    }
  ],
  returning: [
    {
      speaker: 'Grand Elder Owl', avatar: '🦉',
      text: 'Welcome back, little Fox. Your cleansed paths and story checkpoints are safe. Follow the current act in your quest journal.'
    }
  ],
  owl_1: [
    {
      speaker: 'Grand Elder Owl', avatar: '🦉',
      text: 'Pounce only strikes what lies before you. Cleanse three creepers, then challenge the Golem north of the shrine. Jump when its red ring reaches you!'
    }
  ],
  owl_2: [
    {
      speaker: 'Grand Elder Owl', avatar: '🦉',
      text: 'The Golem is free, but the northern road still sleeps. Stand near each of the four monoliths and use Spirit Call. Wisps are optional friends, not keys.'
    }
  ],
  owl_3: [
    {
      speaker: 'Grand Elder Owl', avatar: '🦉',
      text: 'Aqualis guards the Grotto road. The Leviathan can only be hurt while its sapphire crest is above water. Its cleansing will open the northern pass.'
    }
  ],
  owl_4: [
    {
      speaker: 'Grand Elder Owl', avatar: '🦉',
      text: 'At Crystal Peaks, ride the geyser beside the Moon Altar. Its light breaks the Behemoth’s seal. Only then can your Pounce and Spirit Call cleanse it.'
    }
  ],
  boss_bramble: [
    {
      speaker: 'Bramblewood Golem', avatar: '🌳',
      text: 'The roots… remember sunlight. Little Fox, you have broken the Shadow’s hold, but the four chimes must wake before the northern road will open.'
    },
    {
      speaker: 'Grand Elder Owl', avatar: '🦉',
      text: 'Act II begins: Grove Harmonization. Ring all four Ancient Chimes with Spirit Call. The Grotto portal will answer their chord.'
    }
  ],
  chimes_complete: [
    {
      speaker: 'Water Sprite Aqualis', avatar: '💧',
      text: 'Four voices, one song! The northern Grotto gate is open. Come to the lagoon—the Abyssal Leviathan has swallowed my guiding light.'
    }
  ],
  realm_grotto: [
    {
      speaker: 'Water Sprite Aqualis', avatar: '💧',
      text: 'Welcome to the Whispering Azure Grotto. Watch the lagoon: when the Leviathan surfaces, its blue crest glows. Strike then; while submerged, your attacks cannot reach it.'
    },
    {
      speaker: 'Water Sprite Aqualis', avatar: '💧',
      text: 'Cleanse the Leviathan to open the northern pass to Crystal Peaks. The southern arch always leads back to the Grove.'
    }
  ],
  boss_leviathan: [
    {
      speaker: 'Abyssal Leviathan', avatar: '🐋',
      text: 'The deep is quiet again. Take my sapphire scale, little guardian. The crystalline barrier is lifting—the Moonlit Summit awaits beyond the northern arch.'
    },
    {
      speaker: 'Moon Spirit Wolf', avatar: '🐺',
      text: 'Act IV begins. Cross into Crystal Peaks and find the Moon Altar. A geyser beside it carries the light needed to wake the final seal.'
    }
  ],
  realm_peaks: [
    {
      speaker: 'Moon Spirit Wolf', avatar: '🐺',
      text: 'The Behemoth waits at the Moon Altar, sealed against ordinary attacks. Step onto the nearby crystal geyser and ride its light to the altar.'
    },
    {
      speaker: 'Moon Spirit Wolf', avatar: '🐺',
      text: 'Once the altar answers, face the Behemoth and use both attacks. The southern arch returns to the Grotto if you need to regroup.'
    }
  ],
  altar_attuned: [
    {
      speaker: 'Shadow Behemoth', avatar: '🌑',
      text: 'So the little spark has found the summit. My seal is broken—show me whether your spirit can outshine the long night!'
    },
    {
      speaker: 'Moon Spirit Wolf', avatar: '🐺',
      text: 'The altar is attuned! The Behemoth is vulnerable now. Pounce at close range or answer with Spirit Call—finish the campaign!'
    }
  ],
  boss_behemoth: [
    {
      speaker: 'Shadow Behemoth', avatar: '🌑',
      text: 'No more chains. No more borrowed darkness. The summit belongs to the dawn again… and to the brave heart that freed it.'
    },
    {
      speaker: 'Grand Elder Owl', avatar: '🦉',
      text: 'Every road is singing, little Fox. The Grove, Grotto, and Peaks are free. Golden Spirit form is yours—triple jump, boundless stamina, and a brighter trail!'
    },
    {
      speaker: 'Fox', avatar: '🦊',
      text: 'Then let us run them all beneath the morning sky. Adventure complete—but the realms are still yours to explore!'
    }
  ]
};
