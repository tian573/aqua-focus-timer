// src/screens/SelectAreaScreen.js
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
  Alert,
} from 'react-native';
import { getUserStats } from '../services/userStatsService';
import {useThemedStyles} from '../hooks/useThemedStyles';
import {useTheme} from '../context/ThemeContext';
import soundService from '../services/soundService';

const {width, height} = Dimensions.get('window');

const FISHING_AREAS = [
  {
    id: 1,
    name: 'Whisperwind Grove',
    description: 'A serene forest clearing where gentle winds carry ancient secrets',
    difficulty: 'Beginner',
    difficultyColor: '#4CAF50',
    background: require('../../assets/image/whisperwindgrove.png'),
    rareFish: ['Aetherfin Wyrm', 'Whispering Oracle Fish', 'Galaxyfin Wyrm'],
    unlocked: true,
  },
  {
    id: 2,
    name: 'Sunken Grotto',
    description: 'Deep underwater caves illuminated by bioluminescent creatures',
    difficulty: 'Beginner',
    difficultyColor: '#4CAF50',
    background: require('../../assets/image/sunkengrotto.png'),
    rareFish: ['Sunken Treasure Eater', 'Ancient Star Gazer'],
    unlocked: true,
  },
  {
    id: 3,
    name: "Dragon's Tooth Shoals",
    description: 'Treacherous rocky shores where legendary dragons once dwelled',
    difficulty: 'Intermediate',
    difficultyColor: '#FF9800',
    background: require('../../assets/image/dragonstoothshoals.png'),
    rareFish: ['Solar Flare Marin', 'Obsidian Sea Dragon', 'Infernal Sea Dragon'],
    unlocked: false,
    requiredLevel: 15,
  },
  {
    id: 4,
    name: 'Celestial Abyss',
    description: 'The deepest ocean trench where starlight meets eternal darkness',
    difficulty: 'Advanced',
    difficultyColor: '#9C27B0',
    background: require('../../assets/image/celestialabyss.png'),
    rareFish: ['Celestial Kraken', 'Nebula Whale'],
    unlocked: false,
    requiredLevel: 35,
  },
];

