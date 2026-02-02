// src/services/favoriteFishService.js
import firestore from '@react-native-firebase/firestore';
import auth from '@react-native-firebase/auth';

const MAX_FAVORITES = 5;

/**
 * Get user's favorite fish
 */
export const getFavoriteFish = async () => {
  try {
    const userId = auth().currentUser?.uid;
    if (!userId) throw new Error('User not authenticated');

    const favoritesRef = firestore()
      .collection('users')
      .doc(userId)
      .collection('favorites');

    const snapshot = await favoritesRef.orderBy('favoritedAt', 'asc').get();
    
    const favorites = [];
    snapshot.forEach(doc => {
      favorites.push({
        id: doc.id,
        ...doc.data(),
      });
    });

    console.log('Current favorites:', favorites);
    return favorites;
  } catch (error) {
    console.error('Error getting favorite fish:', error);
    return [];
  }
};

/**
 * Add fish to favorites
 */
export const addFavoriteFish = async (fishData) => {
  try {
    const userId = auth().currentUser?.uid;
    if (!userId) {
      console.log('User not authenticated');
      return {
        success: false,
        error: 'NOT_AUTHENTICATED',
        message: 'User tidak terautentikasi',
      };
    }

    console.log('=== ADD FAVORITE FISH DEBUG ===');
    console.log('Fish data:', fishData);
    console.log('User ID:', userId);

    const favoritesRef = firestore()
      .collection('users')
      .doc(userId)
      .collection('favorites');

    // First, get all current favorites to check
    const allFavorites = await favoritesRef.get();
    console.log('Current favorites count:', allFavorites.size);
    console.log('Current favorite IDs:', allFavorites.docs.map(doc => doc.id));
    
    // Check if this fish is already in favorites
    const alreadyExists = allFavorites.docs.some(doc => doc.id === fishData.id);
    console.log(`Is ${fishData.id} already favorited?`, alreadyExists);
    
    if (alreadyExists) {
      console.log('Fish already favorited!');
      return {
        success: false,
        error: 'ALREADY_FAVORITED',
        message: 'Ikan ini sudah difavoritkan',
      };
    }

    // Check current count
    if (allFavorites.size >= MAX_FAVORITES) {
      console.log('Max favorites reached');
      return {
        success: false,
        error: 'MAX_LIMIT',
        message: `Maksimal ${MAX_FAVORITES} ikan favorit`,
      };
    }

    // Add to favorites
    console.log('Adding fish to favorites...');
    await favoritesRef.doc(fishData.id).set({
      id: fishData.id,
      name: fishData.name,
      rarity: fishData.rarity,
      areaId: fishData.areaId,
      areaName: fishData.areaName,
      favoritedAt: firestore.FieldValue.serverTimestamp(),
    });

    console.log('Successfully added favorite fish:', fishData.id);
    console.log('===============================');
    return {
      success: true,
      message: 'Ikan berhasil ditambahkan ke akuarium mini',
    };
  } catch (error) {
    console.error('Error adding favorite fish:', error);
    console.log('===============================');
    return {
      success: false,
      error: 'UNKNOWN',
      message: error.message || 'Gagal menambahkan ikan ke favorit',
    };
  }
};

/**
 * Remove fish from favorites
 */
export const removeFavoriteFish = async (fishId) => {
  try {
    const userId = auth().currentUser?.uid;
    if (!userId) throw new Error('User not authenticated');

    console.log('Attempting to remove favorite fish:', fishId);

    await firestore()
      .collection('users')
      .doc(userId)
      .collection('favorites')
      .doc(fishId)
      .delete();

    console.log('Successfully removed favorite fish:', fishId);
    return {
      success: true,
      message: 'Ikan berhasil dihapus dari akuarium mini',
    };
  } catch (error) {
    console.error('Error removing favorite fish:', error);
    return {
      success: false,
      message: error.message || 'Gagal menghapus ikan dari favorit',
    };
  }
};

/**
 * Check if fish is favorited
 */
export const isFishFavorited = async (fishId) => {
  try {
    const userId = auth().currentUser?.uid;
    if (!userId) {
      console.log('User not authenticated');
      return false;
    }

    console.log('Checking if fish is favorited:', fishId);

    const docRef = firestore()
      .collection('users')
      .doc(userId)
      .collection('favorites')
      .doc(fishId);

    const docSnapshot = await docRef.get();
    const isFavorited = docSnapshot.exists;
    
    console.log(`Fish ${fishId} favorited:`, isFavorited);
    return isFavorited;
  } catch (error) {
    console.error('Error checking if fish is favorited:', error);
    return false;
  }
};

/**
 * Subscribe to favorite fish changes
 */
export const subscribeToFavoriteFish = (callback) => {
  const userId = auth().currentUser?.uid;
  if (!userId) {
    console.error('User not authenticated');
    return () => {};
  }

  console.log('Subscribing to favorite fish changes for user:', userId);

  return firestore()
    .collection('users')
    .doc(userId)
    .collection('favorites')
    .orderBy('favoritedAt', 'asc')
    .onSnapshot(
      snapshot => {
        const favorites = [];
        snapshot.forEach(doc => {
          favorites.push({
            id: doc.id,
            ...doc.data(),
          });
        });
        console.log('Favorites updated via subscription:', favorites);
        callback(favorites);
      },
      error => {
        console.error('Error listening to favorite fish:', error);
        callback([]);
      }
    );
};

export { MAX_FAVORITES };