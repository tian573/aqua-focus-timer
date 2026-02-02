// src/screens/HomeScreen.js
import React, {useState, useEffect, useRef} from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  SafeAreaView,
  Alert,
  ImageBackground,
  Image,
  Animated,
  Dimensions,
  ScrollView,
  Platform, 
  KeyboardAvoidingView,
  Modal,
} from 'react-native';
import auth from '@react-native-firebase/auth';
import firestore from '@react-native-firebase/firestore';

import {GoogleSignin} from '@react-native-google-signin/google-signin';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useIsFocused, useFocusEffect } from '@react-navigation/native';
import {ensureAllFishExist} from '../services/fishService';
import {
  subscribeToUserStats,
  getLevelTitle,
  formatFocusTime,
  getRequiredExpForLevel,
} from '../services/userStatsService';
import {syncMissingFish, syncMutationFish} from '../services/fishService'; 
import {subscribeToFavoriteFish} from '../services/favoriteFishService';
// REMOVED: import {updateMythicalFishAreaId} from '../services/fixMythicalFishMigration';
import {deployMythicalFishOnly} from '../services/deployMythicalFish';
import MiniAquarium from '../components/MiniAquarium';
import {useThemedStyles} from '../hooks/useThemedStyles';
import soundService from '../services/soundService';

const {width, height} = Dimensions.get('window');

