// src/data/fishDataStructure.js

export const FISH_DATABASE = {
  areas: {
    whisperwindGrove: {
      id: 'whisperwindGrove',
      name: 'Whisperwind Grove',
      description: 'A serene forest clearing where gentle winds carry ancient secrets',
      difficulty: 'Beginner',
      unlocked: true,
      fish: {
        common: [
          {
            id: 'wg_c1',
            name: 'Silverfin Minnow',
            rarity: 'common',
            description: 'A small, silvery fish that darts through calm waters.',
            baseValue: 10,
          },
          {
            id: 'wg_c2',
            name: 'River Perch',
            rarity: 'common',
            description: 'A sturdy fish found in slow-moving rivers.',
            baseValue: 12,
          },
        ],
        uncommon: [
          {
            id: 'wg_u1',
            name: 'Sunbeam Trout',
            rarity: 'uncommon',
            description: 'A golden trout that shimmers in the sunlight.',
            baseValue: 25,
            mutation: 'Prismatic Trout',
          },
          {
            id: 'wg_u1_mutation',
            name: 'Prismatic Trout',
            rarity: 'uncommon',
            description: 'A rare mutation of Sunbeam Trout with rainbow-colored scales that refract light into dazzling patterns.',
            baseValue: 45,
            isMutation: true,
            mutationFrom: 'wg_u1',
          },
          {
            id: 'wg_u2',
            name: 'Bronze-scale Bream',
            rarity: 'uncommon',
            description: 'A broad fish with metallic bronze scales.',
            baseValue: 28,
          },
        ],
        rare: [
          {
            id: 'wg_r1',
            name: 'Whisperwind Koi',
            rarity: 'rare',
            description: 'A beautiful koi that moves with the wind currents.',
            baseValue: 50,
            mutation: 'Zephyr-scale Koi',
          },
          {
            id: 'wg_r1_mutation',
            name: 'Zephyr-scale Koi',
            rarity: 'rare',
            description: 'An evolved Whisperwind Koi that has mastered the art of riding wind currents, with scales as light as air.',
            baseValue: 95,
            isMutation: true,
            mutationFrom: 'wg_r1',
          },
          {
            id: 'wg_r2',
            name: 'Golden Salmon',
            rarity: 'rare',
            description: 'A magnificent salmon with pure golden scales.',
            baseValue: 55,
          },
        ],
        epic: [
          {
            id: 'wg_e1',
            name: 'Enchanted Guardian',
            rarity: 'epic',
            description: 'A mystical protector of the forest waters.',
            baseValue: 100,
          },
          {
            id: 'wg_e2',
            name: 'Glimmer-scale Leviathan',
            rarity: 'epic',
            description: 'A massive fish covered in glittering scales.',
            baseValue: 110,
            mutation: 'Aurora-scale Leviathan',
          },
          {
            id: 'wg_e2_mutation',
            name: 'Aurora-scale Leviathan',
            rarity: 'epic',
            description: 'A legendary transformation where the Leviathan\'s scales now shimmer with the ethereal lights of the aurora borealis.',
            baseValue: 220,
            isMutation: true,
            mutationFrom: 'wg_e2',
          },
        ],
        legendary: [
          {
            id: 'wg_l1',
            name: 'Whispering Oracle-Fish',
            rarity: 'legendary',
            description: 'An ancient fish said to know all secrets of the grove.',
            baseValue: 250,
          },
          {
            id: 'wg_l2',
            name: 'Aether-fin Wyrm',
            rarity: 'legendary',
            description: 'A serpentine fish that phases between dimensions.',
            baseValue: 300,
            mutation: 'Galaxy-fin Wyrm',
          },
          {
            id: 'wg_l2_mutation',
            name: 'Galaxy-fin Wyrm',
            rarity: 'legendary',
            description: 'The ultimate evolution of the Aether-fin Wyrm, whose fins now contain swirling galaxies and cosmic nebulae.',
            baseValue: 600,
            isMutation: true,
            mutationFrom: 'wg_l2',
          },
        ],
      },
    },
    sunkenGrotto: {
      id: 'sunkenGrotto',
      name: 'Sunken Grotto',
      description: 'Deep underwater caves illuminated by bioluminescent creatures',
      difficulty: 'Beginner',
      unlocked: true,
      fish: {
        common: [
          {
            id: 'sg_c1',
            name: 'Mudfin Darter',
            rarity: 'common',
            description: 'A bottom-dwelling fish that loves murky waters.',
            baseValue: 11,
          },
          {
            id: 'sg_c2',
            name: 'Rockfish',
            rarity: 'common',
            description: 'A hardy fish that hides among the rocks.',
            baseValue: 13,
          },
        ],
        uncommon: [
          {
            id: 'sg_u1',
            name: 'Cave Tetra',
            rarity: 'uncommon',
            description: 'A small fish adapted to cave life.',
            baseValue: 26,
          },
          {
            id: 'sg_u2',
            name: 'Ghostly Jellyfish',
            rarity: 'uncommon',
            description: 'A translucent jellyfish that glows faintly.',
            baseValue: 30,
          },
        ],
        rare: [
          {
            id: 'sg_r1',
            name: 'Grotto Flounder',
            rarity: 'rare',
            description: 'A flatfish perfectly camouflaged against cave floors.',
            baseValue: 52,
          },
          {
            id: 'sg_r2',
            name: 'Crystal-eye Pike',
            rarity: 'rare',
            description: 'A predatory fish with crystalline eyes.',
            baseValue: 58,
          },
        ],
        epic: [
          {
            id: 'sg_e1',
            name: 'Abyssal Angler',
            rarity: 'epic',
            description: 'A deep-dwelling fish with a bioluminescent lure.',
            baseValue: 105,
          },
          {
            id: 'sg_e2',
            name: 'Bioluminescent Ray',
            rarity: 'epic',
            description: 'A graceful ray that lights up the dark waters.',
            baseValue: 115,
          },
        ],
        legendary: [
          {
            id: 'sg_l1',
            name: 'Sunken Treasure-Eater',
            rarity: 'legendary',
            description: 'A massive fish attracted to shiny objects.',
            baseValue: 270,
          },
          {
            id: 'sg_l2',
            name: 'Ancient Star-Gazer',
            rarity: 'legendary',
            description: 'An ancient fish that seems to observe the cosmos.',
            baseValue: 320,
          },
        ],
      },
    },
    dragonsToothShoals: {
      id: 'dragonsToothShoals',
      name: "Dragon's Tooth Shoals",
      description: 'Treacherous rocky shores where legendary dragons once dwelled',
      difficulty: 'Intermediate',
      unlocked: false,
      requiredLevel: 15,
      fish: {
        common: [
          {
            id: 'dt_c1',
            name: 'Greyfin',
            rarity: 'common',
            description: 'A grey-scaled fish adapted to rocky coastlines.',
            baseValue: 15,
          },
          {
            id: 'dt_c2',
            name: 'Striped Basslet',
            rarity: 'common',
            description: 'A small striped fish found near volcanic shores.',
            baseValue: 14,
          },
        ],
        uncommon: [
          {
            id: 'dt_u1',
            name: 'Obsidian Loach',
            rarity: 'uncommon',
            description: 'A bottom-feeder with scales like volcanic glass.',
            baseValue: 32,
          },
          {
            id: 'dt_u2',
            name: 'King Crab',
            rarity: 'uncommon',
            description: 'A massive crustacean with powerful claws, forgot about the crown though.',
            baseValue: 35,
          },
          {
            id: 'dt_u2_mutation',
            name: 'The Real King Crab',
            rarity: 'uncommon',
            description: 'Found his crown.',
            baseValue: 70,
            isMutation: true,
            mutationFrom: 'dt_u2',
          },
        ],
        rare: [
          {
            id: 'dt_r1',
            name: 'Volcanic Puffer',
            rarity: 'rare',
            description: 'A pufferfish that thrives in hot waters.',
            baseValue: 60,
          },
          {
            id: 'dt_r2',
            name: 'Amethyst Eel',
            rarity: 'rare',
            description: 'A serpentine eel with purple crystalline scales.',
            baseValue: 65,
          },
        ],
        epic: [
          {
            id: 'dt_e1',
            name: 'Magma-core Grouper',
            rarity: 'epic',
            description: 'A large fish with molten patterns in its scales.',
            baseValue: 120,
          },
          {
            id: 'dt_e2',
            name: "Dragon's Tooth Snapper",
            rarity: 'epic',
            description: 'A fierce predator with razor-sharp teeth.',
            baseValue: 130,
          },
        ],
        legendary: [
          {
            id: 'dt_l1',
            name: 'Obsidian Sea Dragon',
            rarity: 'legendary',
            description: 'A draconic fish wreathed in volcanic energy.',
            baseValue: 350,
            mutation: 'Infernal Sea Dragon',
          },
          {
            id: 'dt_l1_mutation',
            name: 'Infernal Sea Dragon',
            rarity: 'legendary',
            description: 'The awakened form of the Obsidian Sea Dragon, now wreathed in eternal hellfire and radiating destructive power.',
            baseValue: 700,
            isMutation: true,
            mutationFrom: 'dt_l1',
          },
          {
            id: 'dt_l2',
            name: 'Solar Flare Marlin',
            rarity: 'legendary',
            description: 'A blazing marlin that moves like living fire.',
            baseValue: 380,
          },
        ],
      },
    },
    celestialAbyss: {
      id: 'celestialAbyss',
      name: 'Celestial Abyss',
      description: 'The deepest ocean trench where starlight meets eternal darkness',
      difficulty: 'Advanced',
      unlocked: false,
      requiredLevel: 35,
      fish: {
        common: [
          {
            id: 'ca_c1',
            name: 'Shallow-water Shrimp',
            rarity: 'common',
            description: 'A translucent shrimp that glows faintly in the dark.',
            baseValue: 16,
          },
          {
            id: 'ca_c2',
            name: 'Common Guppy',
            rarity: 'common',
            description: 'A colorful small fish found in the upper waters.',
            baseValue: 10,
          },
        ],
        uncommon: [
          {
            id: 'ca_u1',
            name: 'Glowberry Carp',
            rarity: 'uncommon',
            description: 'A carp with berry-like luminescent nodes.',
            baseValue: 38,
          },
          {
            id: 'ca_u2',
            name: 'Spotted Catfish',
            rarity: 'uncommon',
            description: 'A bottom-dweller with distinctive star-like spots.',
            baseValue: 40,
          },
        ],
        rare: [
          {
            id: 'ca_r1',
            name: 'Starlight Squid',
            rarity: 'rare',
            description: 'A bioluminescent squid that mimics constellations.',
            baseValue: 70,
          },
          {
            id: 'ca_r2',
            name: 'Phantom Shark',
            rarity: 'rare',
            description: 'A ghostly shark that phases through solid matter.',
            baseValue: 75,
            mutation: 'Ethereal Shark',
          },
          {
            id: 'ca_r2_mutation',
            name: 'Ethereal Shark',
            rarity: 'rare',
            description: 'A transcendent Phantom Shark that exists simultaneously in multiple dimensions, barely visible to the mortal eye.',
            baseValue: 140,
            isMutation: true,
            mutationFrom: 'ca_r2',
          },
        ],
        epic: [
          {
            id: 'ca_e1',
            name: 'Void-touched Tuna',
            rarity: 'epic',
            description: 'A massive tuna infused with cosmic energy.',
            baseValue: 140,
          },
          {
            id: 'ca_e2',
            name: 'Celestial Betta',
            rarity: 'epic',
            description: 'A flowing-finned fish that trails stardust.',
            baseValue: 150,
            mutation: 'Supernova Betta',
          },
          {
            id: 'ca_e2_mutation',
            name: 'Supernova Betta',
            rarity: 'epic',
            description: 'An explosive evolution of the Celestial Betta, radiating with the raw power of a dying star about to go supernova.',
            baseValue: 300,
            isMutation: true,
            mutationFrom: 'ca_e2',
          },
        ],
        legendary: [
          {
            id: 'ca_l1',
            name: 'Nebula Whale (Miniature)',
            rarity: 'legendary',
            description: 'A whale-like creature containing a miniature cosmos.',
            baseValue: 400,
          },
          {
            id: 'ca_l2',
            name: 'Celestial Kraken',
            rarity: 'legendary',
            description: 'An ancient kraken that commands the abyss.',
            baseValue: 450,
          },
        ],
      },
    },
  },
};

