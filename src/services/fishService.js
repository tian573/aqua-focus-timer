// src/services/fishService.js
// COMPLETE REPLACEMENT - This will auto-sync for all users

import firestore from '@react-native-firebase/firestore';
import auth from '@react-native-firebase/auth';

/**
 * Fetch all fish from Firebase database INCLUDING MUTATIONS
 */
export const fetchFishDatabase = async () => {
  try {
    console.log('🔥 Fetching fish database...');
    
    const fishDB = { areas: {}, mythicalFish: [] };
    
    const areasSnapshot = await firestore()
      .collection('fishDatabase')
      .get();
    
    console.log(`📁 Found ${areasSnapshot.docs.length} documents in fishDatabase`);
    
    for (const areaDoc of areasSnapshot.docs) {
      const areaId = areaDoc.id;
      console.log(`📂 Processing: ${areaId}`);
      
      if (areaId === 'mythical') {
        console.log('✨ Loading mythical fish...');
        const mythicalSnapshot = await firestore()
          .collection('fishDatabase')
          .doc('mythical')
          .collection('fish')
          .get();
        
        console.log(`🐉 Found ${mythicalSnapshot.docs.length} mythical fish documents`);
        
        fishDB.mythicalFish = mythicalSnapshot.docs.map(doc => {
          const fish = { id: doc.id, ...doc.data() };
          console.log(`  - ${fish.name} (${fish.id})`);
          return fish;
        });
        
        console.log(`✅ Loaded ${fishDB.mythicalFish.length} mythical fish`);
        continue;
      }
      
      const areaData = areaDoc.data();
      
      const fishSnapshot = await firestore()
        .collection('fishDatabase')
        .doc(areaId)
        .collection('fish')
        .get();
      
      const fishByRarity = {
        common: [],
        uncommon: [],
        rare: [],
        epic: [],
        legendary: [],
      };
      
      fishSnapshot.docs.forEach(fishDoc => {
        const fish = { id: fishDoc.id, ...fishDoc.data() };
        const rarity = fish.rarity;
        if (fishByRarity[rarity]) {
          fishByRarity[rarity].push(fish);
        }
      });
      
      fishDB.areas[areaId] = {
        ...areaData,
        fish: fishByRarity,
      };
    }
    
    console.log('✅ Fish database loaded');
    console.log(`📊 Areas loaded: ${Object.keys(fishDB.areas).length}`);
    console.log(`🐉 Mythical fish loaded: ${fishDB.mythicalFish.length}`);
    
    return fishDB;
    
  } catch (error) {
    console.error('❌ Error fetching fish database:', error);
    throw error;
  }
};

/**
 * CRITICAL: This runs on EVERY app launch and adds missing fish
 * This is what makes it work for millions of users automatically
 */
export const ensureAllFishExist = async () => {
  try {
    const userId = auth().currentUser?.uid;
    if (!userId) throw new Error('User not authenticated');

    console.log('🔍 Checking user fish collection...');

    const userFishRef = firestore()
      .collection('users')
      .doc(userId)
      .collection('fishCollection');

    // Get master database
    const fishDB = await fetchFishDatabase();
    
    // Get user's current fish
    const existingSnapshot = await userFishRef.get();
    const existingFishIds = new Set();
    existingSnapshot.forEach(doc => {
      existingFishIds.add(doc.id);
    });

    console.log(`📊 User has ${existingFishIds.size} fish`);

    // Build list of ALL fish that should exist (including mutations)
    const allFishThatShouldExist = [];
    
    Object.values(fishDB.areas).forEach(area => {
      const rarities = ['common', 'uncommon', 'rare', 'epic', 'legendary'];
      
      rarities.forEach(rarity => {
        if (area.fish[rarity]) {
          area.fish[rarity].forEach(fish => {
            allFishThatShouldExist.push({
              ...fish,
              areaId: area.id,
              areaName: area.name,
            });
          });
        }
      });
    });

    console.log(`🎣 Area fish count: ${allFishThatShouldExist.length}`);

    // Add mythical fish
    if (fishDB.mythicalFish && fishDB.mythicalFish.length > 0) {
      console.log(`✨ Adding ${fishDB.mythicalFish.length} mythical fish to sync list...`);
      fishDB.mythicalFish.forEach(fish => {
        console.log(`  - Adding ${fish.name} (${fish.id}) to sync list`);
        allFishThatShouldExist.push({
          ...fish,
          areaId: 'mythical',
          areaName: 'Mythical',
        });
      });
    } else {
      console.warn('⚠️ No mythical fish found in database!');
    }

    console.log(`🎣 Total fish in database (including mythical): ${allFishThatShouldExist.length}`);

    // Find missing fish
    const missingFish = allFishThatShouldExist.filter(
      fish => !existingFishIds.has(fish.id)
    );

    if (missingFish.length === 0) {
      console.log('✅ User collection is complete');
      return 0;
    }

    console.log(`➕ Found ${missingFish.length} missing fish, adding now...`);
    missingFish.forEach(fish => {
      console.log(`  - Missing: ${fish.name} (${fish.id}) [${fish.rarity}]`);
    });

    // Add missing fish in batches
    const batchSize = 500; // Firestore batch limit
    let addedCount = 0;

    for (let i = 0; i < missingFish.length; i += batchSize) {
      const batch = firestore().batch();
      const chunk = missingFish.slice(i, i + batchSize);

      chunk.forEach(fish => {
        const fishDoc = userFishRef.doc(fish.id);
        batch.set(fishDoc, {
          ...fish,
          rarity: fish.rarity.toLowerCase(), // IMPORTANT: Force lowercase rarity
          caught: false,
          caughtAt: null,
          caughtCount: 0,
        });
        
        console.log(`➕ Adding: ${fish.name} (${fish.id})${fish.isMutation ? ' [MUTATION]' : ''}`);
        addedCount++;
      });

      await batch.commit();
    }

    console.log(`✅ Added ${addedCount} fish to collection`);
    return addedCount;
    
  } catch (error) {
    console.error('❌ Error ensuring fish exist:', error);
    throw error;
  }
};

