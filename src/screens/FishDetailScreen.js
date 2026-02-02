// src/screens/FishDetailScreen.js
import React, {useState, useEffect, useRef} from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Pressable,
  SafeAreaView,
  ImageBackground,
  Animated,
  Dimensions,
  ScrollView,
  Image,
  Modal,
  Alert,
} from 'react-native';
import {FISH_IMAGES} from '../data/fishImages';
import {FISH_DATABASE, MYTHICAL_FISH} from '../data/fishDataStructure';
import {getMutationFishData} from '../services/fishService';
import {
  addFavoriteFish,
  removeFavoriteFish,
  isFishFavorited,
  getFavoriteFish,
  MAX_FAVORITES,
} from '../services/favoriteFishService';

import {useThemedStyles} from '../hooks/useThemedStyles';
import ToastNotification from '../components/ToastNotification';
import soundService from '../services/soundService';

const {width, height} = Dimensions.get('window');

const RARITY_COLORS = {
  common: '#808080',
  uncommon: '#4CAF50',
  rare: '#2196F3',
  epic: '#9C27B0',
  legendary: '#FFD700',
  mythical: '#FF1744',
};

const findMutationCounterpart = (fishId) => {
  let counterpart = null;
  let currentFishData = null;
  
  // First, find the current fish data
  Object.values(FISH_DATABASE.areas).forEach(area => {
    Object.values(area.fish).forEach(rarityArray => {
      const found = rarityArray.find(f => f.id === fishId);
      if (found) {
        currentFishData = found;
      }
    });
  });
  
  // Also check mythical fish
  if (!currentFishData) {
    const found = MYTHICAL_FISH.find(f => f.id === fishId);
    if (found) {
      currentFishData = found;
    }
  }
  
  if (!currentFishData) {
    console.log('Current fish not found in database:', fishId);
    return null;
  }
  
  console.log('Current fish data:', currentFishData);
  
  // Case 1: Current fish has a mutation (it's the original)
  if (currentFishData.mutation) {
    console.log('Current fish is original, looking for mutation:', currentFishData.mutation);
    
    // Search for the mutation by matching mutationFrom field
    Object.values(FISH_DATABASE.areas).forEach(area => {
      Object.values(area.fish).forEach(rarityArray => {
        const found = rarityArray.find(f => 
          f.isMutation && 
          f.mutationFrom === currentFishData.id
        );
        if (found) {
          counterpart = found;
          console.log('Found mutation counterpart:', found);
        }
      });
    });
    
    // Also check mythical fish
    if (!counterpart) {
      const found = MYTHICAL_FISH.find(f => 
        f.isMutation && 
        f.mutationFrom === currentFishData.id
      );
      if (found) {
        counterpart = found;
        console.log('Found mythical mutation counterpart:', found);
      }
    }
  }
  // Case 2: Current fish IS a mutation
  else if (currentFishData.isMutation && currentFishData.mutationFrom) {
    console.log('Current fish is mutation, looking for original:', currentFishData.mutationFrom);
    
    // Search for the original by ID
    Object.values(FISH_DATABASE.areas).forEach(area => {
      Object.values(area.fish).forEach(rarityArray => {
        const found = rarityArray.find(f => f.id === currentFishData.mutationFrom);
        if (found) {
          counterpart = found;
          console.log('Found original counterpart:', found);
        }
      });
    });
    
    // Also check mythical fish
    if (!counterpart) {
      const found = MYTHICAL_FISH.find(f => f.id === currentFishData.mutationFrom);
      if (found) {
        counterpart = found;
        console.log('Found mythical original counterpart:', found);
      }
    }
  }
  
  console.log('Final counterpart result:', counterpart);
  return counterpart;
};