// Mythical Fish - Can be found in ANY area with extremely low drop rate
export const MYTHICAL_FISH = [
  {
    id: 'myth_1',
    name: 'Chronos Fish',
    rarity: 'mythical',
    description: 'A legendary fish that controls the flow of time itself.',
    baseValue: 1000,
    mutation: 'Prime Chronos',
  },
  {
    id: 'myth_1_mutation',
    name: 'Prime Chronos',
    rarity: 'mythical',
    description: 'The ultimate form of Chronos Fish, master of all timelines and temporal dimensions. It exists in all moments simultaneously.',
    baseValue: 2500,
    isMutation: true,
    mutationFrom: 'myth_1',
  },
  {
    id: 'myth_2',
    name: 'Namazu',
    rarity: 'mythical',
    description: 'A giant catfish from Japanese mythology that causes earthquakes when it thrashes.',
    baseValue: 950,
  },
  {
    id: 'myth_4',
    name: 'Shitakeia',
    rarity: 'mythical',
    description: 'A huge magical eel from Melanesian mythology that dwells in the depths and protects its domain.',
    baseValue: 920,
  },
];

export const BASE_RARITY_RATES = {
  common: 0.60,      // 60% (increased from 50%)
  uncommon: 0.25,    // 25% (decreased from 28%)
  rare: 0.10,        // 10% (decreased from 14%)
  epic: 0.04,        // 4% (decreased from 6%)
  legendary: 0.009,  // 0.9% (halved from 1.8%)
  mythical: 0.001,   // 0.1% (halved from 0.2%)
};

