// src/services/userStatsService.js
import firestore from '@react-native-firebase/firestore';
import auth from '@react-native-firebase/auth';

/**
 * Initialize user stats in Firestore
 */
export const initializeUserStats = async () => {
  try {
    const userId = auth().currentUser?.uid;
    if (!userId) throw new Error('User not authenticated');

    const userStatsRef = firestore().collection('users').doc(userId).collection('stats').doc('current');
    
    const doc = await userStatsRef.get();
    
    if (!doc.exists) {
      const today = new Date().toDateString();
      await userStatsRef.set({
        level: 0,
        experience: 0,
        totalFocusTime: 0,
        totalFishCaught: 0,
        todayFocusTime: 0,
        todayFishCaught: 0,
        lastActiveDate: today,
        streak: 0,
        longestStreak: 0,
        longestFocusSession: 0, // NEW: Track longest focus session
        createdAt: firestore.FieldValue.serverTimestamp(),
        updatedAt: firestore.FieldValue.serverTimestamp(),
      });
      console.log('User stats initialized');
    }
  } catch (error) {
    console.error('Error initializing user stats:', error);
    throw error;
  }
};

/**
 * Get user stats
 */
export const getUserStats = async () => {
  try {
    const userId = auth().currentUser?.uid;
    if (!userId) throw new Error('User not authenticated');

    const userStatsRef = firestore().collection('users').doc(userId).collection('stats').doc('current');
    const doc = await userStatsRef.get();
    
    if (doc.exists) {
      return doc.data();
    }
    
    // Initialize if doesn't exist
    await initializeUserStats();
    const newDoc = await userStatsRef.get();
    return newDoc.data();
  } catch (error) {
    console.error('Error getting user stats:', error);
    throw error;
  }
};

/**
 * Update streak based on last active date
 * FIXED: Now uses set with merge instead of update
 */
export const updateStreak = async () => {
  try {
    const userId = auth().currentUser?.uid;
    if (!userId) throw new Error('User not authenticated');

    const userStatsRef = firestore()
      .collection('users')
      .doc(userId)
      .collection('stats')
      .doc('current');
    
    // Force fresh read from server (not cache)
    const doc = await userStatsRef.get({ source: 'server' });
    
    // Get today's date at midnight for consistent comparison
    const now = new Date();
    const todayMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const todayStr = todayMidnight.toDateString();
    
    console.log('=== STREAK UPDATE DEBUG ===');
    console.log('Current time:', now.toLocaleString());
    console.log('Today (midnight):', todayStr);
    
    if (!doc.exists) {
      console.log('📄 Stats document does not exist, initializing with streak 1...');
      await userStatsRef.set({
        level: 0,
        experience: 0,
        totalFocusTime: 0,
        totalFishCaught: 0,
        todayFocusTime: 0,
        todayFishCaught: 0,
        lastActiveDate: todayStr,
        streak: 1,
        longestStreak: 1,
        longestFocusSession: 0,
        createdAt: firestore.FieldValue.serverTimestamp(),
        updatedAt: firestore.FieldValue.serverTimestamp(),
      });
      console.log('✅ Initialized with streak: 1');
      return;
    }

    const data = doc.data();
    
    if (!data) {
      console.log('⚠️ Stats data is undefined, reinitializing...');
      await initializeUserStats();
      return;
    }
    
    const lastActiveDate = data.lastActiveDate || '';
    const currentStreak = data.streak || 0;
    
    console.log('📊 Current Stats:');
    console.log('  - Last Active Date:', lastActiveDate);
    console.log('  - Current Streak:', currentStreak);
    console.log('  - Longest Streak:', data.longestStreak || 0);
    
    // Check if it's a new day
    if (lastActiveDate === todayStr) {
      console.log('⏸️ Same day - no streak update needed');
      return;
    }
    
    console.log('🆕 New day detected!');
    
    // Calculate yesterday's date at midnight
    const yesterdayMidnight = new Date(todayMidnight);
    yesterdayMidnight.setDate(yesterdayMidnight.getDate() - 1);
    const yesterdayStr = yesterdayMidnight.toDateString();
    
    console.log('  - Yesterday was:', yesterdayStr);
    console.log('  - Checking if consecutive:', lastActiveDate === yesterdayStr);
    
    let newStreak;
    
    if (lastActiveDate === yesterdayStr) {
      // Consecutive day - increment streak
      newStreak = currentStreak + 1;
      console.log('✅ CONSECUTIVE DAY! Incrementing streak:', currentStreak, '→', newStreak);
    } else if (lastActiveDate === '') {
      // First time or no previous date
      newStreak = 1;
      console.log('🆕 First activity or missing date. Setting streak to 1');
    } else {
      // Missed one or more days - reset streak
      const lastDate = new Date(lastActiveDate);
      const daysDiff = Math.floor((todayMidnight - lastDate) / (1000 * 60 * 60 * 24));
      newStreak = 1;
      console.log('❌ STREAK BROKEN! Missed', daysDiff, 'day(s). Resetting to 1');
    }
    
    // Update longest streak if current streak is higher
    const newLongestStreak = Math.max(newStreak, data.longestStreak || 0);
    
    console.log('💾 Updating Firestore:');
    console.log('  - New Streak:', newStreak);
    console.log('  - New Longest:', newLongestStreak);
    
    // Use set with merge to safely update
    await userStatsRef.set({
      lastActiveDate: todayStr,
      streak: newStreak,
      longestStreak: newLongestStreak,
      todayFocusTime: 0, // Reset daily focus time for new day
      todayFishCaught: 0, // Reset daily fish count for new day
      updatedAt: firestore.FieldValue.serverTimestamp(),
    }, { merge: true });
    
    console.log('✅ Streak update complete!');
    console.log('===========================');
    
  } catch (error) {
    console.error('❌ Error updating streak:', error);
    throw error;
  }
};