const FishDetailScreen = ({route, navigation}) => {
  const {fish} = route.params;
  const [showingMutation, setShowingMutation] = useState(false);
  const [currentFish, setCurrentFish] = useState(fish);
  const [mutationData, setMutationData] = useState(null);
  const [loadingMutation, setLoadingMutation] = useState(true);
  const [isFavorite, setIsFavorite] = useState(false);
  const [showFavoriteModal, setShowFavoriteModal] = useState(false);
  const [favoriteCount, setFavoriteCount] = useState(0);
  const [modalType, setModalType] = useState('add'); // 'add', 'remove', 'limit', 'replace', 'conflictVersion'
  const [allFavorites, setAllFavorites] = useState([]); // Store all favorites for replacement
  const [selectedReplaceFish, setSelectedReplaceFish] = useState(null); // Fish to replace
  const [toastVisible, setToastVisible] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [toastType, setToastType] = useState('success');
  
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;
  const switchAnim = useRef(new Animated.Value(1)).current;
  const favoriteModalAnim = useRef(new Animated.Value(0)).current;

  const showToast = (message, type = 'success') => {
    setToastMessage(message);
    setToastType(type);
    setToastVisible(true);
  };

  const hideToast = () => {
    setToastVisible(false);
  };

  const styles = useThemedStyles(createStyles);

  // Find mutation data if it exists
  const findMutationDataStructure = () => {
    if (!fish.mutation) return null;
    
    // The mutation name from fish.mutation field
    const mutationName = fish.mutation;
    
    // We need to construct the mutation ID
    // If fish is wg_u1, mutation is wg_u1_mutation
    const mutationId = `${fish.id}_mutation`;
    
    return {
      id: mutationId,
      name: mutationName,
      rarity: fish.rarity, // Same rarity as original
      areaId: fish.areaId,
      areaName: fish.areaName,
      // These will be loaded from Firestore
    };
  };

  // Load mutation data and favorite status
  const loadFavoriteStatus = async () => {
    try {
      console.log('Loading favorite status for fish:', fish.id);
      
      // Get all favorites from database
      const favorites = await getFavoriteFish();
      console.log('All favorites from DB:', favorites);
      
      // Check if this specific fish is in the favorites list
      const isFav = favorites.some(fav => fav.id === fish.id);
      console.log(`Is fish ${fish.id} favorited?`, isFav);
      
      setIsFavorite(isFav);
      setFavoriteCount(favorites.length);
      setAllFavorites(favorites); // Store for replacement modal
    } catch (error) {
      console.error('Error loading favorite status:', error);
      setIsFavorite(false);
      setFavoriteCount(0);
      setAllFavorites([]);
    }
  };

  useEffect(() => {
    const loadData = async () => {
  setLoadingMutation(true);
  
  // Load mutation data from user's fish collection
  const mutationStructure = findMutationDataStructure();
    if (mutationStructure) {
      const firestoreMutation = await getMutationFishData(mutationStructure.id);
      
      // Always set mutation data, even if not caught yet
      if (firestoreMutation) {
        setMutationData(firestoreMutation);
      } else {
        // Fish not in collection yet - create placeholder with caught: false
        setMutationData({
          id: mutationStructure.id,
          name: mutationStructure.name,
          rarity: mutationStructure.rarity,
          areaId: mutationStructure.areaId,
          areaName: mutationStructure.areaName,
          description: 'Catch this mutation to unlock its details.',
          baseValue: 0,
          caught: false,
          caughtAt: null,
          caughtCount: 0,
          isMutation: true,
          mutationFrom: fish.id,
        });
      }
    }
    
    // Load favorite status
    await loadFavoriteStatus();
    
    setLoadingMutation(false);
  };
    
    loadData();
  }, [fish]);

  // Reload favorite status when screen comes into focus
  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      loadFavoriteStatus();
    });

    return unsubscribe;
  }, [navigation]);

  const hasMutation = mutationData !== null;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 600,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  // Animate favorite modal
  useEffect(() => {
    if (showFavoriteModal) {
      Animated.spring(favoriteModalAnim, {
        toValue: 1,
        tension: 50,
        friction: 7,
        useNativeDriver: true,
      }).start();
    } else {
      favoriteModalAnim.setValue(0);
    }
  }, [showFavoriteModal]);

  const handleToggleMutation = (toMutation) => {
    if (!hasMutation || loadingMutation) return;
    if (toMutation === showingMutation) return;
    
    Animated.sequence([
      Animated.timing(switchAnim, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }),
      Animated.timing(switchAnim, {
        toValue: 1,
        duration: 200,
        useNativeDriver: true,
      }),
    ]).start();

    setShowingMutation(toMutation);
    setCurrentFish(toMutation ? mutationData : fish);
  };

  const handleFavoritePress = async () => {
    // Can only favorite caught fish - check CURRENT fish being viewed
    if (!currentFish.caught) {
      return;
    }

    console.log('=== FAVORITE PRESS DEBUG ===');
    console.log('Current fish ID:', currentFish.id);
    console.log('Original fish ID:', fish.id);
    console.log('Current fish caught:', currentFish.caught);
    console.log('Current isFavorite state:', isFavorite);

    // Reload favorites from database to get current state
    const currentFavorites = await getFavoriteFish();
    const actuallyFavorited = currentFavorites.some(fav => fav.id === currentFish.id);
    
    console.log('All favorites from DB:', currentFavorites.map(f => f.id));
    console.log('Actually favorited in DB:', actuallyFavorited);
    
    // Update state to match database
    setIsFavorite(actuallyFavorited);
    setFavoriteCount(currentFavorites.length);
    setAllFavorites(currentFavorites);

    if (actuallyFavorited) {
      // Show remove confirmation
      setModalType('remove');
      setShowFavoriteModal(true);
    } else {
      // Check for mutation counterpart - use currentFish.id (not fish.id)
      const counterpart = findMutationCounterpart(currentFish.id);
      console.log('Checking counterpart for:', currentFish.id);
      console.log('Found counterpart:', counterpart);
      
      let counterpartIsFavorited = false;
      if (counterpart) {
        counterpartIsFavorited = currentFavorites.some(fav => fav.id === counterpart.id);
        console.log('Counterpart ID:', counterpart.id);
        console.log('Counterpart is favorited:', counterpartIsFavorited);
      }

      if (counterpart && counterpartIsFavorited) {
        // Another version of this fish is already favorited
        console.log('Showing conflict version modal');
        setSelectedReplaceFish(counterpart);
        setModalType('conflictVersion');
        setShowFavoriteModal(true);
      } else if (currentFavorites.length >= MAX_FAVORITES) {
        // Can't add more without removing one
        console.log('Showing limit modal');
        setModalType('limit');
        setShowFavoriteModal(true);
      } else {
        // Show add confirmation
        console.log('Showing add modal');
        setModalType('add');
        setShowFavoriteModal(true);
      }
    }
    
    console.log('============================');
  };

  const handleConfirmFavorite = async () => {
    if (modalType === 'add') {
      const fishToFavorite = {
        id: currentFish.id,
        name: currentFish.name,
        rarity: currentFish.rarity,
        areaId: currentFish.areaId || fish.areaId || 'unknown',
        areaName: currentFish.areaName || fish.areaName || 'Unknown Area',
      };
      
      console.log('=== CONFIRM ADD FAVORITE ===');
      console.log('Adding favorite:', fishToFavorite);
      
      const result = await addFavoriteFish(fishToFavorite);
      console.log('Add favorite result:', result);
      console.log('============================');
      
      if (result.success) {
        await loadFavoriteStatus();
        showToast(`${currentFish.name} added to Mini Aquarium!`, 'success');
      } else {
        if (result.error === 'ALREADY_FAVORITED') {
          showToast('This fish is already in the Mini Aquarium.', 'info');
          await loadFavoriteStatus();
        } else {
          showToast(result.message || 'Failed to add fish to favorites', 'error');
        }
      }
    } else if (modalType === 'remove') {
      console.log('=== CONFIRM REMOVE FAVORITE ===');
      console.log('Removing favorite:', currentFish.id);
      
      const result = await removeFavoriteFish(currentFish.id);
      console.log('Remove favorite result:', result);
      console.log('================================');
      
      if (result.success) {
        await loadFavoriteStatus();
        showToast(`${currentFish.name} removed from Mini Aquarium!`, 'success');
      } else {
        showToast(result.message || 'Failed to remove fish from favorites', 'error');
      }
    } else if (modalType === 'conflictVersion') {
      console.log('=== CONFIRM REPLACE VERSION ===');
      console.log('Replacing:', selectedReplaceFish.id, 'with:', currentFish.id);
      
      const removeResult = await removeFavoriteFish(selectedReplaceFish.id);
      
      if (removeResult.success) {
        const fishToFavorite = {
          id: currentFish.id,
          name: currentFish.name,
          rarity: currentFish.rarity,
          areaId: currentFish.areaId || fish.areaId || 'unknown',
          areaName: currentFish.areaName || fish.areaName || 'Unknown Area',
        };
        
        const addResult = await addFavoriteFish(fishToFavorite);
        
        if (addResult.success) {
          await loadFavoriteStatus();
          showToast(`Replaced ${selectedReplaceFish.name} with ${currentFish.name}!`, 'success');
        } else {
          await addFavoriteFish(selectedReplaceFish);
          showToast('Failed to replace fish. Restoring previous...', 'error');
        }
      } else {
        showToast('Failed to remove the other fish version', 'error');
      }
      
      setSelectedReplaceFish(null);
      console.log('================================');
    } else if (modalType === 'replace' && selectedReplaceFish) {
      console.log('=== CONFIRM REPLACE FAVORITE ===');
      console.log('Replacing:', selectedReplaceFish.id, 'with:', currentFish.id);
      
      const removeResult = await removeFavoriteFish(selectedReplaceFish.id);
      
      if (removeResult.success) {
        const fishToFavorite = {
          id: currentFish.id,
          name: currentFish.name,
          rarity: currentFish.rarity,
          areaId: currentFish.areaId || fish.areaId || 'unknown',
          areaName: currentFish.areaName || fish.areaName || 'Unknown Area',
        };
        
        const addResult = await addFavoriteFish(fishToFavorite);
        
        if (addResult.success) {
          await loadFavoriteStatus();
          showToast(`Replaced ${selectedReplaceFish.name} with ${currentFish.name}!`, 'success');
        } else {
          await addFavoriteFish(selectedReplaceFish);
          showToast('Failed to replace fish. Restoring previous...', 'error');
        }
      } else {
        showToast('Failed to remove the old fish', 'error');
      }
      
      setSelectedReplaceFish(null);
      console.log('================================');
    }
    
    setShowFavoriteModal(false);
  };

  const handleClearAllFavorites = async () => {
    Alert.alert(
      'Clear Mini Aquarium?',
      'Are you sure you want to remove all fish from the mini aquarium?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Clear',
          style: 'destructive',
          onPress: async () => {
            console.log('=== CLEARING ALL FAVORITES ===');
            
            for (const fav of allFavorites) {
              await removeFavoriteFish(fav.id);
            }
            
            await loadFavoriteStatus();
            
            setShowFavoriteModal(false);
            
            showToast('Mini Aquarium has been cleared!', 'success');
            
            // Show add modal after a short delay
            setTimeout(() => {
              setModalType('add');
              setShowFavoriteModal(true);
            }, 1500);
            
            console.log('===============================');
          },
        },
      ]
    );
  };

  const handleReplacePress = () => {
    setModalType('replace');
    setSelectedReplaceFish(null);
  };

  const handleCancelFavorite = () => {
    setShowFavoriteModal(false);
  };

  const formatDate = (timestamp) => {
    if (!timestamp) return 'Belum Tertangkap';
    
    try {
      let date;
      if (timestamp.toDate && typeof timestamp.toDate === 'function') {
        date = timestamp.toDate();
      } else if (timestamp.seconds) {
        date = new Date(timestamp.seconds * 1000);
      } else {
        date = new Date(timestamp);
      }
      
      if (isNaN(date.getTime())) {
        return 'Belum Tertangkap';
      }
      
      return date.toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch (error) {
      console.error('Error formatting date:', error);
      return 'Belum Tertangkap';
    }
  };

  const modalScale = favoriteModalAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.8, 1],
  });

  const modalOpacity = favoriteModalAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 1],
  });

  const getModalContent = () => {
    if (modalType === 'add') {
      return {
        icon: '⭐',
        title: 'Add to Mini Aquarium?',
        message: `This fish will be displayed in the mini aquarium on the home page.\n\nCurrent favorites: ${favoriteCount}/${MAX_FAVORITES}`,
        confirmText: 'Add',
        confirmColor: '#FFD700',
      };
    } else if (modalType === 'remove') {
      return {
        icon: '❌',
        title: 'Remove from Mini Aquarium?',
        message: `This fish will be removed from the mini aquarium.\n\nCurrent favorites: ${favoriteCount}/${MAX_FAVORITES}`,
        confirmText: 'Remove',
        confirmColor: '#FF6B6B',
      };
    } else if (modalType === 'conflictVersion') {
      return {
        icon: '⚔️',
        title: 'Another Version Already Exists',
        message: `Another version of this fish is already displayed in the mini aquarium.\n\n${selectedReplaceFish?.name} is currently displayed.\n\nWhat would you like to do?`,
        confirmText: 'Replace',
        confirmColor: '#00D4FF',
        isConflictVersion: true,
      };
    } else if (modalType === 'replace') {
      return {
        icon: '🔄',
        title: 'Replace Fish',
        message: 'Select the fish you want to replace:',
        confirmText: 'Replace',
        confirmColor: '#00D4FF',
        isReplace: true,
      };
    } else {
      return {
        icon: '⚠️',
        title: 'Mini Aquarium is Full',
        message: `You already have ${MAX_FAVORITES} favorite fish. Choose an option below:`,
        confirmText: 'Got it',
        confirmColor: '#00D4FF',
        showOptions: true,
      };
    }
  };

  const modalContent = getModalContent();

  return (
    <SafeAreaView style={styles.container}>
      <ToastNotification
        visible={toastVisible}
        message={toastMessage}
        type={toastType}
        onHide={hideToast}
      />
      <ImageBackground
        source={require('../../assets/image/backgroundv3.png')}
        style={styles.backgroundImage}
        resizeMode="cover">
        <View style={styles.overlay} />

        <Animated.View
          style={[
            styles.content,
            {
              opacity: fadeAnim,
              transform: [{translateY: slideAnim}],
            },
          ]}>
          {/* Header */}
          <View style={styles.header}>
            <Pressable
              style={styles.backButton}
              onPress={() => {
                soundService.playButton();
                navigation.goBack();
              }}
              android_disableSound={true}>
              <View style={styles.backIcon}>
                <View style={styles.backArrow} />
              </View>
            </Pressable>

            <View style={styles.headerTextContainer}>
              <Text style={styles.headerTitle}>Fish Details</Text>
            </View>

            {/* Favorite Star */}
            <Pressable
              style={[
                styles.favoriteButton,
                currentFish.caught && isFavorite && styles.favoriteButtonActive,
                !currentFish.caught && styles.favoriteButtonDisabled,
              ]}
              onPress={() => {
                soundService.playButton();
                handleFavoritePress();
              }}
              disabled={!currentFish.caught}
              android_disableSound={true}>
              <Text style={styles.favoriteIcon}>
                {isFavorite ? '⭐' : '☆'}
              </Text>
            </Pressable>
          </View>

          <ScrollView
            style={styles.scrollContainer}
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}>
            {/* Fish Image Card */}
            <Animated.View 
              style={[
                styles.fishImageCard,
                {opacity: switchAnim, transform: [{scale: switchAnim}]}
              ]}>
              <View style={styles.imageContainer}>
                {currentFish.caught ? (
                  <Image
                    source={FISH_IMAGES[currentFish.id]}
                    style={styles.fishImage}
                    resizeMode="contain"
                  />
                ) : (
                  <View style={styles.lockedImageContainer}>
                    <Text style={styles.lockedIcon}>🔒</Text>
                    <Text style={styles.lockedText}>Belum Tertangkap</Text>
                  </View>
                )}
              </View>

              {/* Rarity Badge */}
              <View
                style={[
                  styles.rarityBadge,
                  {
                    backgroundColor: RARITY_COLORS[currentFish.rarity] + '40',
                    borderColor: RARITY_COLORS[currentFish.rarity],
                  },
                ]}>
                <View
                  style={[
                    styles.rarityDot,
                    {backgroundColor: RARITY_COLORS[currentFish.rarity]},
                  ]}
                />
                <Text
                  style={[
                    styles.rarityText,
                    {color: RARITY_COLORS[currentFish.rarity]},
                  ]}>
                  {currentFish.rarity.charAt(0).toUpperCase() + currentFish.rarity.slice(1)}
                </Text>
              </View>

              {/* Mutation Toggle */}
              {hasMutation && !loadingMutation && (
                <View style={styles.mutationToggleContainer}>
                  <Pressable
                    style={[
                      styles.mutationButton,
                      !showingMutation && styles.mutationButtonActive,
                    ]}
                    onPress={() => {
                      soundService.playButton();
                      handleToggleMutation(false);
                    }}
                    android_disableSound={true}>
                    <Text
                      style={[
                        styles.mutationButtonText,
                        !showingMutation && styles.mutationButtonTextActive,
                      ]}>
                      General
                    </Text>
                  </Pressable>

                  <Pressable
                    style={[
                      styles.mutationButton,
                      showingMutation && styles.mutationButtonActive,
                    ]}
                    onPress={() => {
                      soundService.playButton();
                      handleToggleMutation(true);
                    }}
                    android_disableSound={true}>
                    <Text
                      style={[
                        styles.mutationButtonText,
                        showingMutation && styles.mutationButtonTextActive,
                      ]}>
                      Mutation
                    </Text>
                  </Pressable>
                </View>
              )}
            </Animated.View>

            {/* Fish Name */}
            <Text style={styles.fishName}>
              {currentFish.caught ? currentFish.name : '???'}
            </Text>

            {/* Info Sections */}
            <View style={styles.infoCard}>
              {/* Caught Date */}
              <View style={styles.infoRow}>
                <View style={styles.infoIconContainer}>
                  <View style={styles.calendarIcon}>
                    <View style={styles.calendarTop} />
                    <View style={styles.calendarBody} />
                  </View>
                </View>
                <View style={styles.infoTextContainer}>
                  <Text style={styles.infoLabel}>Fish caught date</Text>
                  <Text style={styles.infoValue}>
                    {formatDate(currentFish.caughtAt)}
                  </Text>
                </View>
              </View>

              {/* Focus Time Required */}
              <View style={styles.infoRow}>
                <View style={styles.infoIconContainer}>
                  <View style={styles.clockIcon}>
                    <View style={styles.clockCircle} />
                    <View style={styles.clockHand} />
                  </View>
                </View>
                <View style={styles.infoTextContainer}>
                  <Text style={styles.infoLabel}>Amount of focus time to get</Text>
                  <Text style={styles.infoValue}>
                    {currentFish.focusTimeRequired / 60} min
                  </Text>
                </View>
              </View>

              {/* Description */}
              <View style={styles.infoRow}>
                <View style={styles.infoIconContainer}>
                  <View style={styles.descIcon}>
                    <View style={styles.descLine1} />
                    <View style={styles.descLine2} />
                    <View style={styles.descLine3} />
                  </View>
                </View>
                <View style={styles.infoTextContainer}>
                  <Text style={styles.infoLabel}>Description</Text>
                  <Text style={styles.infoValue}>
                    {currentFish.caught
                      ? currentFish.description
                      : "Catch this fish first to get it's information."}
                  </Text>
                </View>
              </View>

              {/* Statistics */}
              <View style={styles.infoRow}>
                <View style={styles.infoIconContainer}>
                  <View style={styles.statsIcon}>
                    <View style={styles.statsBar1} />
                    <View style={styles.statsBar2} />
                    <View style={styles.statsBar3} />
                  </View>
                </View>
                <View style={styles.infoTextContainer}>
                  <Text style={styles.infoLabel}>Statistic</Text>
                  <Text style={styles.infoValue}>
                    Caught: {currentFish.caughtCount || 0} time/s
                  </Text>
                </View>
              </View>
            </View>

            {/* Remove from Favorites Button */}
            {currentFish.caught && isFavorite && (
              <Pressable
                style={styles.removeFavoriteButton}
                onPress={async () => {
                  soundService.playButton();
                  Alert.alert(
                    'Remove from Mini Aquarium?',
                    `${currentFish.name} will be removed from mini aquarium.`,
                    [
                      {
                        text: 'Cancel',
                        style: 'cancel',
                      },
                      {
                        text: 'Remove',
                        style: 'destructive',
                        onPress: async () => {
                          const result = await removeFavoriteFish(currentFish.id);
                          if (result.success) {
                            await loadFavoriteStatus();
                            showToast(`${currentFish.name} removed from Mini Aquarium!`, 'success');
                          } else {
                            showToast(result.message, 'error');
                          }
                        },
                      },
                    ]
                  );
                }}
                activeOpacity={0.8}>
                <Text style={styles.removeFavoriteButtonText}>Remove Fish</Text>
              </Pressable>
            )}
          </ScrollView>
        </Animated.View>

        {/* Favorite Confirmation Modal */}
        <Modal
          visible={showFavoriteModal}
          transparent={true}
          animationType="fade"
          onRequestClose={handleCancelFavorite}>
          <View style={styles.modalOverlay}>
            <Animated.View
              style={[
                styles.favoriteModalContainer,
                {
                  opacity: modalOpacity,
                  transform: [{scale: modalScale}],
                },
              ]}>
              <View style={styles.modalIconContainer}>
                <Text style={styles.modalIcon}>{modalContent.icon}</Text>
              </View>

              <Text style={styles.modalTitle}>{modalContent.title}</Text>
              <Text style={styles.modalMessage}>{modalContent.message}</Text>

              {/* Replace Mode - Show Fish Selection */}
              {modalContent.isReplace && (
                <View style={styles.replaceFishContainer}>
                  {allFavorites.map((fav) => (
                    <Pressable
                      key={fav.id}
                      style={[
                        styles.replaceFishItem,
                        selectedReplaceFish?.id === fav.id && styles.replaceFishItemSelected,
                      ]}
                      onPress={() => {
                        soundService.playButton();
                        setSelectedReplaceFish(fav);
                      }}
                      android_disableSound={true}>
                      <Image
                        source={FISH_IMAGES[fav.id]}
                        style={styles.replaceFishImage}
                        resizeMode="contain"
                      />
                      <Text style={styles.replaceFishName} numberOfLines={1}>
                        {fav.name}
                      </Text>
                      {selectedReplaceFish?.id === fav.id && (
                        <View style={styles.replaceCheckmark}>
                          <Text style={styles.replaceCheckmarkText}>✓</Text>
                        </View>
                      )}
                    </Pressable>
                  ))}
                </View>
              )}

              {/* Conflict Version Mode - Show Options */}
              {modalContent.isConflictVersion && (
                <View style={styles.conflictVersionContainer}>
                  <Pressable
                    style={[styles.optionButton, styles.replaceVersionButton]}
                    onPress={() => {
                      soundService.playButton();
                      handleConfirmFavorite();
                    }}
                    android_disableSound={true}>
                    <Text style={styles.optionButtonIcon}>🔄</Text>
                    <Text style={styles.optionButtonText}>Replace Version</Text>
                  </Pressable>

                  <Pressable
                    style={[styles.optionButton, styles.removeVersionButton]}
                    onPress={async () => {
                      soundService.playButton();
                      console.log('=== CONFIRM REMOVE OTHER VERSION ===');
                      const result = await removeFavoriteFish(selectedReplaceFish.id);
                      if (result.success) {
                        await loadFavoriteStatus();
                        showToast(`${selectedReplaceFish.name} removed from Mini Aquarium!`, 'success');
                      } else {
                        showToast(result.message, 'error');
                      }
                      setShowFavoriteModal(false);
                      setSelectedReplaceFish(null);
                      console.log('====================================');
                    }}
                    android_disableSound={true}>
                    <Text style={styles.optionButtonIcon}>❌</Text>
                    <Text style={styles.optionButtonText}>Remove Other Version</Text>
                  </Pressable>
                </View>
              )}

              {/* Limit Mode - Show Options */}
              {modalContent.showOptions && (
                <View style={styles.limitOptionsContainer}>
                  <Pressable
                    style={[styles.optionButton, styles.clearButton]}
                    onPress={() => {
                      soundService.playButton();
                      handleClearAllFavorites();
                    }}
                    android_disableSound={true}>
                    <Text style={styles.optionButtonIcon}>🗑️</Text>
                    <Text style={styles.optionButtonText}>Clean Aquarium</Text>
                  </Pressable>

                  <Pressable
                    style={[styles.optionButton, styles.replaceButton]}
                    onPress={() => {
                      soundService.playButton();
                      handleReplacePress();
                    }}
                    android_disableSound={true}>
                    <Text style={styles.optionButtonIcon}>🔄</Text>
                    <Text style={styles.optionButtonText}>Replace Fish</Text>
                  </Pressable>
                </View>
              )}

              <View style={styles.modalButtons}>
                {!modalContent.showOptions && !modalContent.isReplace && !modalContent.isConflictVersion && (
                  <Pressable
                    style={[styles.modalButton, styles.modalButtonCancel]}
                    onPress={() => {
                      soundService.playButton();
                      handleCancelFavorite();
                    }}
                    android_disableSound={true}>
                    <Text style={styles.modalButtonTextCancel}>Cancel</Text>
                  </Pressable>
                )}

                {modalContent.isReplace && (
                  <>
                    <Pressable
                      style={[styles.modalButton, styles.modalButtonCancel]}
                      onPress={() => {
                        soundService.playButton();
                        setSelectedReplaceFish(null);
                        setModalType('limit');
                      }}
                      android_disableSound={true}>
                      <Text style={styles.modalButtonTextCancel}>Back</Text>
                    </Pressable>

                    <Pressable
                      style={[
                        styles.modalButton,
                        styles.modalButtonConfirm,
                        {backgroundColor: modalContent.confirmColor},
                        !selectedReplaceFish && styles.modalButtonDisabled,
                      ]}
                      onPress={() => {
                        soundService.playButton();
                        handleConfirmFavorite();
                      }}
                      disabled={!selectedReplaceFish}
                      android_disableSound={true}>
                      <Text style={styles.modalButtonTextConfirm}>
                        {modalContent.confirmText}
                      </Text>
                    </Pressable>
                  </>
                )}

                {!modalContent.isReplace && !modalContent.showOptions && !modalContent.isConflictVersion && (
                  <Pressable
                    style={[
                      styles.modalButton,
                      styles.modalButtonConfirm,
                      {backgroundColor: modalContent.confirmColor},
                    ]}
                    onPress={() => {
                      soundService.playButton();
                      handleConfirmFavorite();
                    }}
                    android_disableSound={true}>
                    <Text style={styles.modalButtonTextConfirm}>
                      {modalContent.confirmText}
                    </Text>
                  </Pressable>
                )}

                {modalContent.showOptions && (
                  <Pressable
                    style={[
                      styles.modalButton,
                      styles.modalButtonConfirm,
                      {backgroundColor: '#888', flex: 1},
                    ]}
                    onPress={() => {
                      soundService.playButton();
                      handleCancelFavorite();
                    }}
                    android_disableSound={true}>
                    <Text style={styles.modalButtonTextConfirm}>Close</Text>
                  </Pressable>
                )}

                {modalContent.isConflictVersion && (
                  <Pressable
                    style={[
                      styles.modalButton,
                      styles.modalButtonConfirm,
                      {backgroundColor: '#888', flex: 1},
                    ]}
                    onPress={() => {
                      soundService.playButton();
                      handleCancelFavorite();
                    }}
                    android_disableSound={true}>
                    <Text style={styles.modalButtonTextConfirm}>Close</Text>
                  </Pressable>
                )}
              </View>
            </Animated.View>
          </View>
        </Modal>
      </ImageBackground>
    </SafeAreaView>
  );
};