// Maximum rates at 1800+ seconds (30 minutes)
export const MAX_RARITY_RATES = {
  common: 0.35,      // 35% (increased from 30%)
  uncommon: 0.30,    // 30% (increased from 28%)
  rare: 0.20,        // 20% (decreased from 22%)
  epic: 0.10,        // 10% (decreased from 12%)
  legendary: 0.04,   // 4% (decreased from 6%)
  mythical: 0.01,    // 1% (halved from 2%)
};

// Time milestones for progressive improvement (in seconds)
// BALANCED: Extended time requirements
export const TIME_MILESTONES = {
  milestone1: 120,   // 2 minutes (was 1 minute)
  milestone2: 300,   // 5 minutes (was 2 minutes)
  milestone3: 600,   // 10 minutes (was 3 minutes)
  milestone4: 1200,  // 20 minutes (was 5 minutes)
  milestone5: 1800,  // 30 minutes (was 10 minutes)
};

/**
 * Calculate current rarity rates based on focus time
 * BALANCED: Slower progression, requires more dedication
 */
export const calculateRarityRates = (focusTimeSeconds) => {
  const maxTime = TIME_MILESTONES.milestone5;
  const progress = Math.min(focusTimeSeconds / maxTime, 1); // 0 to 1
  
  const rates = {};
  
  Object.keys(BASE_RARITY_RATES).forEach(rarity => {
    const baseRate = BASE_RARITY_RATES[rarity];
    const maxRate = MAX_RARITY_RATES[rarity];
    
    // Use exponential curve for legendary and mythical (slower unlock)
    if (rarity === 'legendary' || rarity === 'mythical') {
      // Exponential curve: progress^2 makes it unlock much slower
      const exponentialProgress = Math.pow(progress, 2);
      rates[rarity] = baseRate + (maxRate - baseRate) * exponentialProgress;
    } else {
      // Linear for other rarities
      rates[rarity] = baseRate + (maxRate - baseRate) * progress;
    }
  });
  
  return rates;
};


