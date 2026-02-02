// src/screens/FishingResultsScreen.js
// IMPROVED: Better layout, cleaner design, proper text handling
// ADDED: Button sounds with system sound disabled
import React, {useEffect, useRef} from 'react';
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
  Image,
  Alert,
} from 'react-native';
import {FISH_IMAGES} from '../data/fishImages';
import {
  updateStreak,
  addFocusTime,
  addCaughtFish,
  addExperience,
} from '../services/userStatsService';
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

const FishingResultsScreen = ({route, navigation}) => {
  const {timer, caughtFish, areaName} = route.params;
  
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;

  useEffect(() => {
    soundService.playSuccess();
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
    
    // Process and update stats
    if (timer > 0 || caughtFish.length > 0) {
      updateUserStats();
    }
  }, []);

  const updateUserStats = async () => {
    try {
      console.log('🎯 Starting stats update after fishing session...');
      
      // 1. Update Streak
      console.log('📅 Step 1: Updating streak...');
      await updateStreak(); 
      console.log('✅ Streak updated successfully');

      await new Promise(resolve => setTimeout(resolve, 500));

      // 2. Add Focus Time
      if (timer > 0) {
        console.log(`⏱️ Step 2: Adding ${timer} seconds of focus time...`);
        await addFocusTime(timer);
        console.log('✅ Focus time added');
      }

      // 3. Add Caught Fish Count
      if (caughtFish.length > 0) {
        console.log(`🟣 Step 3: Adding ${caughtFish.length} caught fish...`);
        await addCaughtFish(caughtFish.length);
        console.log('✅ Fish count added');
      }

      // 4. Calculate and Add Experience
      console.log('⭐ Step 4: Calculating experience...');
      const totalExpFromFish = caughtFish.reduce((sum, fish) => sum + (fish.baseValue || 0), 0);
      const focusTimeExp = Math.floor(timer / 60) * 2;
      const finalExp = totalExpFromFish + focusTimeExp;

      console.log(`  - Exp from fish: ${totalExpFromFish}`);
      console.log(`  - Exp from focus time: ${focusTimeExp}`);
      console.log(`  - Total exp: ${finalExp}`);

      if (finalExp > 0) {
        const result = await addExperience(finalExp);
        console.log('✅ Experience added');
        
        if (result?.leveledUp) {
          console.log('🎉 LEVEL UP!', result.newLevel);
          Alert.alert('Level Up!', `You reached Level ${result.newLevel}!`);
        }
      }

      console.log('✅ All stats updated successfully!');
    } catch (error) {
      console.error('❌ Failed to update user stats post-session:', error);
      Alert.alert('Error', 'Failed to update user stats after fishing.');
    }
  };

  const handleBackToHome = () => {
    soundService.playButton();
    navigation.navigate('Home');
  };

  const handleFishAgain = () => {
    soundService.playButton();
    navigation.navigate('SelectArea');
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Group fish by type and count
  const groupFishByType = () => {
    const grouped = {};
    caughtFish.forEach(fish => {
      if (grouped[fish.id]) {
        grouped[fish.id].count++;
      } else {
        grouped[fish.id] = {
          ...fish,
          count: 1,
        };
      }
    });
    return Object.values(grouped);
  };

  const groupedFish = groupFishByType();

  const getRarityLabel = (rarity) => {
    const labels = {
      common: 'Common',
      uncommon: 'Uncommon',
      rare: 'Rare',
      epic: 'Epic',
      legendary: 'Legendary',
      mythical: 'Mythical',
    };
    return labels[rarity] || rarity;
  };

  const renderFishCard = (fish) => {
    return (
      <View key={fish.id} style={styles.fishCard}>
        {/* Count Badge - Top Right */}
        <View style={styles.countBadge}>
          <Text style={styles.countText}>x{fish.count}</Text>
        </View>

        {/* Fish Image Container */}
        <View style={styles.fishImageContainer}>
          <Image
            source={FISH_IMAGES[fish.id]}
            style={styles.fishImage}
            resizeMode="contain"
          />
        </View>

        {/* Fish Info */}
        <View style={styles.fishInfo}>
          {/* Fish Name - Ellipsized */}
          <Text style={styles.fishName} numberOfLines={2} ellipsizeMode="tail">
            {fish.name}
          </Text>

          {/* Rarity Badge */}
          <View style={[styles.rarityBadge, {backgroundColor: RARITY_COLORS[fish.rarity]}]}>
            <Text style={styles.rarityText}>{getRarityLabel(fish.rarity)}</Text>
          </View>
        </View>
      </View>
    );
  };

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
            <Text style={styles.headerTitle}>Fishing Complete!</Text>
            <Text style={styles.headerSubtitle}>Great Job!</Text>
          </View>

          {/* Results Card */}
          <View style={styles.resultsCard}>
            {/* Timer Section */}
            <View style={styles.timerSection}>
              <Text style={styles.timerLabel}>Total Fishing Duration</Text>
              <View style={styles.timerDisplay}>
                <Text style={styles.timerText}>{formatTime(timer)}</Text>
              </View>
            </View>

            {/* Divider */}
            <View style={styles.divider} />

            {/* Summary Section */}
            <View style={styles.summarySection}>
              <View style={styles.summaryHeader}>
                <Text style={styles.summaryIcon}>🎣</Text>
                <View style={styles.summaryHeaderText}>
                  <Text style={styles.summaryTitle}>Catch Summary</Text>
                  <Text style={styles.summarySubtitle}>
                    {caughtFish.length} Fish Caught
                  </Text>
                </View>
              </View>

              {/* Fish Grid - Scrollable */}
              <ScrollView 
                style={styles.fishScrollView}
                contentContainerStyle={styles.fishGrid}
                showsVerticalScrollIndicator={false}>
                {groupedFish.length > 0 ? (
                  groupedFish.map(fish => renderFishCard(fish))
                ) : (
                  <View style={styles.noFishContainer}>
                    <Text style={styles.noFishIcon}>🎣</Text>
                    <Text style={styles.noFishText}>
                      No fish caught this time
                    </Text>
                    <Text style={styles.noFishSubtext}>
                      Try fishing longer next time!
                    </Text>
                  </View>
                )}
              </ScrollView>
            </View>
          </View>

          {/* Action Buttons */}
          <View style={styles.buttonContainer}>
            <Pressable
              style={styles.secondaryButton}
              onPress={handleBackToHome}
              android_disableSound={true}>
              <Text style={styles.secondaryButtonText}>Back to Home</Text>
            </Pressable>

            <Pressable
              style={styles.primaryButton}
              onPress={handleFishAgain}
              android_disableSound={true}>
              <Text style={styles.primaryButtonText}>Fish Again</Text>
            </Pressable>
          </View>
        </Animated.View>
      </ImageBackground>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0D2841',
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
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
    paddingVertical: 30,
  },

  // Header
  header: {
    alignItems: 'center',
    marginBottom: 20,
  },
  headerTitle: {
    fontSize: 32,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: 1.5,
    textShadowColor: '#00D4FF',
    textShadowOffset: {width: 0, height: 0},
    textShadowRadius: 10,
  },
  headerSubtitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#B0E0E6',
    marginTop: 4,
    letterSpacing: 0.5,
  },

  // Results Card
  resultsCard: {
    flex: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.98)',
    borderRadius: 24,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 8},
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 10,
  },

  // Timer Section
  timerSection: {
    alignItems: 'center',
    paddingVertical: 15,
  },
  timerLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: '#666',
    marginBottom: 10,
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  timerDisplay: {
    backgroundColor: '#F5F5F5',
    paddingHorizontal: 40,
    paddingVertical: 12,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: '#00A8CC',
  },
  timerText: {
    fontSize: 36,
    fontWeight: '900',
    color: '#00A8CC',
    letterSpacing: 2,
    fontFamily: 'monospace',
  },

  // Divider
  divider: {
    height: 1,
    backgroundColor: '#E0E0E0',
    marginVertical: 15,
  },

  // Summary Section
  summarySection: {
    flex: 1,
  },
  summaryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
    gap: 12,
  },
  summaryIcon: {
    fontSize: 32,
  },
  summaryHeaderText: {
    flex: 1,
  },
  summaryTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#333',
    letterSpacing: 0.5,
  },
  summarySubtitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
    marginTop: 2,
  },

  // Fish Grid
  fishScrollView: {
    flex: 1,
  },
  fishGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center', // Center the cards
    gap: 12,
    paddingBottom: 10,
  },
  fishCard: {
    width: (width - 84) / 3, // 3 cards per row with proper spacing
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 10,
    borderWidth: 2,
    borderColor: '#E0E0E0',
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },

  // Count Badge
  countBadge: {
    position: 'absolute',
    top: -6,
    right: -6,
    backgroundColor: '#FF3B30',
    borderRadius: 12,
    minWidth: 28,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
    borderWidth: 2,
    borderColor: '#FFF',
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5,
    zIndex: 10,
  },
  countText: {
    fontSize: 12,
    fontWeight: '900',
    color: '#FFF',
  },

  // Fish Image
  fishImageContainer: {
    width: '100%',
    aspectRatio: 1,
    backgroundColor: '#F5F5F5',
    borderRadius: 12,
    padding: 8,
    marginBottom: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fishImage: {
    width: '100%',
    height: '100%',
  },

  // Fish Info
  fishInfo: {
    alignItems: 'center',
    gap: 6,
  },
  fishName: {
    fontSize: 11,
    fontWeight: '700',
    color: '#333',
    textAlign: 'center',
    lineHeight: 14,
    minHeight: 28, // Fixed height for 2 lines
  },
  rarityBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    alignSelf: 'stretch',
  },
  rarityText: {
    fontSize: 9,
    fontWeight: '800',
    color: '#FFF',
    letterSpacing: 0.3,
    textAlign: 'center',
    textTransform: 'uppercase',
  },

  // No Fish State
  noFishContainer: {
    flex: 1,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  noFishIcon: {
    fontSize: 48,
    marginBottom: 12,
  },
  noFishText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#666',
    marginBottom: 4,
  },
  noFishSubtext: {
    fontSize: 13,
    color: '#999',
    fontStyle: 'italic',
  },

  // Buttons
  buttonContainer: {
    marginTop: 16,
    gap: 10,
  },
  primaryButton: {
    backgroundColor: '#00A8CC',
    paddingVertical: 16,
    borderRadius: 16,
    alignItems: 'center',
    shadowColor: '#00A8CC',
    shadowOffset: {width: 0, height: 4},
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  primaryButtonText: {
    fontSize: 17,
    fontWeight: '800',
    color: '#FFF',
    letterSpacing: 0.5,
  },
  secondaryButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    paddingVertical: 16,
    borderRadius: 16,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#E0E0E0',
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  secondaryButtonText: {
    fontSize: 17,
    fontWeight: '800',
    color: '#333',
    letterSpacing: 0.5,
  },
});

export default FishingResultsScreen;