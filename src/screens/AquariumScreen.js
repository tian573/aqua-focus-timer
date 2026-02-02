// src/screens/AquariumScreen.js
import React, {useState, useEffect, useRef} from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  SafeAreaView,
  ImageBackground,
  Animated,
  Dimensions,
  ScrollView,
  ActivityIndicator,
  Alert,
  Image,
  FlatList,
} from 'react-native';
import {
  getUserFishCollection,
  getFishCollectionProgress,
  initializeUserFishCollection,
  subscribeToFishCollection,
} from '../services/fishService';
import {FISH_IMAGES} from '../data/fishImages';
import {useThemedStyles} from '../hooks/useThemedStyles';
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

// Define the correct order of areas
const AREA_ORDER = ['whisperwindGrove', 'sunkenGrotto', 'dragonsToothShoals', 'celestialAbyss'];

const AquariumScreen = ({navigation}) => {
  const [selectedArea, setSelectedArea] = useState('all');
  const [fishData, setFishData] = useState({});
  const [collectionProgress, setCollectionProgress] = useState({
    total: 0,
    caught: 0,
  });
  const [loading, setLoading] = useState(true);

  const styles = useThemedStyles(createStyles);

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;

  useEffect(() => {
    let unsubscribe = () => {};
    
    const init = async () => {
      await initializeData();
      
      // Subscribe to real-time updates after initialization
      unsubscribe = subscribeToFishCollection((collection) => {
        setFishData(collection);
      });
    };
    
    init();

    return () => {
      if (unsubscribe) unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (Object.keys(fishData).length > 0) {
      loadProgress();
    }
  }, [fishData]);

  const initializeData = async () => {
    try {
      setLoading(true);
      
      // Initialize fish collection if not exists
      await initializeUserFishCollection();
      
      // Load fish data
      const collection = await getUserFishCollection();
      setFishData(collection);
      
      // Load progress
      await loadProgress();
      
      // Start animations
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
    } catch (error) {
      console.error('Error initializing aquarium:', error);
      Alert.alert('Error', 'Failed to load fish collection. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const loadProgress = async () => {
    try {
      const progress = await getFishCollectionProgress();
      
      // Calculate progress WITHOUT mutations
      let totalNonMutation = 0;
      let caughtNonMutation = 0;
      
      Object.values(fishData).forEach(area => {
        Object.values(area).forEach(rarityArray => {
          if (Array.isArray(rarityArray)) {
            rarityArray.forEach(fish => {
              if (!fish.isMutation) {
                totalNonMutation++;
                if (fish.caught) {
                  caughtNonMutation++;
                }
              }
            });
          }
        });
      });
      
      setCollectionProgress({
        total: totalNonMutation > 0 ? totalNonMutation : progress.total,
        caught: caughtNonMutation > 0 ? caughtNonMutation : progress.caught,
      });
    } catch (error) {
      console.error('Error loading progress:', error);
    }
  };

  // UPDATED: Filter out mutation fish from display
  const filterOutMutations = (fishArray) => {
    if (!fishArray) return [];
    const filtered = fishArray.filter(fish => {
      // Check multiple possible mutation indicators
      const isMut = fish.isMutation === true || 
                    fish.id?.includes('_mutation') || 
                    fish.mutationFrom;
      
      if (isMut) {
        console.log('🚫 Filtering out mutation:', fish.name, fish.id);
      }
      
      return !isMut;
    });
    return filtered;
  };

  // Get all fish from all areas organized by rarity (in correct area order)
  // UPDATED: Now filters out mutations
  const getAllFishByRarity = () => {
    const fishByRarity = {
      common: [],
      uncommon: [],
      rare: [],
      epic: [],
      legendary: [],
      mythical: [],
    };

    // Iterate through areas in the correct order
    AREA_ORDER.forEach(areaId => {
      const area = fishData[areaId];
      if (area) {
        console.log(`Processing area: ${areaId}`, area);
        Object.keys(fishByRarity).forEach(rarity => {
          if (area[rarity] && area[rarity].length > 0) {
            // Filter out mutations before adding
            const nonMutationFish = filterOutMutations(area[rarity]);
            console.log(`Adding ${nonMutationFish.length} ${rarity} fish (filtered ${area[rarity].length - nonMutationFish.length} mutations) from ${areaId}`);
            fishByRarity[rarity].push(...nonMutationFish);
          }
        });
      }
    });

    // Add mythical fish from the "mythical" or "all" area if it exists in fishData
    // Check both locations for backwards compatibility
    if (fishData.mythical && fishData.mythical.mythical) {
      const nonMutationMythical = filterOutMutations(fishData.mythical.mythical);
      console.log(`Adding ${nonMutationMythical.length} mythical fish from 'mythical' area`);
      fishByRarity.mythical.push(...nonMutationMythical);
    } else if (fishData.all && fishData.all.mythical) {
      const nonMutationMythical = filterOutMutations(fishData.all.mythical);
      console.log(`Adding ${nonMutationMythical.length} mythical fish from 'all' area`);
      fishByRarity.mythical.push(...nonMutationMythical);
    }

    console.log('Final fishByRarity:', fishByRarity);
    return fishByRarity;
  };

  const renderAreaTab = (areaKey, areaData) => {
    const isSelected = selectedArea === areaKey;
    return (
      <Pressable
        android_disableSound={true}
        key={areaKey}
        style={[styles.areaTab, isSelected && styles.areaTabSelected]}
        onPress={() => {
          soundService.playButton();
          setSelectedArea(areaKey);
        }}>
        <Text style={[styles.areaTabText, isSelected && styles.areaTabTextSelected]}>
          {areaData.name}
        </Text>
        {isSelected && <View style={styles.activeIndicator} />}
      </Pressable>
    );
  };

  const renderFishCard = ({item, areaInfo}) => {
    return (
      <Pressable
        android_disableSound={true}
        style={styles.fishCard}
        onPress={() => {
          soundService.playButton();
          navigation.navigate('FishDetail', {
            fish: {
              ...item,
              areaId: areaInfo?.areaId || item.areaId || 'unknown',
              areaName: areaInfo?.areaName || item.areaName || 'Unknown Area',
            }
          });
        }}>
        {/* Fish Image Container */}
        <View style={[styles.fishImageContainer, !item.caught && styles.fishImageLocked]}>
          {item.caught ? (
            // Display fish image when caught
            <Image
              source={FISH_IMAGES[item.id]} 
              style={styles.fishImage}
              resizeMode="contain"
            />
          ) : (
            // Question mark when not caught
            <View style={styles.questionContainer}>
              <Text style={styles.questionMark}>?</Text>
            </View>
          )}
        </View>

        {/* Fish Name */}
        <Text style={[styles.fishName, !item.caught && styles.fishNameLocked]} numberOfLines={2}>
          {item.caught ? item.name : '???'}
        </Text>

        {/* Rarity Badge */}
        <View style={[styles.rarityBadge, {backgroundColor: RARITY_COLORS[item.rarity] + '40'}]}>
          <View style={[styles.rarityDot, {backgroundColor: RARITY_COLORS[item.rarity]}]} />
          <Text style={[styles.rarityText, {color: RARITY_COLORS[item.rarity]}]}>
            {item.rarity.charAt(0).toUpperCase() + item.rarity.slice(1)}
          </Text>
        </View>

        {/* Status Badge */}
        {item.caught ? (
          <View style={styles.caughtBadge}>
            <View style={styles.checkIcon}>
              <View style={styles.checkMark} />
            </View>
            <Text style={styles.caughtText}>Caught</Text>
          </View>
        ) : (
          <View style={styles.lockedBadge}>
            <View style={styles.lockIconSmall}>
              <View style={styles.lockBodySmall} />
              <View style={styles.lockShackleSmall} />
            </View>
            <Text style={styles.lockedText}>Locked</Text>
          </View>
        )}
      </Pressable>
    );
  };

  const renderRaritySection = (rarity, fishList, areaInfo) => {
    if (!fishList || fishList.length === 0) return null;

    return (
      <View key={rarity} style={styles.raritySection}>
        <View style={styles.sectionHeader}>
          <View style={[styles.sectionIconContainer, {backgroundColor: RARITY_COLORS[rarity] + '30', borderColor: RARITY_COLORS[rarity] + '50'}]}>
            <View style={styles.fishIconHeader}>
              <View style={[styles.fishBodyHeader, {backgroundColor: RARITY_COLORS[rarity]}]} />
              <View style={[styles.fishTailHeader, {borderLeftColor: RARITY_COLORS[rarity]}]} />
            </View>
          </View>
          <Text style={styles.sectionTitle}>
            {rarity.charAt(0).toUpperCase() + rarity.slice(1)} Fish
          </Text>
          <Text style={styles.sectionCount}>({fishList.length})</Text>
        </View>
        
        <View style={styles.fishGrid}>
          {fishList.map((fish, index) => (
            <View key={fish.id} style={styles.fishCardWrapper}>
              {renderFishCard({item: fish, areaInfo})}
            </View>
          ))}
        </View>
      </View>
    );
  };

  // Get area keys in correct order
  const areaKeys = AREA_ORDER.filter(key => fishData[key]);
  
  // Add mythical area if it exists
  if (fishData.mythical) {
    areaKeys.push('mythical');
  }

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <ImageBackground
          source={require('../../assets/image/backgroundv3.png')}
          style={styles.backgroundImage}
          resizeMode="cover">
          <View style={styles.overlay} />
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#00D4FF" />
            <Text style={styles.loadingText}>Loading Collection...</Text>
          </View>
        </ImageBackground>
      </SafeAreaView>
    );
  }

  // Prepare fish data based on selected area
  // UPDATED: Filter out mutations
  let displayFishData = {};
  let areaInfo = null;
  
  if (selectedArea === 'all') {
    displayFishData = getAllFishByRarity();
    areaInfo = {areaId: 'all', areaName: 'All Areas'};
  } else {
    // Filter mutations from single area view
    const areaData = fishData[selectedArea] || {
      common: [],
      uncommon: [],
      rare: [],
      epic: [],
      legendary: [],
      mythical: [],
    };
    
    displayFishData = {
      common: filterOutMutations(areaData.common),
      uncommon: filterOutMutations(areaData.uncommon),
      rare: filterOutMutations(areaData.rare),
      epic: filterOutMutations(areaData.epic),
      legendary: filterOutMutations(areaData.legendary),
      mythical: filterOutMutations(areaData.mythical),
    };
    
    areaInfo = {
      areaId: selectedArea,
      areaName: fishData[selectedArea]?.name || 'Unknown Area',
    };
  }

  return (
    <SafeAreaView style={styles.container}>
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
              android_disableSound={true}
              style={styles.backButton}
              onPress={() => {
                soundService.playButton();
                navigation.goBack();
              }}>
              <View style={styles.backIcon}>
                <View style={styles.backArrow} />
              </View>
            </Pressable>

            <View style={styles.headerTextContainer}>
              <Text style={styles.headerTitle}>Fish Collection</Text>
              <Text style={styles.headerSubtitle}>
                {collectionProgress.caught}/{collectionProgress.total} Collected
              </Text>
            </View>

            <View style={styles.headerSpacer} />
          </View>

          {/* Progress Bar */}
          <View style={styles.progressContainer}>
            <Text style={styles.progressLabel}>Collection Progress</Text>
            <View style={styles.progressBarBg}>
              <View
                style={[
                  styles.progressBarFill,
                  {
                    width: `${collectionProgress.total > 0 ? (collectionProgress.caught / collectionProgress.total) * 100 : 0}%`,
                  },
                ]}
              />
            </View>
            <Text style={styles.progressPercentage}>
              {collectionProgress.total > 0 ? Math.round((collectionProgress.caught / collectionProgress.total) * 100) : 0}%
            </Text>
          </View>

          {/* Area Tabs */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.areaTabsContainer}
            contentContainerStyle={styles.areaTabsContent}>
            {/* All Fish Tab */}
            <Pressable
              android_disableSound={true}
              key="all"
              style={[styles.areaTab, selectedArea === 'all' && styles.areaTabSelected]}
              onPress={() => {
                soundService.playButton();
                setSelectedArea('all');
              }}>
              <Text style={[styles.areaTabText, selectedArea === 'all' && styles.areaTabTextSelected]}>
                All Fish
              </Text>
              {selectedArea === 'all' && <View style={styles.activeIndicator} />}
            </Pressable>

            {/* Area Tabs */}
            {areaKeys.length > 0 ? (
              areaKeys.map((key) => renderAreaTab(key, fishData[key]))
            ) : (
              <View style={styles.emptyTabsContainer}>
                <Text style={styles.emptyTabsText}>Loading areas...</Text>
              </View>
            )}
          </ScrollView>

          {/* Fish Grid by Rarity */}
          <FlatList
            data={['common', 'uncommon', 'rare', 'epic', 'legendary', 'mythical']}
            keyExtractor={(item) => item}
            renderItem={({ item: rarity }) => 
               renderRaritySection(rarity, displayFishData[rarity], areaInfo)
            }
            // Memory Magic Props
            initialNumToRender={1}
            maxToRenderPerBatch={1}
            windowSize={3}
            removeClippedSubviews={true}
            
            // Styling (Must match your old ScrollView styles)
            style={styles.fishScrollContainer}
            contentContainerStyle={styles.fishScrollContent}
            showsVerticalScrollIndicator={false}
          />
        </Animated.View>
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
  headerSubtitle: {
    fontSize: 13,
    color: colors.textSecondary,
    fontStyle: 'italic',
    letterSpacing: 1,
    marginTop: 2,
  },
  headerSpacer: {
    width: 44,
  },

  // Progress Bar
  progressContainer: {
    backgroundColor: colors.cardBgTransparent,
    padding: 20,
    marginHorizontal: 20,
    marginTop: 20,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: colors.borderAccent,
  },
  progressLabel: {
    fontSize: 14,
    color: colors.textSecondary,
    marginBottom: 10,
    letterSpacing: 0.5,
    fontWeight: '600',
  },
  progressBarBg: {
    height: 12,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    borderRadius: 6,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.borderAccent,
    marginBottom: 8,
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: '#4CAF50',
    borderRadius: 6,
    shadowColor: '#4CAF50',
    shadowOffset: {width: 0, height: 0},
    shadowOpacity: 0.8,
    shadowRadius: 6,
  },
  progressPercentage: {
    fontSize: 16,
    fontWeight: '800',
    color: colors.textPrimary,
    textAlign: 'right',
    letterSpacing: 0.5,
  },

  // Area Tabs
  areaTabsContainer: {
    marginTop: 20,
    marginBottom: 20,
    maxHeight: 55,
  },
  areaTabsContent: {
    paddingHorizontal: 20,
    gap: 12,
  },
  areaTab: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    backgroundColor: colors.cardBgTransparent,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: colors.borderAccent,
    marginRight: 12,
  },
  areaTabSelected: {
    backgroundColor: 'rgba(0, 168, 204, 0.3)',
    borderColor: colors.primaryLight,
    shadowColor: colors.primaryLight,
    shadowOffset: {width: 0, height: 4},
    shadowOpacity: 0.4,
    shadowRadius: 8,
  },
  areaTabText: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.textSecondary,
    letterSpacing: 0.5,
  },
  areaTabTextSelected: {
    color: colors.primaryLight,
    fontWeight: '800',
  },
  activeIndicator: {
    position: 'absolute',
    bottom: -2,
    left: '20%',
    right: '20%',
    height: 3,
    backgroundColor: colors.primaryLight,
    borderRadius: 2,
  },

  // Fish Scroll Container
  fishScrollContainer: {
    flex: 1,
    paddingHorizontal: 20,
  },
  fishScrollContent: {
    paddingBottom: 30,
  },

  // Rarity Section
  raritySection: {
    marginBottom: 25,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
    gap: 10,
  },
  sectionIconContainer: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
  },
  fishIconHeader: {
    width: 20,
    height: 14,
    position: 'relative',
  },
  fishBodyHeader: {
    width: 14,
    height: 10,
    borderRadius: 7,
    position: 'absolute',
    left: 3,
    top: 2,
  },
  fishTailHeader: {
    width: 0,
    height: 0,
    backgroundColor: 'transparent',
    borderStyle: 'solid',
    borderLeftWidth: 6,
    borderRightWidth: 0,
    borderBottomWidth: 5,
    borderTopWidth: 5,
    borderRightColor: 'transparent',
    borderBottomColor: 'transparent',
    borderTopColor: 'transparent',
    position: 'absolute',
    right: 6,
    top: 2,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: colors.textPrimary,
    letterSpacing: 1,
  },
  sectionCount: {
    fontSize: 14,
    color: colors.textPrimary,
    fontWeight: '600',
  },

  // Fish Grid
  fishGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  fishCardWrapper: {
    width: (width - 60) / 2,
    marginBottom: 15,
  },

  // Fish Card
  fishCard: {
    backgroundColor: colors.cardBg,
    borderRadius: 16,
    padding: 15,
    borderWidth: 2,
    borderColor: colors.borderAccent,
    alignItems: 'center',
  },
  fishImageContainer: {
    width: 80,
    height: 80,
    backgroundColor: 'rgba(0, 168, 204, 0.2)',
    borderRadius: 12,
    marginBottom: 12,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: colors.borderAccent,
    overflow: 'hidden',
  },
  fishImageLocked: {
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    borderColor: colors.border,
  },
  fishImage: {
    width: '100%',
    height: '100%',
  },
  questionContainer: {
    width: 50,
    height: 50,
    alignItems: 'center',
    justifyContent: 'center',
  },
  questionMark: {
    fontSize: 36,
    fontWeight: '900',
    color: '#555',
    textShadowColor: 'rgba(0, 0, 0, 0.5)',
    textShadowOffset: {width: 1, height: 1},
    textShadowRadius: 2,
  },
  fishName: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.textPrimary,
    textAlign: 'center',
    marginBottom: 8,
    minHeight: 36,
    letterSpacing: 0.3,
  },
  fishNameLocked: {
    color: colors.textTertiary,
  },
  rarityBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
    borderWidth: 1,
    gap: 5,
    marginBottom: 8,
  },
  rarityDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  rarityText: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  caughtBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(76, 175, 80, 0.2)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(76, 175, 80, 0.5)',
    gap: 5,
  },
  checkIcon: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#4CAF50',
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkMark: {
    width: 3,
    height: 6,
    borderBottomWidth: 2,
    borderRightWidth: 2,
    borderColor: colors.textPrimary,
    transform: [{rotate: '45deg'}, {translateY: -1}],
  },
  caughtText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#4CAF50',
    letterSpacing: 0.3,
  },
  lockedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 5,
  },
  lockIconSmall: {
    width: 10,
    height: 12,
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  lockBodySmall: {
    width: 8,
    height: 6,
    backgroundColor: 'rgba(0, 212, 255, 0.3)',
    borderRadius: 2,
    borderWidth: 1,
    borderColor: colors.textTertiary,
    position: 'absolute',
    bottom: 0,
  },
  lockShackleSmall: {
    width: 6,
    height: 6,
    borderWidth: 1,
    borderColor: colors.textTertiary,
    borderRadius: 3,
    borderBottomWidth: 0,
    position: 'absolute',
    top: 2,
    backgroundColor: 'transparent',
  },
  lockedText: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.textTertiary,
    letterSpacing: 0.3,
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 15,
  },
  loadingText: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.primaryLight,
    letterSpacing: 1,
  },
  emptyTabsContainer: {
    padding: 20,
    alignItems: 'center',
  },
  emptyTabsText: {
    fontSize: 14,
    color: colors.textSecondary,
    fontStyle: 'italic',
  },
});

export default AquariumScreen;