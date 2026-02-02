// src/screens/FishingScreen.js
// UPDATED: Added keep awake to prevent screen sleep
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
  Alert,
  AppState,
  ActivityIndicator,
  Modal,
  Image,
  BackHandler,
  TouchableWithoutFeedback,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import KeepAwake from '@sayem314/react-native-keep-awake';
import {
  FISH_DATABASE,
  MYTHICAL_FISH,
  calculateRarityRates,
  MUTATION_CHANCE,
} from '../data/fishDataStructure';
import {catchFish} from '../services/fishService';
import {useThemedStyles} from '../hooks/useThemedStyles';
import {useTheme} from '../context/ThemeContext';
import soundService from '../services/soundService';
import musicService from '../services/musicService';

const {width, height} = Dimensions.get('window');

const FishingScreen = ({route, navigation}) => {
  const {theme} = useTheme();
  const {colors} = theme;
  const styles = useThemedStyles(createStyles);
  const {area} = route.params;
  const [timer, setTimer] = useState(0);
  const [caughtFish, setCaughtFish] = useState([]);
  const [isActive, setIsActive] = useState(true);
  const [isEnding, setIsEnding] = useState(false);
  const [showEndModal, setShowEndModal] = useState(false);
  const [showEndGif, setShowEndGif] = useState(false);
  const [gifKey, setGifKey] = useState(0);
  const [isIdle, setIsIdle] = useState(false);
  
  const timerRef = useRef(null);
  const fishingIntervalRef = useRef(null);
  const sessionStartTime = useRef(Date.now());
  const appState = useRef(AppState.currentState);
  const isMounted = useRef(true);
  const hasExitedToBackground = useRef(false);
  const idleTimerRef = useRef(null);

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const modalAnim = useRef(new Animated.Value(0)).current;
  const gifOpacity = useRef(new Animated.Value(0)).current;
  const contentOpacity = useRef(new Animated.Value(1)).current;
  const backgroundBrightness = useRef(new Animated.Value(0.5)).current;

  // Get area data
  const getAreaData = () => {
    const areaMap = {
      'Whisperwind Grove': 'whisperwindGrove',
      'Sunken Grotto': 'sunkenGrotto',
      "Dragon's Tooth Shoals": 'dragonsToothShoals',
      'Celestial Abyss': 'celestialAbyss',
    };
    
    const areaId = areaMap[area.name];
    return FISH_DATABASE.areas[areaId];
  };

  // Reset idle timer on any touch
  const resetIdleTimer = () => {
    if (idleTimerRef.current) {
      clearTimeout(idleTimerRef.current);
    }

    if (isIdle) {
      setIsIdle(false);
      Animated.parallel([
        Animated.timing(contentOpacity, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.timing(backgroundBrightness, {
          toValue: 0.5,
          duration: 300,
          useNativeDriver: false,
        }),
      ]).start();
    }

    idleTimerRef.current = setTimeout(() => {
      setIsIdle(true);
      Animated.parallel([
        Animated.timing(contentOpacity, {
          toValue: 0.3,
          duration: 500,
          useNativeDriver: true,
        }),
        Animated.timing(backgroundBrightness, {
          toValue: 0.8,
          duration: 500,
          useNativeDriver: false,
        }),
      ]).start();
    }, 5000);
  };

  const stopIdleTimer = () => {
    if (idleTimerRef.current) {
      clearTimeout(idleTimerRef.current);
      idleTimerRef.current = null;
    }
  };

  const wakeUpIfIdle = () => {
    if (isIdle) {
      setIsIdle(false);
      Animated.parallel([
        Animated.timing(contentOpacity, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.timing(backgroundBrightness, {
          toValue: 0.5,
          duration: 300,
          useNativeDriver: false,
        }),
      ]).start();
      return true;
    }
    return false;
  };

  useEffect(() => {
    isMounted.current = true;
    
    // Initialize and play music
    const initAndPlayMusic = async () => {
      try {
        console.log('=== FISHING SCREEN MOUNTED ===');
        console.log('Area:', area.name);
        
        // Initialize music service (will skip if already initialized)
        await musicService.initializeMusicService();
        
        // Wait a bit for music to be fully loaded
        await new Promise(resolve => setTimeout(resolve, 500));
        
        // Now play music for this area
        console.log('Attempting to play music...');
        musicService.playMusicForArea(area.name);
        
      } catch (error) {
        console.error('Error initializing/playing music:', error);
      }
    };
    
    initAndPlayMusic();
    startFishingSession();
    startAnimations();
    resetIdleTimer();

    const subscription = AppState.addEventListener('change', handleAppStateChange);

    const backHandler = BackHandler.addEventListener('hardwareBackPress', () => {
      setShowEndModal(true);
      return true;
    });

    return () => {
      isMounted.current = false;
      subscription.remove();
      backHandler.remove();
      cleanupSession();
      
      // Stop music when leaving fishing screen
      console.log('=== FISHING SCREEN UNMOUNTED ===');
      musicService.stopMusic();
      
      if (idleTimerRef.current) {
        clearTimeout(idleTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (showEndModal) {
      stopIdleTimer();
      Animated.spring(modalAnim, {
        toValue: 1,
        tension: 50,
        friction: 7,
        useNativeDriver: true,
      }).start();
    } else {
      modalAnim.setValue(0);
    }
  }, [showEndModal]);

  const handleAppStateChange = async (nextAppState) => {
    // UPDATED: Only treat actual background/inactive as exit, not just screen lock
    if (appState.current.match(/active/) && nextAppState.match(/background/)) {
      console.log('App going to background - marking session as interrupted');
      hasExitedToBackground.current = true;
      
      // Pause music when going to background
      musicService.pauseMusic();
      
      await AsyncStorage.setItem('fishingSessionInterrupted', 'true');
      await clearFishingSession();
      cleanupSession();
      
      if (isMounted.current && navigation) {
        navigation.replace('Home');
      }
    } else if (nextAppState === 'active' && appState.current !== 'active') {
      // Resume music when coming back to foreground
      musicService.resumeMusic();
    }
    appState.current = nextAppState;
  };

  const startAnimations = () => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 800,
      useNativeDriver: true,
    }).start();
  };

  const startFishingSession = async () => {
    const existingSession = await loadFishingSession();
    if (existingSession) {
      setTimer(existingSession.timer);
      setCaughtFish(existingSession.caughtFish);
      sessionStartTime.current = existingSession.startTime;
    }

    timerRef.current = setInterval(() => {
      setTimer((prev) => prev + 1);
    }, 1000);

    startFishingInterval();
  };

  const startFishingInterval = () => {
    fishingIntervalRef.current = setInterval(() => {
      attemptCatchFish();
    }, 5000);
  };

  const attemptCatchFish = () => {
    const areaData = getAreaData();
    if (!areaData) return;

    const rates = calculateRarityRates(timer);
    
    console.log(`🎣 Fishing at ${timer}s with rates:`, {
      common: `${(rates.common * 100).toFixed(1)}%`,
      uncommon: `${(rates.uncommon * 100).toFixed(1)}%`,
      rare: `${(rates.rare * 100).toFixed(1)}%`,
      epic: `${(rates.epic * 100).toFixed(1)}%`,
      legendary: `${(rates.legendary * 100).toFixed(1)}%`,
      mythical: `${(rates.mythical * 100).toFixed(1)}%`,
    });

    const randomValue = Math.random();
    let cumulativeRate = 0;
    let selectedRarity = null;

    const rarities = ['common', 'uncommon', 'rare', 'epic', 'legendary', 'mythical'];
    
    for (const rarity of rarities) {
      cumulativeRate += rates[rarity];
      if (randomValue <= cumulativeRate) {
        selectedRarity = rarity;
        break;
      }
    }

    if (!selectedRarity) {
      console.log('No rarity selected (should not happen)');
      return;
    }

    console.log(`✨ Selected rarity: ${selectedRarity}`);

    let fishPool = [];

    if (selectedRarity === 'mythical') {
      fishPool = MYTHICAL_FISH.filter(fish => !fish.isMutation);
    } else {
      if (areaData.fish[selectedRarity]) {
        fishPool = areaData.fish[selectedRarity].filter(fish => !fish.isMutation);
      }
    }

    if (fishPool.length === 0) {
      console.log(`No fish available for rarity: ${selectedRarity}`);
      return;
    }

    const randomFishIndex = Math.floor(Math.random() * fishPool.length);
    let selectedFish = fishPool[randomFishIndex];

    if (selectedFish.mutation) {
      const mutationRoll = Math.random();
      if (mutationRoll < MUTATION_CHANCE) {
        const mutationId = selectedFish.id + '_mutation';
        let mutationFish = null;

        if (selectedRarity === 'mythical') {
          mutationFish = MYTHICAL_FISH.find(f => f.id === mutationId);
        } else if (areaData.fish[selectedRarity]) {
          mutationFish = areaData.fish[selectedRarity].find(f => f.id === mutationId);
        }

        if (mutationFish) {
          selectedFish = mutationFish;
          console.log(`💎 MUTATION! Caught: ${mutationFish.name}`);
        }
      }
    }

    const caughtFishData = {
      ...selectedFish,
      caughtAt: Date.now(),
    };
    
    setCaughtFish(prev => [...prev, caughtFishData]);
    
    catchFish(selectedFish.id).catch(err => {
      console.error('Error saving caught fish to Firebase:', err);
    });

    console.log(`🎣 Caught: ${selectedFish.name} (${selectedFish.rarity}) at ${timer}s`);
  };

  const saveFishingSession = async () => {
    try {
      const session = {
        areaName: area.name,
        timer,
        caughtFish,
        startTime: sessionStartTime.current,
      };
      await AsyncStorage.setItem('activeFishingSession', JSON.stringify(session));
    } catch (error) {
      console.error('Error saving fishing session:', error);
    }
  };

  const loadFishingSession = async () => {
    try {
      const session = await AsyncStorage.getItem('activeFishingSession');
      if (session) {
        return JSON.parse(session);
      }
      return null;
    } catch (error) {
      console.error('Error loading fishing session:', error);
      return null;
    }
  };

  const clearFishingSession = async () => {
    try {
      await AsyncStorage.removeItem('activeFishingSession');
    } catch (error) {
      console.error('Error clearing fishing session:', error);
    }
  };

  const cleanupSession = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (fishingIntervalRef.current) {
      clearInterval(fishingIntervalRef.current);
      fishingIntervalRef.current = null;
    }
  };

  const handleEndFishing = () => {
    if (isEnding || !isMounted.current) {
      return;
    }
    
    if (wakeUpIfIdle()) {
      resetIdleTimer();
      return;
    }
    
    soundService.playButton();
    stopIdleTimer();
    setShowEndModal(true);
  };

  const handleCancelEnd = () => {
    soundService.playButton();
    setShowEndModal(false);
    resetIdleTimer();
  };

  const handleConfirmEnd = () => {
    soundService.playButton();
    soundService.playFishingRodRealEnd();
    setShowEndModal(false);
    stopIdleTimer();
    setShowEndGif(true);
    setGifKey(prev => prev + 1);
    
    Animated.timing(gifOpacity, {
      toValue: 1,
      duration: 300,
      useNativeDriver: true,
    }).start();
    
    setTimeout(() => {
      endFishingSession();
    }, 4000);
  };

  const endFishingSession = async () => {
    if (isEnding || !isMounted.current) {
      return;
    }
    
    setIsEnding(true);
    
    try {
      setIsActive(false);
      cleanupSession();
      
      // Stop music before navigating away
      musicService.stopMusic();
      
      await clearFishingSession();
      
      const resultsData = {
        timer: timer,
        caughtFish: [...caughtFish],
        areaName: area.name,
      };
      
      if (navigation?.replace) {
        navigation.replace('FishingResults', resultsData);
      } else if (navigation?.navigate) {
        navigation.navigate('FishingResults', resultsData);
      }
      
    } catch (error) {
      console.error('Error ending fishing session:', error);
      
      if (isMounted.current) {
        setIsEnding(false);
        
        Alert.alert(
          'Error', 
          `Gagal mengakhiri sesi: ${error.message}`,
          [{ text: 'OK' }]
        );
      }
    }
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const getBackgroundImage = () => {
    const backgroundMap = {
      'Whisperwind Grove': require('../../assets/image/whisperwindgrove.png'),
      'Sunken Grotto': require('../../assets/image/sunkengrotto.png'),
      "Dragon's Tooth Shoals": require('../../assets/image/dragonstoothshoals.png'),
      'Celestial Abyss': require('../../assets/image/celestialabyss.png'),
    };
    return backgroundMap[area.name];
  };

  const modalScale = modalAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.8, 1],
  });

  const modalOpacity = modalAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 1],
  });

  const overlayOpacity = backgroundBrightness.interpolate({
    inputRange: [0.5, 0.8],
    outputRange: [0.5, 0.2],
  });

  return (
    <TouchableWithoutFeedback onPress={resetIdleTimer}>
      <SafeAreaView style={styles.container}>
        {/* ADD THIS: Keep screen awake during fishing */}
        <KeepAwake />
        
        <ImageBackground
          source={getBackgroundImage()}
          style={styles.backgroundImage}
          resizeMode="cover">
          <Animated.View style={[styles.overlay, {opacity: overlayOpacity}]} />

          <Animated.View
            style={[
              styles.content,
              {
                opacity: Animated.multiply(fadeAnim, contentOpacity),
              },
            ]}>
            <View style={styles.header}>
              <Text style={styles.headerTitle}>Now Fishing</Text>
              <Text style={styles.headerSubtitle}>{area.name}</Text>
            </View>

            <View style={styles.rodContainer}>
              {!showEndGif ? (
                <Image
                  key="fishing-active"
                  source={require('../../assets/fishingrodfish.png')}
                  style={styles.fishingRodImage}
                  resizeMode="contain"
                />
              ) : (
                <Animated.Image
                  key={`fishing-end-${gifKey}`}
                  source={require('../../assets/fishingrodend.gif')}
                  style={[styles.fishingRodImage, {opacity: gifOpacity}]}
                  resizeMode="contain"
                />
              )}
            </View>

            <View style={styles.timerContainer}>
              <Text style={styles.timerLabel}>Focus Time</Text>
              <Text style={styles.timerText}>{formatTime(timer)}</Text>
            </View>

            <View style={styles.warningContainer}>
              <Text style={styles.warningText}>
                Don't exit the app or you'll{'\n'}lose your fishing results
              </Text>
            </View>

            <Pressable
              style={[
                styles.endButton, 
                isEnding && styles.endButtonDisabled
              ]}
              onPress={handleEndFishing}
              disabled={isEnding}
              android_disableSound={true}>
              {isEnding ? (
                <View style={styles.endButtonContent}>
                  <ActivityIndicator color="#FFF" size="small" />
                  <Text style={[styles.endButtonText, {marginLeft: 10}]}>Ending...</Text>
                </View>
              ) : (
                <Text style={styles.endButtonText}>End Fishing</Text>
              )}
            </Pressable>
          </Animated.View>

          <Modal
            visible={showEndModal}
            transparent={true}
            animationType="fade"
            onRequestClose={handleCancelEnd}>
            <View style={styles.modalOverlay}>
              <Animated.View 
                style={[
                  styles.modalContainer,
                  {
                    opacity: modalOpacity,
                    transform: [{scale: modalScale}],
                  },
                ]}>
                <View style={styles.modalIconContainer}>
                  <View style={styles.modalIcon}>
                    <Text style={styles.modalIconText}>🎣</Text>
                  </View>
                </View>

                <Text style={styles.modalTitle}>End Fishing?</Text>
                <Text style={styles.modalMessage}>
                  Are you sure you want to end{'\n'}this fishing session?
                </Text>

                <View style={styles.modalStatsContainer}>
                  <View style={styles.modalStatItem}>
                    <Text style={styles.modalStatLabel}>Focus Time</Text>
                    <Text style={styles.modalStatValue}>{formatTime(timer)}</Text>
                  </View>
                </View>

                <View style={styles.modalButtons}>
                  <Pressable
                    style={styles.modalButtonCancel}
                    onPress={handleCancelEnd}
                    android_disableSound={true}>
                    <Text style={styles.modalButtonCancelText}>Keep Fishing</Text>
                  </Pressable>

                 <Pressable
                  style={styles.modalButtonConfirm}
                  onPress={handleConfirmEnd}
                  android_disableSound={true}>
                  <Text style={styles.modalButtonConfirmText}>End Session</Text>
                </Pressable>
                </View>
              </Animated.View>
            </View>
          </Modal>
        </ImageBackground>
      </SafeAreaView>
    </TouchableWithoutFeedback>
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
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 40,
    paddingHorizontal: 20,
  },
  header: {
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 32,
    fontWeight: '900',
    color: colors.textPrimary,
    letterSpacing: 2,
    textShadowColor: 'rgba(0, 0, 0, 0.9)',
    textShadowOffset: {width: 2, height: 2},
    textShadowRadius: 6,
    fontFamily: 'sans-serif-condensed',
  },
  headerSubtitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.textSecondary,
    marginTop: 8,
    letterSpacing: 1,
  },
  rodContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
    height: '100%',
  },
  fishingRodImage: {
    width: width,
    height: height * 0.6,
    maxWidth: '100%',
  },
  timerContainer: {
    backgroundColor: colors.cardBg,
    paddingHorizontal: 50,
    paddingVertical: 20,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: colors.borderAccent,
    alignItems: 'center',
    marginBottom: 15,
    shadowColor: colors.primaryLight,
    shadowOffset: {width: 0, height: 4},
    shadowOpacity: 0.4,
    shadowRadius: 10,
    elevation: 8,
  },
  timerLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textSecondary,
    marginBottom: 8,
    letterSpacing: 1.5,
    textTransform: 'uppercase',
  },
  timerText: {
    fontSize: 48,
    fontWeight: '900',
    color: colors.primaryLight,
    letterSpacing: 3,
    fontFamily: 'monospace',
    textShadowColor: 'rgba(0, 212, 255, 0.5)',
    textShadowOffset: {width: 0, height: 0},
    textShadowRadius: 10,
  },
  warningContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderRadius: 12,
    gap: 12,
    maxWidth: '90%',
    marginBottom: 10,
  },
  warningText: {
    fontSize: 13,
    color: '#333',
    textAlign: 'center',
    lineHeight: 18,
    fontWeight: '600',
    flex: 1,
  },
  endButton: {
    backgroundColor: 'rgba(255, 59, 48, 0.9)',
    paddingHorizontal: 40,
    paddingVertical: 18,
    borderRadius: 16,
    shadowColor: '#FF3B30',
    shadowOffset: {width: 0, height: 4},
    shadowOpacity: 0.5,
    shadowRadius: 8,
    elevation: 8,
    minWidth: 250,
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  endButtonDisabled: {
    opacity: 0.6,
    backgroundColor: 'rgba(150, 150, 150, 0.9)',
  },
  endButtonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  endButtonText: {
    fontSize: 18,
    fontWeight: '800',
    color: '#FFF',
    letterSpacing: 1,
    textAlign: 'center',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.85)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  modalContainer: {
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
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(0, 168, 204, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: 'rgba(0, 168, 204, 0.3)',
  },
  modalIconText: {
    fontSize: 40,
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: '900',
    color: '#1A1A1A',
    marginBottom: 12,
    letterSpacing: 0.5,
    textAlign: 'center',
  },
  modalMessage: {
    fontSize: 15,
    color: '#666',
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 25,
    paddingHorizontal: 10,
  },
  modalStatsContainer: {
    width: '100%',
    backgroundColor: 'rgba(0, 168, 204, 0.08)',
    borderRadius: 16,
    padding: 18,
    marginBottom: 25,
    borderWidth: 1,
    borderColor: 'rgba(0, 168, 204, 0.2)',
  },
  modalStatItem: {
    alignItems: 'center',
  },
  modalStatLabel: {
    fontSize: 12,
    color: '#888',
    fontWeight: '600',
    marginBottom: 6,
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  modalStatValue: {
    fontSize: 28,
    fontWeight: '900',
    color: '#00A8CC',
    letterSpacing: 1,
    fontFamily: 'monospace',
  },
  modalButtons: {
    width: '100%',
    gap: 12,
  },
  modalButtonCancel: {
    backgroundColor: '#F5F5F5',
    paddingVertical: 16,
    borderRadius: 14,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#E0E0E0',
  },
  modalButtonCancelText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#666',
    letterSpacing: 0.5,
  },
  modalButtonConfirm: {
    backgroundColor: '#FF3B30',
    paddingVertical: 16,
    borderRadius: 14,
    alignItems: 'center',
    shadowColor: '#FF3B30',
    shadowOffset: {width: 0, height: 4},
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  modalButtonConfirmText: {
    fontSize: 16,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 0.5,
  },
});

export default FishingScreen;