const createStyles = (colors) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  backgroundImage: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: colors.overlay,
  },
  content: {
    flex: 1,
  },

  // Header
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 15,
    backgroundColor: colors.cardBgTransparent,
    borderBottomWidth: 2,
    borderBottomColor: colors.borderAccent,
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: colors.cardBg,
    borderWidth: 2,
    borderColor: colors.borderAccent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backIcon: {
    width: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
    transform: [{translateX: -1}],
  },
  backArrow: {
    width: 0,
    height: 0,
    backgroundColor: 'transparent',
    borderStyle: 'solid',
    borderRightWidth: 12,
    borderTopWidth: 8,
    borderBottomWidth: 8,
    borderRightColor: colors.primaryLight,
    borderTopColor: 'transparent',
    borderBottomColor: 'transparent',
  },
  headerTextContainer: {
    flex: 1,
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '900',
    color: colors.textPrimary,
    letterSpacing: 2,
    textShadowColor: colors.primaryLight,
    textShadowOffset: {width: 0, height: 0},
    textShadowRadius: 10,
  },
  favoriteButton: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: colors.cardBg,
    borderWidth: 2,
    borderColor: 'rgba(255, 215, 0, 0.4)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  favoriteButtonActive: {
    backgroundColor: 'rgba(255, 215, 0, 0.2)',
    borderColor: '#FFD700',
    shadowColor: '#FFD700',
    shadowOffset: {width: 0, height: 4},
    shadowOpacity: 0.5,
    shadowRadius: 8,
  },
  favoriteButtonDisabled: {
    opacity: 0.3,
  },
  favoriteIcon: {
    fontSize: 24,
  },

  // Scroll Container
  scrollContainer: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },

  // Fish Image Card
  fishImageCard: {
    backgroundColor: colors.cardBg,
    borderRadius: 20,
    padding: 20,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: colors.borderAccent,
    marginBottom: 20,
    shadowColor: colors.primaryLight,
    shadowOffset: {width: 0, height: 6},
    shadowOpacity: 0.3,
    shadowRadius: 12,
  },
  imageContainer: {
    width: width - 80,
    height: width - 80,
    backgroundColor: 'rgba(0, 168, 204, 0.2)',
    borderRadius: 16,
    borderWidth: 2,
    borderColor: colors.borderAccent,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
    overflow: 'hidden',
  },
  fishImage: {
    width: '90%',
    height: '90%',
  },
  lockedImageContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  lockedIcon: {
    fontSize: 60,
    marginBottom: 10,
  },
  lockedText: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.textTertiary,
    letterSpacing: 0.5,
  },
  rarityBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 14,
    borderWidth: 2,
    gap: 8,
  },
  rarityDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  rarityText: {
    fontSize: 14,
    fontWeight: '800',
    letterSpacing: 1,
  },

  // Mutation Toggle
  mutationToggleContainer: {
    flexDirection: 'row',
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    borderRadius: 12,
    padding: 4,
    marginTop: 15,
    gap: 4,
  },
  mutationButton: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 10,
    alignItems: 'center',
  },
  mutationButtonActive: {
    backgroundColor: 'rgba(0, 168, 204, 0.8)',
  },
  mutationButtonText: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.textTertiary,
    letterSpacing: 0.5,
  },
  mutationButtonTextActive: {
    color: colors.textPrimary,
  },

  // Fish Name
  fishName: {
    fontSize: 28,
    fontWeight: '900',
    color: colors.textPrimary,
    textAlign: 'center',
    marginBottom: 20,
    letterSpacing: 1,
    textShadowColor: 'rgba(0, 0, 0, 0.8)',
    textShadowOffset: {width: 1, height: 1},
    textShadowRadius: 4,
  },

  // Info Card
  infoCard: {
    backgroundColor: colors.cardBg,
    borderRadius: 20,
    padding: 20,
    borderWidth: 2,
    borderColor: colors.borderAccent,
    marginBottom: 20,
  },
  infoRow: {
    flexDirection: 'row',
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  infoIconContainer: {
    width: 40,
    height: 40,
    marginRight: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  infoTextContainer: {
    flex: 1,
  },
  infoLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.textSecondary,
    marginBottom: 5,
    letterSpacing: 0.5,
  },
  infoValue: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.textPrimary,
    lineHeight: 20,
    letterSpacing: 0.3,
  },

  // Icons
  calendarIcon: {
    width: 32,
    height: 32,
    position: 'relative',
  },
  calendarTop: {
    width: 32,
    height: 8,
    backgroundColor: colors.primaryLight,
    borderTopLeftRadius: 4,
    borderTopRightRadius: 4,
  },
  calendarBody: {
    width: 32,
    height: 24,
    borderWidth: 2,
    borderColor: colors.primaryLight,
    borderTopWidth: 0,
    borderBottomLeftRadius: 4,
    borderBottomRightRadius: 4,
  },
  clockIcon: {
    width: 32,
    height: 32,
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  clockCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 3,
    borderColor: colors.primaryLight,
  },
  clockHand: {
    position: 'absolute',
    width: 2,
    height: 12,
    backgroundColor: colors.primaryLight,
    top: 10,
    borderRadius: 1,
  },
  descIcon: {
    width: 32,
    height: 32,
    justifyContent: 'center',
    gap: 4,
  },
  descLine1: {
    width: 28,
    height: 3,
    backgroundColor: colors.primaryLight,
    borderRadius: 1.5,
  },
  descLine2: {
    width: 32,
    height: 3,
    backgroundColor: colors.primaryLight,
    borderRadius: 1.5,
  },
  descLine3: {
    width: 24,
    height: 3,
    backgroundColor: colors.primaryLight,
    borderRadius: 1.5,
  },
  statsIcon: {
    width: 32,
    height: 32,
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'center',
    gap: 4,
  },
  statsBar1: {
    width: 6,
    height: 12,
    backgroundColor: colors.primaryLight,
    borderRadius: 2,
  },
  statsBar2: {
    width: 6,
    height: 18,
    backgroundColor: colors.primaryLight,
    borderRadius: 2,
  },
  statsBar3: {
    width: 6,
    height: 24,
    backgroundColor: colors.primaryLight,
    borderRadius: 2,
  },

  // Remove Favorite Button
  removeFavoriteButton: {
    backgroundColor: 'rgba(255, 59, 48, 0.9)',
    borderRadius: 16,
    padding: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.3)',
    marginBottom: 20,
    shadowColor: '#FF3B30',
    shadowOffset: {width: 0, height: 4},
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 6,
  },
  removeFavoriteButtonText: {
    fontSize: 16,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 0.5,
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: {width: 1, height: 1},
    textShadowRadius: 2,
    textAlign: 'center',
    flex: 1,
  },
  heartBreakIcon: {
    width: 28,
    height: 28,
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  heartLeft: {
    width: 10,
    height: 14,
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 10,
    borderBottomLeftRadius: 10,
    position: 'absolute',
    left: 4,
    top: 7,
    transform: [{rotate: '-10deg'}],
  },
  heartRight: {
    width: 10,
    height: 14,
    backgroundColor: '#FFFFFF',
    borderTopRightRadius: 10,
    borderBottomRightRadius: 10,
    position: 'absolute',
    right: 4,
    top: 7,
    transform: [{rotate: '10deg'}],
  },
  heartCrack: {
    width: 2,
    height: 20,
    backgroundColor: '#FF3B30',
    position: 'absolute',
    left: 13,
    top: 4,
    transform: [{rotate: '15deg'}],
  },

  // Favorite Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.85)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  favoriteModalContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 30,
    width: '100%',
    maxWidth: 380,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 10},
    shadowOpacity: 0.5,
    shadowRadius: 20,
    elevation: 15,
  },
  modalIconContainer: {
    marginBottom: 20,
  },
  modalIcon: {
    fontSize: 64,
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: '900',
    color: colors.textInverse,
    marginBottom: 12,
    letterSpacing: 0.5,
    textAlign: 'center',
  },
  modalMessage: {
    fontSize: 15,
    color: colors.textTertiary,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 25,
    paddingHorizontal: 10,
  },
  modalButtons: {
    flexDirection: 'row',
    gap: 12,
    width: '100%',
  },
  modalButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalButtonCancel: {
    backgroundColor: '#E0E0E0',
  },
  modalButtonConfirm: {
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 4},
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  modalButtonTextCancel: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.textTertiary,
    letterSpacing: 0.5,
  },
  modalButtonTextConfirm: {
    fontSize: 15,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 0.5,
  },
  modalButtonDisabled: {
    opacity: 0.5,
  },

  // Replace Fish Container
  replaceFishContainer: {
    width: '100%',
    marginVertical: 15,
    gap: 10,
  },
  replaceFishItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F5F5F5',
    borderRadius: 12,
    padding: 12,
    borderWidth: 2,
    borderColor: '#E0E0E0',
  },
  replaceFishItemSelected: {
    backgroundColor: '#E3F2FD',
    borderColor: colors.primaryLight,
    shadowColor: colors.primaryLight,
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
  replaceFishImage: {
    width: 50,
    height: 50,
    marginRight: 12,
  },
  replaceFishName: {
    flex: 1,
    fontSize: 14,
    fontWeight: '700',
    color: '#1A1A1A',
    letterSpacing: 0.3,
  },
  replaceCheckmark: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  replaceCheckmarkText: {
    fontSize: 16,
    fontWeight: '900',
    color: '#FFFFFF',
  },

  // Conflict Version Container
  conflictVersionContainer: {
    width: '100%',
    marginVertical: 15,
    gap: 10,
  },
  replaceVersionButton: {
    backgroundColor: 'rgba(0, 168, 204, 0.1)',
    borderColor: 'rgba(0, 168, 204, 0.3)',
  },
  removeVersionButton: {
    backgroundColor: 'rgba(255, 59, 48, 0.1)',
    borderColor: 'rgba(255, 59, 48, 0.3)',
  },

  // Limit Options Container
  limitOptionsContainer: {
    width: '100%',
    marginVertical: 15,
    gap: 10,
  },
  optionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    borderRadius: 12,
    gap: 10,
    borderWidth: 2,
  },
  clearButton: {
    backgroundColor: 'rgba(255, 59, 48, 0.1)',
    borderColor: 'rgba(255, 59, 48, 0.3)',
  },
  replaceButton: {
    backgroundColor: 'rgba(0, 168, 204, 0.1)',
    borderColor: 'rgba(0, 168, 204, 0.3)',
  },
  optionButtonIcon: {
    fontSize: 24,
  },
  optionButtonText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#1A1A1A',
    letterSpacing: 0.5,
  },
});

export default FishDetailScreen;