const HomeScreen = ({navigation}) => {
  const user = auth().currentUser;
  const isFocused = useIsFocused();
  
  const [remountKey, setRemountKey] = useState(Date.now());

  useEffect(() => {
    if (isFocused) {
      setRemountKey(Date.now());
      
      // Reset and play animations
      fadeAnim.setValue(0);
      slideAnim.setValue(30);
      Animated.parallel([
        Animated.timing(fadeAnim, { toValue: 1, duration: 800, useNativeDriver: true }),
        Animated.timing(slideAnim, { toValue: 0, duration: 800, useNativeDriver: true }),
      ]).start();
    }
  }, [isFocused]);
  
  const [stats, setStats] = useState({
    level: 0,
    experience: 0,
    todayFocusTime: 0,
    todayFishCaught: 0,
    longestFocusSession: 0,
  });
 
  const [favoriteFish, setFavoriteFish] = useState([]);
  const [showExitWarningModal, setShowExitWarningModal] = useState(false);

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;
  const exitWarningAnim = useRef(new Animated.Value(0)).current;

  const styles = useThemedStyles(createStyles);

  const getUserName = () => {
    if (user?.displayName) {
      return user.displayName.split(' ')[0];
    } else if (user?.email) {
      return user.email.split('@')[0];
    }
    return 'User';
  };

  // Force remount when screen comes into focus
  useFocusEffect(
    React.useCallback(() => {
      console.log('HomeScreen focused, forcing remount');
      setRemountKey(prev => prev + 1);
      
      // Reset animations
      fadeAnim.setValue(0);
      slideAnim.setValue(30);
      
      // Restart animations
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 800,
          useNativeDriver: true,
        }),
        Animated.timing(slideAnim, {
          toValue: 0,
          duration: 800,
          useNativeDriver: true,
        }),
      ]).start();
      
      return () => {
        // Cleanup if needed
      };
    }, [])
  );

  useEffect(() => {
    soundService.reloadSounds(); 
    
    const unsubscribeStats = subscribeToUserStats(updatedStats => {
      if (updatedStats) {
        setStats(updatedStats);
      }
    });

    const unsubscribeFavorites = subscribeToFavoriteFish(updatedFavorites => {
      console.log('Favorite fish updated in HomeScreen:', updatedFavorites);
      setFavoriteFish(updatedFavorites);
    });

    checkForInterruptedSession();

    // SIMPLIFIED: Just ensure all fish exist (including mythical)
    // This will automatically sync any missing fish from Firebase
    const syncFish = async () => {
      try {
        if (!user) return;
        
        console.log('🔄 Syncing fish collection...');
        const addedCount = await ensureAllFishExist();
        
        if (addedCount > 0) {
          console.log(`✅ Added ${addedCount} new fish to collection`);
        } else {
          console.log('✅ Fish collection is up to date');
        }
      } catch (error) {
        console.error('❌ Error syncing fish:', error);
      }
    };

    syncFish();

    return () => {
      unsubscribeStats();
      unsubscribeFavorites();
    };
  }, []);

  useEffect(() => {
    if (showExitWarningModal) {
      soundService.playFail();
      Animated.spring(exitWarningAnim, {
        toValue: 1,
        tension: 50,
        friction: 7,
        useNativeDriver: true,
      }).start();
    } else {
      exitWarningAnim.setValue(0);
    }
  }, [showExitWarningModal]);

  const checkForInterruptedSession = async () => {
    try {
      const wasInterrupted = await AsyncStorage.getItem('fishingSessionInterrupted');
      if (wasInterrupted === 'true') {
        await AsyncStorage.removeItem('fishingSessionInterrupted');
        setShowExitWarningModal(true);
      }
    } catch (error) {
      console.error('Error checking interrupted session:', error);
    }
  };

  const handleExitWarningClose = () => {
    soundService.playButton();
    setShowExitWarningModal(false);
  };

  const handleSettings = () => {
    soundService.playButton();
    navigation.navigate('Settings');
  };

  const handleDeployMythical = async () => {
    try {
      soundService.playButton();
      console.log('🚀 Deploying mythical fish...');
      
      const result = await deployMythicalFishOnly();
      
      if (result.success) {
        Alert.alert('Success!', result.message + '\n\nNow syncing to your collection...');
        
        // After deploying to fishDatabase, sync to user collection
        await ensureAllFishExist();
        
        Alert.alert('Complete!', 'Mythical fish have been added! Check your Aquarium.');
      } else {
        Alert.alert('Error', result.message);
      }
    } catch (error) {
      console.error('Deployment error:', error);
      Alert.alert('Error', error.message);
    }
  };

  const levelTitle = getLevelTitle(stats.level);
  const formattedFocusTime = formatFocusTime(stats.todayFocusTime || 0);
  const requiredExp = getRequiredExpForLevel(stats.level + 1);
  const progressPercent = requiredExp > 0 ? (stats.experience / requiredExp) * 100 : 0;
  const safeProgress = Math.min(progressPercent, 100);
  
  const longestFocus = stats.longestFocusSession ?? 0;
  const formattedLongestFocus = formatFocusTime(longestFocus);

  const exitWarningScale = exitWarningAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.8, 1],
  });

  const exitWarningOpacity = exitWarningAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 1],
  });

  return (
    <View style={styles.container}>
      
      {/* 1. BACKGROUND LAYER: Separated and Keyed */}
      {/* The 'key' prop forces Android to reload this image file from disk every time you focus */}
      <Image
        key={`bg-${remountKey}`} 
        source={require('../../assets/image/backgroundv2.png')}
        style={[StyleSheet.absoluteFill, { width: width, height: height }]}
        resizeMode="cover"
        fadeDuration={0} // Disable internal fade to make reload instant
      />
      
      {/* 2. OVERLAY LAYER */}
      <View style={[StyleSheet.absoluteFill, styles.overlay]} />

      {/* 3. CONTENT LAYER */}
      <SafeAreaView style={{ flex: 1, backgroundColor: 'transparent' }}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={{ flex: 1 }}
        >
          <ScrollView 
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
            // CRITICAL: Tells Android "Don't hide things that are off-screen"
            // This uses more memory but prevents the "disappearing" bug.
            removeClippedSubviews={false} 
            overScrollMode="never"
          >
            <Animated.View
              style={[
                styles.content,
                {
                  opacity: fadeAnim,
                  transform: [{translateY: slideAnim}],
                },
              ]}>
              
              {/* --- HEADER --- */}
              <View style={styles.headerCard}>
                <Text style={styles.appTitle}>Aqua Focus</Text>
                <Text style={styles.welcomeText}>Welcome, {getUserName()}!</Text>
                <View style={styles.levelContainer}>
                  <Text style={styles.levelText}>Level {stats.level} - {levelTitle}</Text>
                </View>
                <View style={styles.progressBarContainer}>
                  <Text style={styles.nextLevelText}>Next: {stats.experience} / {requiredExp} XP</Text>
                  <View style={styles.progressBarBg}>
                    <View style={[styles.progressBarFill, {width: `${safeProgress}%`}]} />
                  </View>
                </View>
              </View>

              {/* --- STATS GRID --- */}
              <View style={styles.statsGrid}>
                {/* (Keep your stat cards exactly as they were) */}
                 <View style={styles.statCard}>
                    <View style={styles.statIconContainer}>
                      <View style={styles.clockIcon}>
                        <View style={styles.clockCircle} />
                        <View style={styles.clockHand} />
                      </View>
                    </View>
                    <Text style={styles.statValue}>{formattedFocusTime}</Text>
                    <Text style={styles.statLabel}>Today</Text>
                  </View>
                  {/* ... other stat cards ... */}
                  <View style={styles.statCard}>
                    <View style={styles.statIconContainer}>
                      <View style={styles.fishIconStat}>
                        <View style={styles.fishBodyStat} />
                        <View style={styles.fishTailStat} />
                        <View style={styles.fishEyeStat} />
                      </View>
                    </View>
                    <Text style={styles.statValue}>{stats.todayFishCaught}</Text>
                    <Text style={styles.statLabel}>Fish Today</Text>
                  </View>
                  <View style={styles.statCard}>
                    <View style={styles.statIconContainer}>
                      <View style={styles.trophyIcon}>
                        <View style={styles.trophyCup} />
                        <View style={styles.trophyBase} />
                        <View style={styles.trophyHandle1} />
                        <View style={styles.trophyHandle2} />
                      </View>
                    </View>
                    <Text style={styles.statValue}>{formattedLongestFocus}</Text>
                    <Text style={styles.statLabel}>Best Focus</Text>
                  </View>
              </View>

              {/* --- MINI AQUARIUM --- */}
              <View style={styles.aquariumCard}>
                <Text style={styles.aquariumTitle}>Mini Aquarium</Text>
                {/* NUCLEAR FIX FOR MINI AQUARIUM */}
                <View style={styles.aquariumContainer}>
                   <Image
                      key={`mini-bg-${remountKey}`} // Forces this specific image to reload too
                      source={require('../../assets/image/miniAquarium.png')}
                      style={[StyleSheet.absoluteFill, { width: '100%', height: '100%' }]}
                      resizeMode="cover"
                    />
                    <View style={styles.aquariumOverlay} />
                    <MiniAquarium favoriteFish={favoriteFish} />
                </View>
              </View>

              {/* --- BUTTONS --- */}
              <View style={styles.actionButtonsContainer}>
                 {/* (Keep your buttons code exactly as it was) */}
                  <Pressable
                    style={styles.primaryActionButton}
                    onPress={() => {
                      soundService.playButton();
                      navigation.navigate('SelectArea');
                    }}
                    activeOpacity={0.8}
                    android_disableSound={true}>
                    <View style={styles.actionButtonContent}>
                      <View style={styles.fishingRodIconButton}>
                        <View style={styles.rodShaft} />
                        <View style={styles.rodLine} />
                        <View style={styles.rodHook} />
                      </View>
                      <View style={styles.actionTextContainer}>
                        <Text style={styles.actionButtonTitle}>Start</Text>
                        <Text style={styles.actionButtonTitle}>Fishing</Text>
                      </View>
                    </View>
                  </Pressable>

                  <Pressable
                    onPress={() => {
                      soundService.playButton();
                      navigation.navigate('Aquarium');
                    }}
                    style={({pressed}) => [
                      styles.secondaryActionButton,
                      pressed && {opacity: 0.8}
                    ]}
                    android_disableSound={true}>
                    <View style={styles.actionButtonContent}>
                      <View style={styles.aquariumIconButton}>
                        <View style={styles.aquariumIconRect} />
                        <View style={styles.aquariumWave} />
                      </View>
                      <Text style={styles.secondaryActionButtonText}>Aquarium</Text>
                    </View>
                  </Pressable>
              </View>

              {/* --- SETTINGS BUTTON --- */}
              <Pressable
                style={styles.settingsButton}
                onPress={handleSettings}
                activeOpacity={0.8}
                android_disableSound={true}>
                <View style={styles.settingsIcon}>
                  <View style={styles.gearOuter}>
                    <View style={styles.gearTooth1} />
                    <View style={styles.gearTooth2} />
                    <View style={styles.gearTooth3} />
                    <View style={styles.gearTooth4} />
                  </View>
                  <View style={styles.gearInner} />
                </View>
                <Text style={styles.settingsButtonText}>Settings</Text>
              </Pressable>

            </Animated.View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>

      <Modal
        visible={showExitWarningModal}
        transparent={true}
        animationType="fade"
        onRequestClose={handleExitWarningClose}>
        <View style={styles.modalOverlay}>
           {/* (Keep your modal content) */}
            <Animated.View 
              style={[
                styles.exitWarningContainer,
                {
                  opacity: exitWarningOpacity,
                  transform: [{scale: exitWarningScale}],
                },
              ]}>
              <View style={styles.exitWarningIconContainer}>
                <View style={styles.exitWarningIcon}>
                  <Text style={styles.exitWarningIconText}>⚠️</Text>
                </View>
              </View>

              <Text style={styles.exitWarningTitle}>Session Not Saved</Text>
              <Text style={styles.exitWarningMessage}>
                You've just exited the app{'\n'}while fishing, so the fishing progress{'\n'}is not saved!
              </Text>

              <Pressable
                style={styles.exitWarningButton}
                onPress={handleExitWarningClose}
                activeOpacity={0.8}
                android_disableSound={true}>
                <Text style={styles.exitWarningButtonText}>Mengerti</Text>
              </Pressable>
            </Animated.View>
        </View>
      </Modal>
    </View>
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
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 30,
  },
  content: {
    flex: 1,
    padding: 20,
    paddingTop: 40,
  },

  // Header Card
  headerCard: {
    backgroundColor: colors.cardBg,
    borderRadius: 20,
    padding: 25,
    marginBottom: 20,
    borderWidth: 2,
    borderColor: colors.borderAccent,
    shadowColor: colors.primaryLight,
    shadowOffset: {width: 0, height: 6},
    shadowOpacity: 0.3,
    shadowRadius: 12,
  },
  appTitle: {
    fontSize: 32,
    fontWeight: '900',
    color: colors.textPrimary,
    textAlign: 'center',
    marginBottom: 10,
    letterSpacing: 4,
    textShadowColor: colors.primaryLight,
    textShadowOffset: {width: 0, height: 0},
    textShadowRadius: 15,
    fontFamily: 'sans-serif-condensed',
  },
  welcomeText: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.textSecondary,
    textAlign: 'center',
    marginBottom: 15,
    letterSpacing: 1,
    fontStyle: 'italic',
  },
  levelContainer: {
    backgroundColor: 'rgba(0, 212, 255, 0.2)',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 12,
    alignSelf: 'center',
    marginBottom: 15,
    borderWidth: 1,
    borderColor: colors.borderAccent,
  },
  levelText: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.textPrimary,
    letterSpacing: 1,
  },
  progressBarContainer: {
    marginTop: 5,
  },
  nextLevelText: {
    fontSize: 12,
    color: colors.textSecondary,
    marginBottom: 8,
    letterSpacing: 0.5,
  },
  progressBarBg: {
    height: 8,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    borderRadius: 4,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.borderAccent,
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: colors.progressBar,
    borderRadius: 4,
    shadowColor: colors.progressBar,
    shadowOffset: {width: 0, height: 0},
    shadowOpacity: 0.8,
    shadowRadius: 6,
  },

  // Stats Grid
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
    gap: 12,
  },
  statCard: {
    flex: 1,
    backgroundColor: colors.cardBgTransparent,
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: colors.borderAccent,
    shadowColor: colors.primaryLight,
    shadowOffset: {width: 0, height: 4},
    shadowOpacity: 0.2,
    shadowRadius: 8,
  },
  statIconContainer: {
    width: 40,
    height: 40,
    marginBottom: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  clockIcon: {
    width: 36,
    height: 36,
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
  fishIconStat: {
    width: 36,
    height: 24,
    position: 'relative',
  },
  fishBodyStat: {
    width: 24,
    height: 16,
    backgroundColor: '#FFD700',
    borderRadius: 12,
    position: 'absolute',
    left: 6,
    top: 4,
  },
  fishTailStat: {
    width: 0,
    height: 0,
    backgroundColor: 'transparent',
    borderStyle: 'solid',
    borderLeftWidth: 10,
    borderRightWidth: 0,
    borderBottomWidth: 8,
    borderTopWidth: 8,
    borderLeftColor: '#FFD700',
    borderRightColor: 'transparent',
    borderBottomColor: 'transparent',
    borderTopColor: 'transparent',
    position: 'absolute',
    right: 10,
    top: 4,
  },
  fishEyeStat: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#000',
    position: 'absolute',
    left: 20,
    top: 8,
  },
  trophyIcon: {
    width: 32,
    height: 36,
    position: 'relative',
    alignItems: 'center',
  },
  trophyCup: {
    width: 20,
    height: 18,
    backgroundColor: '#FFD700',
    borderTopLeftRadius: 8,
    borderTopRightRadius: 8,
    borderBottomLeftRadius: 4,
    borderBottomRightRadius: 4,
    position: 'absolute',
    top: 0,
    left: 6,
  },
  trophyBase: {
    width: 24,
    height: 8,
    backgroundColor: '#FFD700',
    borderRadius: 2,
    position: 'absolute',
    bottom: 0,
    left: 4,
  },
  trophyHandle1: {
    width: 6,
    height: 12,
    borderWidth: 2,
    borderColor: '#FFD700',
    borderRadius: 6,
    borderRightWidth: 0,
    position: 'absolute',
    left: 0,
    top: 4,
    backgroundColor: 'transparent',
  },
  trophyHandle2: {
    width: 6,
    height: 12,
    borderWidth: 2,
    borderColor: '#FFD700',
    borderRadius: 6,
    borderLeftWidth: 0,
    position: 'absolute',
    right: 0,
    top: 4,
    backgroundColor: 'transparent',
  },
  statValue: {
    fontSize: 20,
    fontWeight: '800',
    color: colors.textPrimary,
    marginBottom: 4,
    letterSpacing: 0.5,
  },
  statLabel: {
    fontSize: 11,
    color: colors.textSecondary,
    textAlign: 'center',
    letterSpacing: 0.3,
  },

  // Mini Aquarium
  aquariumCard: {
    backgroundColor: colors.cardBg,
    borderRadius: 20,
    padding: 20,
    marginBottom: 20,
    borderWidth: 2,
    borderColor: colors.borderAccent,
    shadowColor: colors.primaryLight,
    shadowOffset: {width: 0, height: 6},
    shadowOpacity: 0.3,
    shadowRadius: 12,
  },
  aquariumTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: colors.textPrimary,
    marginBottom: 15,
    textAlign: 'center',
    letterSpacing: 1.5,
    textShadowColor: 'rgba(0, 0, 0, 0.8)',
    textShadowOffset: {width: 1, height: 1},
    textShadowRadius: 4,
  },
  aquariumContainer: {
    borderRadius: 16,
    height: 180,
    borderWidth: 2,
    borderColor: colors.borderAccent,
    overflow: 'hidden',
    backgroundColor: '#1a4d6b',
    position: 'relative',
  },
  aquariumBackgroundImage: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    width: '100%',
    height: '100%',
  },
  aquariumOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: colors.aquariumOverlay,
  },

  actionButtonsContainer: {
    flexDirection: 'row',
    gap: 15,
    marginBottom: 20,
  },
  primaryActionButton: {
    flex: 1,
    backgroundColor: 'rgba(0, 168, 204, 0.9)',
    borderRadius: 16,
    padding: 20,
    borderWidth: 2,
    borderColor: colors.borderAccent,
    shadowColor: colors.primaryLight,
    shadowOffset: {width: 0, height: 6},
    shadowOpacity: 0.5,
    shadowRadius: 12,
    elevation: 8,
  },
  secondaryActionButton: {
    flex: 1,
    backgroundColor: colors.cardBgTransparent,
    borderRadius: 16,
    padding: 20,
    borderWidth: 2,
    borderColor: colors.borderAccent,
    shadowColor: colors.primaryLight,
    shadowOffset: {width: 0, height: 4},
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  actionButtonContent: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  actionTextContainer: {
    alignItems: 'center',
  },
  actionButtonTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 1,
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: {width: 1, height: 1},
    textShadowRadius: 3,
  },
  secondaryActionButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.primaryLight,
    letterSpacing: 1,
  },

  // Fishing Rod Icon for Button
  fishingRodIconButton: {
    width: 40,
    height: 40,
    position: 'relative',
  },
  rodShaft: {
    width: 4,
    height: 30,
    backgroundColor: '#1E5A8E',
    position: 'absolute',
    left: 15,
    top: 0,
    transform: [{rotate: '30deg'}],
    borderRadius: 2,
  },
  rodLine: {
    width: 1.5,
    height: 20,
    backgroundColor: '#E8E8E8',
    position: 'absolute',
    left: 24,
    top: 10,
  },
  rodHook: {
    width: 8,
    height: 8,
    borderWidth: 2,
    borderColor: '#C0C0C0',
    borderRadius: 4,
    borderTopColor: 'transparent',
    borderLeftColor: 'transparent',
    transform: [{rotate: '45deg'}],
    position: 'absolute',
    left: 21,
    top: 30,
  },

  // Aquarium Icon for Button
  aquariumIconButton: {
    width: 40,
    height: 36,
    position: 'relative',
  },
  aquariumIconRect: {
    width: 36,
    height: 28,
    borderWidth: 3,
    borderColor: colors.primaryLight,
    borderRadius: 4,
    position: 'absolute',
    left: 2,
    top: 4,
  },
  aquariumWave: {
    width: 30,
    height: 3,
    backgroundColor: colors.primaryLight,
    position: 'absolute',
    left: 5,
    top: 12,
    borderRadius: 2,
    opacity: 0.6,
  },

  // Settings Button
  settingsButton: {
    backgroundColor: colors.cardBgTransparent,
    borderRadius: 14,
    padding: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    borderWidth: 2,
    borderColor: colors.borderAccent,
    marginBottom: 15,
  },
  settingsIcon: {
    width: 28,
    height: 28,
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  gearOuter: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: colors.primaryLight,
    position: 'relative',
  },
  gearTooth1: {
    position: 'absolute',
    width: 6,
    height: 4,
    backgroundColor: colors.primaryLight,
    top: -4,
    left: 11,
  },
  gearTooth2: {
    position: 'absolute',
    width: 4,
    height: 6,
    backgroundColor: colors.primaryLight,
    right: -4,
    top: 11,
  },
  gearTooth3: {
    position: 'absolute',
    width: 6,
    height: 4,
    backgroundColor: colors.primaryLight,
    bottom: -4,
    left: 11,
  },
  gearTooth4: {
    position: 'absolute',
    width: 4,
    height: 6,
    backgroundColor: colors.primaryLight,
    left: -4,
    top: 11,
  },
  gearInner: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: colors.primaryLight,
    position: 'absolute',
  },
  settingsButtonText: {
    fontSize: 17,
    fontWeight: '700',
    color: colors.primaryLight,
    letterSpacing: 1,
  },

  // Exit Warning Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.85)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  exitWarningContainer: {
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
  exitWarningIconContainer: {
    marginBottom: 20,
  },
  exitWarningIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(255, 152, 0, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: 'rgba(255, 152, 0, 0.3)',
  },
  exitWarningIconText: {
    fontSize: 40,
  },
  exitWarningTitle: {
    fontSize: 24,
    fontWeight: '900',
    color: '#1A1A1A',
    marginBottom: 12,
    letterSpacing: 0.5,
    textAlign: 'center',
  },
  exitWarningMessage: {
    fontSize: 15,
    color: '#666',
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 25,
    paddingHorizontal: 10,
  },
  exitWarningButton: {
    backgroundColor: '#FF9800',
    paddingVertical: 16,
    paddingHorizontal: 50,
    borderRadius: 14,
    alignItems: 'center',
    shadowColor: '#FF9800',
    shadowOffset: {width: 0, height: 4},
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
    width: '100%',
  },
  exitWarningButtonText: {
    fontSize: 16,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 0.5,
  },
});

export default HomeScreen;