export const getNextMilestoneMessage = (focusTimeSeconds) => {
  if (focusTimeSeconds < TIME_MILESTONES.milestone1) {
    return `Better rates in ${TIME_MILESTONES.milestone1 - focusTimeSeconds}s`;
  } else if (focusTimeSeconds < TIME_MILESTONES.milestone2) {
    return `Better rates in ${TIME_MILESTONES.milestone2 - focusTimeSeconds}s`;
  } else if (focusTimeSeconds < TIME_MILESTONES.milestone3) {
    return `Better rates in ${TIME_MILESTONES.milestone3 - focusTimeSeconds}s`;
  } else if (focusTimeSeconds < TIME_MILESTONES.milestone4) {
    return `Better rates in ${TIME_MILESTONES.milestone4 - focusTimeSeconds}s`;
  } else if (focusTimeSeconds < TIME_MILESTONES.milestone5) {
    return `Max rates in ${TIME_MILESTONES.milestone5 - focusTimeSeconds}s`;
  }
  return 'Maximum rates achieved! 🌟';
};

// Mutation chance: 10% (reduced from 15% - mutations also harder to get)
export const MUTATION_CHANCE = 0.10;

// Rarity configuration
export const RARITY_CONFIG = {
  common: {
    color: '#808080',
    glow: 'rgba(128, 128, 128, 0.3)',
    label: 'Common',
  },
  uncommon: {
    color: '#4CAF50',
    glow: 'rgba(76, 175, 80, 0.3)',
    label: 'Uncommon',
  },
  rare: {
    color: '#2196F3',
    glow: 'rgba(33, 150, 243, 0.3)',
    label: 'Rare',
  },
  epic: {
    color: '#9C27B0',
    glow: 'rgba(156, 39, 176, 0.3)',
    label: 'Epic',
  },
  legendary: {
    color: '#FFD700',
    glow: 'rgba(255, 215, 0, 0.3)',
    label: 'Legendary',
  },
  mythical: {
    color: '#FF1744',
    glow: 'rgba(255, 23, 68, 0.3)',
    label: 'Mythical',
  },
};