/**
 * Get user's fish collection - NO FILTERING
 */
export const getUserFishCollection = async () => {
  try {
    const userId = auth().currentUser?.uid;
    if (!userId) throw new Error('User not authenticated');

    const snapshot = await firestore()
      .collection('users')
      .doc(userId)
      .collection('fishCollection')
      .get();

    const fishCollection = {};
    
    snapshot.forEach(doc => {
      const data = doc.data();
      const areaId = data.areaId;
      const rarity = data.rarity;
      
      if (!fishCollection[areaId]) {
        fishCollection[areaId] = {
          name: data.areaName,
          common: [],
          uncommon: [],
          rare: [],
          epic: [],
          legendary: [],
          mythical: [],
        };
      }
      
      if (fishCollection[areaId][rarity]) {
        fishCollection[areaId][rarity].push({
          id: doc.id,
          ...data,
        });
      }
    });

    return fishCollection;
  } catch (error) {
    console.error('❌ Error getting fish collection:', error);
    throw error;
  }
};

/**
 * Get fish collection progress
 */
export const getFishCollectionProgress = async () => {
  try {
    const userId = auth().currentUser?.uid;
    if (!userId) throw new Error('User not authenticated');

    const snapshot = await firestore()
      .collection('users')
      .doc(userId)
      .collection('fishCollection')
      .get();

    let total = 0;
    let caught = 0;

    snapshot.forEach(doc => {
      total++;
      if (doc.data().caught) {
        caught++;
      }
    });

    return {total, caught};
  } catch (error) {
    console.error('❌ Error getting progress:', error);
    return {total: 0, caught: 0};
  }
};

/**
 * DEPRECATED - Use ensureAllFishExist instead
 */
export const syncMissingFish = async () => {
  return ensureAllFishExist();
};

/**
 * DEPRECATED - Use ensureAllFishExist instead
 */
export const initializeUserFishCollection = async () => {
  return ensureAllFishExist();
};

/**
 * Mark a fish as caught
 */
export const catchFish = async (fishId) => {
  try {
    const userId = auth().currentUser?.uid;
    if (!userId) throw new Error('User not authenticated');

    const fishDocRef = firestore()
      .collection('users')
      .doc(userId)
      .collection('fishCollection')
      .doc(fishId);

    const fishDoc = await fishDocRef.get();
    
    if (!fishDoc.exists) {
      console.warn(`Fish ${fishId} not found, syncing...`);
      await ensureAllFishExist();
    }
    
    await fishDocRef.update({
      caught: true,
      caughtAt: firestore.FieldValue.serverTimestamp(),
      caughtCount: firestore.FieldValue.increment(1),
    });
    
    console.log(`✅ Caught ${fishId}`);
    
  } catch (error) {
    console.error('❌ Error catching fish:', error);
    throw error;
  }
};

/**
 * Get fish by area ID
 */
export const getFishByArea = async (areaId) => {
  try {
    const userId = auth().currentUser?.uid;
    if (!userId) throw new Error('User not authenticated');

    const snapshot = await firestore()
      .collection('users')
      .doc(userId)
      .collection('fishCollection')
      .where('areaId', '==', areaId)
      .get();

    const fish = [];
    snapshot.forEach(doc => {
      fish.push({
        id: doc.id,
        ...doc.data(),
      });
    });

    return fish;
  } catch (error) {
    console.error('❌ Error getting fish by area:', error);
    throw error;
  }
};

/**
 * Subscribe to fish collection changes
 */
export const subscribeToFishCollection = (callback) => {
  const userId = auth().currentUser?.uid;
  if (!userId) {
    console.error('User not authenticated');
    return () => {};
  }

  return firestore()
    .collection('users')
    .doc(userId)
    .collection('fishCollection')
    .onSnapshot(
      snapshot => {
        const fishCollection = {};
        
        snapshot.forEach(doc => {
          const data = doc.data();
          const areaId = data.areaId;
          const rarity = data.rarity;
          
          if (!fishCollection[areaId]) {
            fishCollection[areaId] = {
              name: data.areaName,
              common: [],
              uncommon: [],
              rare: [],
              epic: [],
              legendary: [],
              mythical: [],
            };
          }
          
          if (fishCollection[areaId][rarity]) {
            fishCollection[areaId][rarity].push({
              id: doc.id,
              ...data,
            });
          }
        });

        callback(fishCollection);
      },
      error => {
        console.error('❌ Error in subscription:', error);
      }
    );
};

/**
 * Get mutation fish data
 */
export const getMutationFishData = async (mutationFishId) => {
  try {
    const userId = auth().currentUser?.uid;
    if (!userId) throw new Error('User not authenticated');

    const fishDoc = await firestore()
      .collection('users')
      .doc(userId)
      .collection('fishCollection')
      .doc(mutationFishId)
      .get();

    if (fishDoc.exists) {
      return {
        id: fishDoc.id,
        ...fishDoc.data(),
      };
    }
    
    return null;
  } catch (error) {
    console.error('❌ Error getting mutation fish:', error);
    return null;
  }
};