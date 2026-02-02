// src/data/fishImages.js
// Image map for all fish - maps fish ID to image file

export const FISH_IMAGES = {
  // ===== WHISPERWIND GROVE =====
  // Common
  'wg_c1': require('../../assets/image/WhisperingGrove/silverfinMinnow.png'),
  'wg_c2': require('../../assets/image/WhisperingGrove/riverPerch.png'),
  
  // Uncommon
  'wg_u1': require('../../assets/image/WhisperingGrove/sunbeamTrout.png'),
  'wg_u1_mutation': require('../../assets/image/WhisperingGrove/primasticTrout.png'),
  'wg_u2': require('../../assets/image/WhisperingGrove/zephyr-scaleKoi.png'),
  
  // Rare
  'wg_r1': require('../../assets/image/WhisperingGrove/whisperwindKoi.png'),
  'wg_r1_mutation': require('../../assets/image/WhisperingGrove/primasticTrout.png'),
  'wg_r2': require('../../assets/image/WhisperingGrove/goldenSalmon.png'),
  
  // Epic
  'wg_e1': require('../../assets/image/WhisperingGrove/enchantedGuardian.png'),
  'wg_e2': require('../../assets/image/WhisperingGrove/glimmerscaleLeviathan.png'),
  
  // Legendary
  'wg_l1': require('../../assets/image/WhisperingGrove/whisperingOracleFish.png'),
  'wg_l2': require('../../assets/image/WhisperingGrove/aetherfinWyrm.png'),
  'wg_l2_mutation': require('../../assets/image/WhisperingGrove/galaxyfinWyrm.png'),

  // ===== SUNKEN GROTTO =====
  // Common
  'sg_c1': require('../../assets/image/SunkenGrotto/mudfinDarter.png'),
  'sg_c2': require('../../assets/image/SunkenGrotto/rockFish.png'),
  
  // Uncommon
  'sg_u1': require('../../assets/image/SunkenGrotto/caveTetra.png'),
  'sg_u2': require('../../assets/image/SunkenGrotto/ghostlyJelly.png'),
  
  // Rare
  'sg_r1': require('../../assets/image/SunkenGrotto/grottoFlounder.png'),
  'sg_r2': require('../../assets/image/SunkenGrotto/crystaleyePike.png'),
  
  // Epic
  'sg_e1': require('../../assets/image/SunkenGrotto/abyssalAngler.png'),
  'sg_e2': require('../../assets/image/SunkenGrotto/BioluminescentRay.png'),
  
  // Legendary
  'sg_l1': require('../../assets/image/SunkenGrotto/sunkenTreasureEater.png'),
  'sg_l2': require('../../assets/image/SunkenGrotto/ancientstarGazer.png'),

  // ===== DRAGON'S TOOTH SHOALS =====
  // Common
  'dt_c1': require('../../assets/image/DragonsToothShoals/greyfin.png'),
  'dt_c2': require('../../assets/image/DragonsToothShoals/stripedBasslet.png'),
  
  // Uncommon
  'dt_u1': require('../../assets/image/DragonsToothShoals/obsidianLoach.png'),
  'dt_u2': require('../../assets/image/DragonsToothShoals/kingCrab.png'),
  'dt_u2_mutation': require('../../assets/image/DragonsToothShoals/realkingcrab.png'),
  
  // Rare
  'dt_r1': require('../../assets/image/DragonsToothShoals/volcanicPuffer.png'),
  'dt_r2': require('../../assets/image/DragonsToothShoals/amethystEel.png'),
  
  // Epic
  'dt_e1': require('../../assets/image/DragonsToothShoals/magmacoreGrouper.png'),
  'dt_e2': require('../../assets/image/DragonsToothShoals/dragontoothSnapper.png'),
  
  // Legendary
  'dt_l1': require('../../assets/image/DragonsToothShoals/obsidianseaDragon.png'),
  'dt_l2': require('../../assets/image/DragonsToothShoals/solarFlareMarin.png'),

  // ===== CELESTIAL ABYSS =====
  // Common
  'ca_c1': require('../../assets/image/CelestialAbyss/shallowWaterShrimp.png'),
  'ca_c2': require('../../assets/image/CelestialAbyss/commonGuppy.png'),
  
  // Uncommon
  'ca_u1': require('../../assets/image/CelestialAbyss/glowberryCarp.png'),
  'ca_u2': require('../../assets/image/CelestialAbyss/spottedCatfish.png'),
  
  // Rare
  'ca_r1': require('../../assets/image/CelestialAbyss/starlightSquid.png'),
  'ca_r2': require('../../assets/image/CelestialAbyss/phantomShark.png'),
  'ca_r2_mutation': require('../../assets/image/CelestialAbyss/etherealShark.png'),
  
  // Epic
  'ca_e1': require('../../assets/image/CelestialAbyss/voidtouchedTuna.png'),
  'ca_e2': require('../../assets/image/CelestialAbyss/celestialBetta.png'),
  
  // Legendary
  'ca_l1': require('../../assets/image/CelestialAbyss/nebulaWhale.png'),
  'ca_l2': require('../../assets/image/CelestialAbyss/celestialKraken.png'),

  // ===== MYTHICAL FISH (All Areas) =====
  'myth_1': require('../../assets/image/MythicalFish/chronosFish.png'),
  'myth_1_mutation': require('../../assets/image/MythicalFish/primeChronos.png'),
  'myth_2': require('../../assets/image/MythicalFish/NamatoFish.png'),
  'myth_4': require('../../assets/image/MythicalFish/Shitakeia.png'),
};

// Helper function to get fish image by ID
export const getFishImage = (fishId) => {
  return FISH_IMAGES[fishId] || null;
};