const SelectAreaScreen = ({navigation}) => {
  const {theme} = useTheme();
  const {colors} = theme;
  const styles = useThemedStyles(createStyles);
  const [selectedArea, setSelectedArea] = useState(null);
  const [userLevel, setUserLevel] = useState(0);
  const [fishingAreas, setFishingAreas] = useState(FISHING_AREAS);
  const [isLoading, setIsLoading] = useState(true);
  
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;
  const cardAnims = useRef(FISHING_AREAS.map(() => new Animated.Value(0))).current;

  useEffect(() => {
    // Fetch user stats to get current level
    const fetchUserLevel = async () => {
      try {
        const stats = await getUserStats();
        const level = stats?.level || 0;
        setUserLevel(level);
        
        // Update fishing areas based on user level
        const updatedAreas = FISHING_AREAS.map(area => ({
          ...area,
          unlocked: area.unlocked || (area.requiredLevel ? level >= area.requiredLevel : true),
        }));
        
        setFishingAreas(updatedAreas);
        setIsLoading(false);
        console.log('User level:', level);
        console.log('Updated areas:', updatedAreas);
      } catch (error) {
        console.error('Error fetching user level:', error);
        setIsLoading(false);
      }
    };

    fetchUserLevel();
  }, []);

  useEffect(() => {
    if (!isLoading) {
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

      // Stagger card animations
      const animations = cardAnims.map((anim, index) =>
        Animated.timing(anim, {
          toValue: 1,
          duration: 500,
          delay: index * 150,
          useNativeDriver: true,
        })
      );

      Animated.stagger(100, animations).start();
    }
  }, [isLoading]);

  const handleAreaPress = (area) => {
    console.log('Area pressed:', area.name);
    console.log('Area unlocked:', area.unlocked);
    
    if (!area.unlocked) {
      Alert.alert(
        'Area Locked',
        `This area requires Level ${area.requiredLevel} to unlock.`,
        [{text: 'OK'}]
      );
      return;
    }

    // Play fishing start sound
    soundService.playFishingStart();
    
    setSelectedArea(area.id);
    
    // Navigate to fishing screen
    console.log('Navigating to Fishing screen...');
    setTimeout(() => {
      navigation.navigate('Fishing', { area });
    }, 300);
  };

  const renderAreaCard = (area, index) => {
    const isSelected = selectedArea === area.id;
    const cardAnim = cardAnims[index];

    return (
      <Animated.View
        key={area.id}
        style={[
          styles.cardWrapper,
          {
            opacity: cardAnim,
            transform: [
              {
                translateY: cardAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: [50, 0],
                }),
              },
              {
                scale: cardAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: [0.9, 1],
                }),
              },
            ],
          },
        ]}>
        <Pressable
          onPress={() => handleAreaPress(area)}
          disabled={!area.unlocked}
          android_disableSound={true}>
          <View style={[styles.areaCard, isSelected && styles.areaCardSelected]}>
            <ImageBackground
              source={area.background}
              style={styles.cardBackground}
              imageStyle={styles.cardBackgroundImage}
              resizeMode="cover">
              {/* Overlay */}
              <View style={[styles.cardOverlay, !area.unlocked && styles.lockedOverlay]} />

              {/* Lock Icon for Locked Areas */}
              {!area.unlocked && (
                <View style={styles.lockContainer}>
                  <View style={styles.lockIcon}>
                    <View style={styles.lockBody} />
                    <View style={styles.lockShackle} />
                  </View>
                  <Text style={[styles.lockText, {color: colors.primaryLight}]}>Level {area.requiredLevel} Required</Text>
                </View>
              )}

              {/* Content */}
              <View style={styles.cardContent}>
                {/* Header */}
                <View style={styles.cardHeader}>
                  <View style={styles.titleContainer}>
                    <Text style={styles.areaName} numberOfLines={1}>
                      {area.name}
                    </Text>
                    <View style={[styles.difficultyBadge, {backgroundColor: area.difficultyColor + '40'}]}>
                      <View style={[styles.difficultyDot, {backgroundColor: area.difficultyColor}]} />
                      <Text style={[styles.difficultyText, {color: area.difficultyColor}]}>
                        {area.difficulty}
                      </Text>
                    </View>
                  </View>
                </View>

                {/* Description */}
                <Text style={styles.areaDescription} numberOfLines={2}>
                  {area.description}
                </Text>

                {/* Rare Fish Section */}
                {area.unlocked && (
                  <View style={styles.rareFishContainer}>
                    <View style={styles.rareFishHeader}>
                      <View style={styles.starIcon}>
                        <View style={styles.starPoint} />
                        <View style={[styles.starPoint, styles.starPoint2]} />
                      </View>
                      <Text style={styles.rareFishLabel}>Legendary Catches:</Text>
                    </View>
                    <View style={styles.fishList}>
                      {area.rareFish.map((fish, idx) => (
                        <View key={idx} style={styles.fishTag}>
                          <View style={styles.fishDot} />
                          <Text style={styles.fishName}>{fish}</Text>
                        </View>
                      ))}
                    </View>
                  </View>
                )}

                {/* Select Button */}
                {area.unlocked && (
                  <View style={styles.selectButtonContainer}>
                    <View style={[styles.selectButton, isSelected && styles.selectButtonActive]}>
                      <Text style={[styles.selectButtonText, isSelected && styles.selectButtonTextActive]}>
                        {isSelected ? 'Starting...' : 'Cast Line'}
                      </Text>
                      <View style={styles.arrowRight}>
                        <View style={styles.arrowRightShape} />
                      </View>
                    </View>
                  </View>
                )}
              </View>
            </ImageBackground>
          </View>
        </Pressable>
      </Animated.View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <ImageBackground
        source={require('../../assets/image/backgroundv2.png')}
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
              android_disableSound={true}
              onPress={() => {
                soundService.playButton();
                navigation.goBack();
              }}>
              <View style={styles.backIcon}>
                <View style={styles.backArrow} />
              </View>
            </Pressable>

            <View style={styles.headerTextContainer}>
              <Text style={styles.headerTitle}>Select Fishing Area</Text>
              <Text style={styles.headerSubtitle}>Choose your waters wisely</Text>
            </View>

            <View style={styles.headerSpacer} />
          </View>

          {/* Area Cards */}
          <ScrollView
            style={styles.scrollView}
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}>
            {fishingAreas.map((area, index) => renderAreaCard(area, index))}

            {/* Bottom Spacing */}
            <View style={styles.bottomSpacing} />
          </ScrollView>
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
    transform: [{translateX: -10}],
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

  // Scroll View
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    paddingTop: 25,
  },

  // Area Cards
  cardWrapper: {
    marginBottom: 20,
  },
  areaCard: {
    borderRadius: 20,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: colors.borderAccent,
    shadowColor: colors.primaryLight,
    shadowOffset: {width: 0, height: 8},
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
  areaCardSelected: {
    borderColor: '#FFD700',
    borderWidth: 3,
    shadowColor: '#FFD700',
    shadowOpacity: 0.6,
  },
  cardBackground: {
    width: '100%',
    minHeight: 280,
  },
  cardBackgroundImage: {
    borderRadius: 18,
  },
  cardOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  lockedOverlay: {
    backgroundColor: 'rgba(0, 0, 0, 0.75)',
  },

  // Lock Icon
  lockContainer: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    transform: [{translateX: -75}, {translateY: -50}],
    alignItems: 'center',
    zIndex: 10,
  },
  lockIcon: {
    width: 60,
    height: 70,
    marginBottom: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  lockBody: {
    width: 40,
    height: 35,
    backgroundColor: 'rgba(0, 212, 255, 0.3)',
    borderRadius: 8,
    borderWidth: 3,
    borderColor: colors.primaryLight,
    position: 'absolute',
    bottom: 0,
  },
  lockShackle: {
    width: 30,
    height: 30,
    borderWidth: 4,
    borderColor: colors.primaryLight,
    borderRadius: 15,
    borderBottomWidth: 0,
    position: 'absolute',
    top: 10,
    backgroundColor: 'transparent',
  },
  lockText: {
    fontSize: 16,
    fontWeight: '800',
    color: colors.primaryLight,
    letterSpacing: 1,
    textShadowColor: 'rgba(0, 0, 0, 0.9)',
    textShadowOffset: {width: 2, height: 2},
    textShadowRadius: 4,
  },

  // Card Content
  cardContent: {
    padding: 20,
  },
  cardHeader: {
    marginBottom: 12,
  },
  titleContainer: {
    flexDirection: 'column',
    gap: 8,
  },
  areaName: {
    fontSize: 26,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: 1.5,
    textShadowColor: 'rgba(0, 0, 0, 0.9)',
    textShadowOffset: {width: 2, height: 2},
    textShadowRadius: 6,
  },
  difficultyBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1.5,
    gap: 6,
  },
  difficultyDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  difficultyText: {
    fontSize: 13,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  areaDescription: {
    fontSize: 15,
    color: '#E0F7FF',
    lineHeight: 22,
    marginBottom: 16,
    fontStyle: 'italic',
    letterSpacing: 0.5,
    textShadowColor: 'rgba(0, 0, 0, 0.9)',
    textShadowOffset: {width: 1, height: 1},
    textShadowRadius: 4,
  },

  // Rare Fish Section
  rareFishContainer: {
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    borderRadius: 12,
    padding: 15,
    borderWidth: 1,
    borderColor: 'rgba(255, 215, 0, 0.3)',
    marginBottom: 16,
  },
  rareFishHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
    gap: 8,
  },
  starIcon: {
    width: 20,
    height: 20,
    position: 'relative',
  },
  starPoint: {
    width: 0,
    height: 0,
    backgroundColor: 'transparent',
    borderStyle: 'solid',
    borderLeftWidth: 8,
    borderRightWidth: 8,
    borderBottomWidth: 14,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderBottomColor: '#FFD700',
    position: 'absolute',
    top: 0,
    left: 2,
  },
  starPoint2: {
    transform: [{rotate: '180deg'}],
    top: 6,
  },
  rareFishLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFD700',
    letterSpacing: 0.5,
  },
  fishList: {
    gap: 8,
  },
  fishTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  fishDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#FFD700',
  },
  fishName: {
    fontSize: 14,
    color: '#E0F7FF',
    fontWeight: '600',
    letterSpacing: 0.3,
  },

  // Select Button
  selectButtonContainer: {
    marginTop: 8,
  },
  selectButton: {
    backgroundColor: 'rgba(0, 168, 204, 0.9)',
    borderRadius: 12,
    paddingVertical: 16,
    paddingHorizontal: 24,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    borderWidth: 2,
    borderColor: 'rgba(0, 212, 255, 0.6)',
    shadowColor: colors.primaryLight,
    shadowOffset: {width: 0, height: 4},
    shadowOpacity: 0.4,
    shadowRadius: 8,
  },
  selectButtonActive: {
    backgroundColor: 'rgba(255, 215, 0, 0.9)',
    borderColor: '#FFD700',
    shadowColor: '#FFD700',
  },
  selectButtonText: {
    fontSize: 18,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 1,
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: {width: 1, height: 1},
    textShadowRadius: 3,
    transform: [{translateX: 5}],
  },
  selectButtonTextActive: {
    color: '#0D2841',
  },
  arrowRight: {
    width: 20,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  arrowRightShape: {
    width: 0,
    height: 0,
    backgroundColor: 'transparent',
    borderStyle: 'solid',
    borderLeftWidth: 10,
    borderTopWidth: 6,
    borderBottomWidth: 6,
    borderLeftColor: '#FFFFFF',
    borderTopColor: 'transparent',
    borderBottomColor: 'transparent',
  },

  bottomSpacing: {
    height: 20,
  },
});

export default SelectAreaScreen;