export const debugStreakStatus = async () => {
  try {
    const userId = auth().currentUser?.uid;
    if (!userId) throw new Error('User not authenticated');

    const userStatsRef = firestore()
      .collection('users')
      .doc(userId)
      .collection('stats')
      .doc('current');
    
    const doc = await userStatsRef.get({ source: 'server' });
    
    if (!doc.exists) {
      console.log('📄 DEBUG: No stats document found');
      return null;
    }
    
    const data = doc.data();
    const now = new Date();
    const todayStr = new Date(now.getFullYear(), now.getMonth(), now.getDate()).toDateString();
    
    console.log('🔍 DEBUG: Current Streak Status');
    console.log('================================');
    console.log('Today:', todayStr);
    console.log('Last Active:', data.lastActiveDate);
    console.log('Current Streak:', data.streak);
    console.log('Longest Streak:', data.longestStreak);
    console.log('Today Focus Time:', data.todayFocusTime);
    console.log('Today Fish Caught:', data.todayFishCaught);
    console.log('================================');
    
    return data;
  } catch (error) {
    console.error('Error in debug:', error);
    return null;
  }
};

/**
 * Add focus time (in seconds)
 * UPDATED: Also updates longest focus session if current session is longer
 */
export const addFocusTime = async (seconds) => {
  try {
    const userId = auth().currentUser?.uid;
    if (!userId) throw new Error('User not authenticated');

    const userStatsRef = firestore().collection('users').doc(userId).collection('stats').doc('current');
    
    // Check if document exists first
    const doc = await userStatsRef.get();
    if (!doc.exists) {
      console.log('Stats document missing, initializing...');
      await initializeUserStats();
    }
    
    // Get current data
    const currentData = (await userStatsRef.get()).data() || {};
    const currentLongest = currentData.longestFocusSession || 0;
    
    // Update longest focus session if this session is longer
    const updateData = {
      totalFocusTime: (currentData.totalFocusTime || 0) + seconds,
      todayFocusTime: (currentData.todayFocusTime || 0) + seconds,
      updatedAt: firestore.FieldValue.serverTimestamp(),
    };
    
    // Only update longest if the current session beats it
    if (seconds > currentLongest) {
      updateData.longestFocusSession = seconds;
      console.log(`🏆 New record! Longest focus session: ${seconds}s (was ${currentLongest}s)`);
    }
    
    await userStatsRef.set(updateData, { merge: true });
    
    console.log(`Added ${seconds} seconds of focus time`);
  } catch (error) {
    console.error('Error adding focus time:', error);
    throw error;
  }
};

/**
 * Add caught fish count
 * FIXED: Now uses set with merge instead of update
 */
export const addCaughtFish = async (count = 1) => {
  try {
    const userId = auth().currentUser?.uid;
    if (!userId) throw new Error('User not authenticated');

    const userStatsRef = firestore().collection('users').doc(userId).collection('stats').doc('current');
    
    // Check if document exists first
    const doc = await userStatsRef.get();
    if (!doc.exists) {
      console.log('Stats document missing, initializing...');
      await initializeUserStats();
    }
    
    // Now use set with merge to safely update
    const currentData = (await userStatsRef.get()).data() || {};
    
    await userStatsRef.set({
      totalFishCaught: (currentData.totalFishCaught || 0) + count,
      todayFishCaught: (currentData.todayFishCaught || 0) + count,
      updatedAt: firestore.FieldValue.serverTimestamp(),
    }, { merge: true });
    
    console.log(`Added ${count} caught fish`);
  } catch (error) {
    console.error('Error adding caught fish:', error);
    throw error;
  }
};


