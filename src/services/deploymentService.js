// src/services/deploymentService.js
import firestore from '@react-native-firebase/firestore';
import { FISH_DATABASE, MYTHICAL_FISH } from '../data/fishDataStructure';

export const deployFishDatabase = async () => {
  try {
    console.log('🚀 Deploying fish database...');
    
    const batch = firestore().batch();
    
    // Deploy each area
    Object.entries(FISH_DATABASE.areas).forEach(([areaId, areaData]) => {
      console.log(`📍 ${areaData.name}`);
      
      // Area metadata
      const areaRef = firestore()
        .collection('fishDatabase')
        .doc(areaId);
      
      batch.set(areaRef, {
        id: areaData.id,
        name: areaData.name,
        description: areaData.description,
        difficulty: areaData.difficulty,
        unlocked: areaData.unlocked,
        requiredLevel: areaData.requiredLevel || 0,
      });
      
      // Deploy all fish in this area
      Object.entries(areaData.fish).forEach(([rarity, fishList]) => {
        fishList.forEach(fish => {
          const fishRef = firestore()
            .collection('fishDatabase')
            .doc(areaId)
            .collection('fish')
            .doc(fish.id);
          
          batch.set(fishRef, fish);
          console.log(`  ✅ ${fish.name}`);
        });
      });
    });
    
    // Deploy mythical fish
    console.log('✨ Mythical Fish');
    MYTHICAL_FISH.forEach(fish => {
      const mythRef = firestore()
        .collection('fishDatabase')
        .doc('mythical')
        .collection('fish')
        .doc(fish.id);
      
      batch.set(mythRef, fish);
      console.log(`  ✅ ${fish.name}`);
    });
    
    await batch.commit();
    console.log('🎉 Deployment complete!');
    
    return { success: true, message: 'Database deployed successfully!' };
    
  } catch (error) {
    console.error('❌ Error:', error);
    throw error;
  }
};