// Helper function to get all fish from all areas (sorted by rarity)
export const getAllFish = () => {
  const allFish = [];
  const rarityOrder = ['common', 'uncommon', 'rare', 'epic', 'legendary', 'mythical'];
  
  Object.values(FISH_DATABASE.areas).forEach(area => {
    rarityOrder.forEach(rarity => {
      if (area.fish[rarity]) {
        allFish.push(...area.fish[rarity].map(fish => ({...fish, area: area.id, areaName: area.name})));
      }
    });
  });
  
  // Add mythical fish
  allFish.push(...MYTHICAL_FISH.map(fish => ({...fish, area: 'all', areaName: 'All Areas'})));
  
  return allFish;
};

// Helper function to get fish by area (sorted by rarity)
export const getFishByArea = (areaId) => {
  const area = FISH_DATABASE.areas[areaId];
  if (!area) return [];
  
  const allFish = [];
  const rarityOrder = ['common', 'uncommon', 'rare', 'epic', 'legendary'];
  
  rarityOrder.forEach(rarity => {
    if (area.fish[rarity]) {
      allFish.push(...area.fish[rarity]);
    }
  });
  
  return allFish;
};

// Helper function to calculate total fish count
export const getTotalFishCount = () => {
  let count = 0;
  Object.values(FISH_DATABASE.areas).forEach(area => {
    Object.keys(area.fish).forEach(rarity => {
      if (area.fish[rarity]) count += area.fish[rarity].length;
    });
  });
  // Add mythical fish count
  count += MYTHICAL_FISH.length;
  return count;
};