export const addExperience = async (exp) => {
  try {
    const userId = auth().currentUser?.uid;
    if (!userId) throw new Error('User not authenticated');

    const userStatsRef = firestore().collection('users').doc(userId).collection('stats').doc('current');
    
    // Use a fresh read from server to avoid stale cache
    const doc = await userStatsRef.get({ source: 'server' });
    
    if (!doc.exists) {
      console.log('Stats document missing, initializing...');
      await initializeUserStats();
      return { leveledUp: false };
    }
    
    const data = doc.data();
    if (!data) {
      console.log('Stats data missing, initializing...');
      await initializeUserStats();
      return { leveledUp: false };
    }
    
    const currentLevel = data.level || 0;
    const currentExp = data.experience || 0;
    let newExp = currentExp + exp;
    let newLevel = currentLevel;
    let leveledUp = false;
    
    // Check for multiple level ups
    let requiredExp = getRequiredExpForLevel(newLevel + 1);
    
    while (newExp >= requiredExp && requiredExp > 0) {
      newLevel++;
      newExp -= requiredExp;
      leveledUp = true;
      requiredExp = getRequiredExpForLevel(newLevel + 1);
      console.log(`Level up! Now level ${newLevel}, remaining XP: ${newExp}`);
    }
    
    // Update Firestore with final values
    await userStatsRef.set({
      level: newLevel,
      experience: newExp,
      updatedAt: firestore.FieldValue.serverTimestamp(),
    }, { merge: true });
    
    if (leveledUp) {
      console.log(`âœ… Final: Level ${newLevel}, XP: ${newExp}/${getRequiredExpForLevel(newLevel + 1)}`);
      return { leveledUp: true, newLevel };
    } else {
      return { leveledUp: false };
    }
  } catch (error) {
    console.error('Error adding experience:', error);
    throw error;
  }
};

/**
 * Calculate required experience for a level
 * Progressive difficulty: each level requires more exp
 */
export const getRequiredExpForLevel = (level) => {
  if (level <= 0) return 0;
  
  // Base exp required increases with level brackets
  if (level <= 4) {
    return 100 * level; // Levels 1-4: 100, 200, 300, 400
  } else if (level <= 14) {
    return 400 + (level - 4) * 150; // Levels 5-14: 550, 700, 850, ...
  } else if (level <= 24) {
    return 1900 + (level - 14) * 200; // Levels 15-24: 2100, 2300, ...
  } else if (level <= 34) {
    return 3900 + (level - 24) * 250; // Levels 25-34: 4150, 4400, ...
  } else if (level <= 49) {
    return 6400 + (level - 34) * 300; // Levels 35-49: 6700, 7000, ...
  } else if (level <= 99) {
    return 10900 + (level - 49) * 400; // Levels 50-99: 11300, 11700, ...
  } else {
    return 30900 + (level - 99) * 500; // Level 100+: massive exp needed
  }
};

/**
 * Get level title based on level
 */
export const getLevelTitle = (level) => {
  if (level >= 100) return 'Abyssal Legend';
  if (level >= 50) return 'Grandmaster of the Deep';
  if (level >= 35) return 'Master of the Shoals';
  if (level >= 25) return 'Expert Trawler';
  if (level >= 15) return 'Adept Fisher';
  if (level >= 5) return 'Apprentice Caster';
  return 'Novice Angler';
};

/**
 * Format time in seconds to readable string
 */
export const formatFocusTime = (seconds) => {
  if (seconds < 60) {
    return `${seconds}s`;
  } else if (seconds < 3600) {
    const mins = Math.floor(seconds / 60);
    return `${mins}m`;
  } else {
    const hours = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`;
  }
};

/**
 * Subscribe to user stats changes
 */
export const subscribeToUserStats = (callback) => {
  const userId = auth().currentUser?.uid;
  if (!userId) {
    console.error('User not authenticated');
    return () => {};
  }

  return firestore()
    .collection('users')
    .doc(userId)
    .collection('stats')
    .doc('current')
    .onSnapshot(
      (doc) => {
        if (doc.exists) {
          callback(doc.data());
        } else {
          // Document doesn't exist, initialize it
          console.log('Stats document does not exist in subscription, initializing...');
          initializeUserStats().then(() => {
            console.log('Stats initialized from subscription');
          });
        }
      },
      (error) => {
        console.error('Error listening to user stats:', error);
      }
    );
};