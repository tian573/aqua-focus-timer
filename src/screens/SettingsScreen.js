// src/screens/SettingsScreen.js
// UPDATED: Connected notification toggle with notificationService
import React, {useState, useEffect} from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  SafeAreaView,
  ScrollView,
  ImageBackground,
  Switch,
  Alert,
} from 'react-native';
import auth from '@react-native-firebase/auth';
import {GoogleSignin} from '@react-native-google-signin/google-signin';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {useTheme} from '../context/ThemeContext';
import soundService from '../services/soundService';
import musicService from '../services/musicService';
import notificationService from '../services/notificationService';

const SettingsScreen = ({navigation}) => {
  const {theme, changeTheme} = useTheme();
  const {colors, mode: themeMode} = theme;
  
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [notificationEnabled, setNotificationEnabled] = useState(true);
  const [backgroundMusicEnabled, setBackgroundMusicEnabled] = useState(true);

  useEffect(() => {
    loadSettings();
    // Check and reschedule notifications when screen loads
    checkNotificationSchedule();
  }, []);

  const checkNotificationSchedule = async () => {
    const isEnabled = await notificationService.areNotificationsEnabled();
    if (isEnabled) {
      await notificationService.checkAndReschedule();
    }
  };

  const loadSettings = async () => {
    try {
      const sound = await AsyncStorage.getItem('soundEnabled');
      const notification = await AsyncStorage.getItem('notificationEnabled');
      const music = await AsyncStorage.getItem('backgroundMusicEnabled');

      if (sound !== null) setSoundEnabled(JSON.parse(sound));
      if (notification !== null) {
        const notifValue = JSON.parse(notification);
        setNotificationEnabled(notifValue);
      }
      if (music !== null) {
        const musicValue = JSON.parse(music);
        setBackgroundMusicEnabled(musicValue);
        musicService.musicEnabled = musicValue;
      }
    } catch (error) {
      console.error('Error loading settings:', error);
    }
  };

  const saveSetting = async (key, value) => {
    try {
      await AsyncStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      console.error('Error saving setting:', error);
    }
  };

  const handleSoundToggle = (value) => {
    soundService.playButton();
    setSoundEnabled(value);
    saveSetting('soundEnabled', value);
    soundService.updateSoundEnabled(value);
  };

  const handleNotificationToggle = async (value) => {
    soundService.playButton();
    setNotificationEnabled(value);
    saveSetting('notificationEnabled', value);
    
    if (value) {
      // Request permissions and enable notifications
      const permissionGranted = await notificationService.requestPermissions();
      
      if (permissionGranted) {
        await notificationService.enableNotifications();
        
        Alert.alert(
          '✅ Notifications Enabled',
          'You will receive random reminders between 12-24 hours to help you stay focused and catch fish!',
          [{text: 'Got it!'}]
        );
      } else {
        // Revert toggle if permission denied
        setNotificationEnabled(false);
        saveSetting('notificationEnabled', false);
        
        Alert.alert(
          'Permission Required',
          'Please enable notifications in your device settings to receive reminders.',
          [{text: 'OK'}]
        );
      }
    } else {
      // Disable notifications
      await notificationService.disableNotifications();
      
      Alert.alert(
        'Notifications Disabled',
        'You will no longer receive reminder notifications.',
        [{text: 'OK'}]
      );
    }
  };

  const handleMusicToggle = async (value) => {
    soundService.playButton();
    setBackgroundMusicEnabled(value);
    
    // Update musicService - this will handle stopping/starting music
    await musicService.updateMusicEnabled(value);
    
    console.log('Background music', value ? 'enabled' : 'disabled');
  };

  const handleThemeChange = (mode) => {
    changeTheme(mode);
  };

  const handleClearCache = () => {
    Alert.alert(
      'Delete Cache',
      'Are you sure you want to delete the app cache?',
      [
        {text: 'Cancel', style: 'cancel'},
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            soundService.playButton();
            try {
              await AsyncStorage.removeItem('imageCache');
              Alert.alert('Success', 'Cache deleted successfully');
            } catch (error) {
              Alert.alert('Error', 'Failed to delete cache');
            }
          },
        },
      ]
    );
  };

  const handleSignOut = () => {
    soundService.playButton();
    Alert.alert(
      'Sign Out',
      'Are you sure you want to sign out?',
      [
        {text: 'Cancel', style: 'cancel'},
        {
          text: 'Sign Out',
          style: 'destructive',
          onPress: async () => {
            try {
              // Stop any playing music before signing out
              musicService.stopMusic();
              
              await GoogleSignin.signOut();
              await auth().signOut();
            } catch (error) {
              console.error('Sign Out Error:', error);
              Alert.alert('Error', 'Failed to sign out. Please try again.');
            }
          },
        },
      ]
    );
  };

  const styles = createStyles(colors);

  return (
    <SafeAreaView style={styles.container}>
      <ImageBackground
        source={require('../../assets/image/backgroundv2.png')}
        style={styles.backgroundImage}
        resizeMode="cover">
        <View style={styles.overlay} />

        <ScrollView 
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}>
          <View style={styles.header}>
            <Pressable
              style={styles.backButton}
              android_disableSound={true}
              onPress={() => {
                soundService.playButton();
                navigation.goBack();
              }}>
              <View style={styles.backArrow} />
            </Pressable>
            <Text style={styles.headerTitle}>Settings</Text>
            <View style={styles.backButton} />
          </View>

          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <View style={styles.sectionIcon}>
                <View style={styles.bellIcon} />
              </View>
              <Text style={styles.sectionTitle}>Notifications</Text>
            </View>

            <Pressable 
              android_disableSound={true}
              style={styles.settingItem}
              onPress={() => handleNotificationToggle(!notificationEnabled)}>
              <View>
                <Text style={styles.settingLabel}>Reminder Notifications</Text>
                <Text style={styles.settingDescription}>
                  Random reminders every 12-24 hours
                </Text>
              </View>
              <View pointerEvents="none">
                <Switch
                  value={notificationEnabled}
                  onValueChange={handleNotificationToggle}
                  trackColor={{false: '#767577', true: colors.primaryLight}}
                  thumbColor={notificationEnabled ? '#FFFFFF' : '#f4f3f4'}
                />
              </View>
            </Pressable>
          </View>

          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <View style={styles.sectionIcon}>
                <View style={styles.displayIcon} />
              </View>
              <Text style={styles.sectionTitle}>Display</Text>
            </View>

            <View style={styles.settingItemColumn}>
              <Text style={styles.settingLabel}>Theme Mode</Text>
              <View style={styles.themeOptions}>
                <Pressable
                  android_disableSound={true}
                  style={({pressed}) => [
                    styles.themeButton,
                    themeMode === 'light' && styles.themeButtonActive,
                    pressed && {opacity: 0.8}
                  ]}
                  onPress={() => {
                    soundService.playButton();
                    handleThemeChange('light');
                  }}>
                  <Text
                    style={[
                      styles.themeButtonText,
                      themeMode === 'light' && styles.themeButtonTextActive,
                    ]}>
                    Light
                  </Text>
                </Pressable>

                <Pressable
                  android_disableSound={true}
                  style={({pressed}) => [
                    styles.themeButton,
                    themeMode === 'dark' && styles.themeButtonActive,
                    pressed && {opacity: 0.8}
                  ]}
                  onPress={() => {
                    soundService.playButton();
                    handleThemeChange('dark');
                  }}>
                  <Text
                    style={[
                      styles.themeButtonText,
                      themeMode === 'dark' && styles.themeButtonTextActive,
                    ]}>
                    Dark
                  </Text>
                </Pressable>

                <Pressable
                  android_disableSound={true}
                  style={({pressed}) => [
                    styles.themeButton,
                    themeMode === 'system' && styles.themeButtonActive,
                    pressed && {opacity: 0.8}
                  ]}
                  onPress={() => {
                    soundService.playButton();
                    handleThemeChange('system');
                  }}>
                  <Text
                    style={[
                      styles.themeButtonText,
                      themeMode === 'system' && styles.themeButtonTextActive,
                    ]}>
                    System
                  </Text>
                </Pressable>
              </View>
            </View>
          </View>

          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <View style={styles.sectionIcon}>
                <View style={styles.musicIcon} />
              </View>
              <Text style={styles.sectionTitle}>Sound & Music</Text>
            </View>

            <Pressable 
              android_disableSound={true}
              style={styles.settingItem}
              onPress={() => handleSoundToggle(!soundEnabled)}>
              <View>
                <Text style={styles.settingLabel}>Sound Effects</Text>
                <Text style={styles.settingDescription}>
                  Sound for interactions within the app
                </Text>
              </View>
              <View pointerEvents="none">
                <Switch
                  value={soundEnabled}
                  onValueChange={handleSoundToggle}
                  trackColor={{false: '#767577', true: colors.primaryLight}}
                  thumbColor={soundEnabled ? '#FFFFFF' : '#f4f3f4'}
                />
              </View>
            </Pressable>

            <Pressable 
              android_disableSound={true}
              style={styles.settingItem}
              onPress={() => handleMusicToggle(!backgroundMusicEnabled)}>
              <View>
                <Text style={styles.settingLabel}>Background Music</Text>
                <Text style={styles.settingDescription}>
                  Background music while fishing
                </Text>
              </View>
              <View pointerEvents="none">
                <Switch
                  value={backgroundMusicEnabled}
                  onValueChange={handleMusicToggle}
                  trackColor={{false: '#767577', true: colors.primaryLight}}
                  thumbColor={backgroundMusicEnabled ? '#FFFFFF' : '#f4f3f4'}
                />
              </View>
            </Pressable>
          </View>

          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <View style={styles.sectionIcon}>
                <View style={styles.infoIcon} />
              </View>
              <Text style={styles.sectionTitle}>About App</Text>
            </View>

            <Pressable
              android_disableSound={true}
              style={({pressed}) => [
                styles.menuItem,
                pressed && {opacity: 0.8}
              ]}
              onPress={() => {
                soundService.playButton();
                navigation.navigate('AccountInfo');
              }}>
              <Text style={styles.menuItemText}>Account Info</Text>
              <View style={styles.chevronRight} />
            </Pressable>

            <Pressable
              android_disableSound={true}
              style={({pressed}) => [
                styles.menuItem,
                pressed && {opacity: 0.8}
              ]}
              onPress={() => {
                soundService.playButton();
                navigation.navigate('PrivacyPolicy');
              }}>
              <Text style={styles.menuItemText}>Privacy Policy</Text>
              <View style={styles.chevronRight} />
            </Pressable>

            <View style={styles.menuItem}>
              <Text style={styles.menuItemText}>App Version</Text>
              <Text style={styles.versionText}>1.0.0</Text>
            </View>

            <Pressable
              android_disableSound={true}
              style={({pressed}) => [
                styles.menuItemButton,
                pressed && {opacity: 0.8}
              ]}
              onPress={handleClearCache}>
              <Text style={styles.menuItemButtonText}>Delete Cache</Text>
            </Pressable>
          </View>

          <Pressable 
            android_disableSound={true}
            style={({pressed}) => [
              styles.signOutButton,
              pressed && {opacity: 0.8}
            ]}
            onPress={handleSignOut}>
            <View style={styles.signOutIcon}>
              <View style={styles.doorFrame} />
              <View style={styles.exitArrow} />
            </View>
            <Text style={styles.signOutButtonText}>Sign Out</Text>
          </Pressable>
        </ScrollView>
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
  scrollContent: {
    padding: 20,
    paddingTop: 40,
    paddingBottom: 40,
  },

  // Header
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 30,
  },
  backButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backArrow: {
    width: 0,
    height: 0,
    backgroundColor: 'transparent',
    borderStyle: 'solid',
    borderRightWidth: 12,
    borderTopWidth: 8,
    borderBottomWidth: 8,
    borderRightColor: colors.textPrimary,
    borderTopColor: 'transparent',
    borderBottomColor: 'transparent',
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '900',
    color: colors.textPrimary,
    letterSpacing: 1.5,
  },

  // Section
  section: {
    backgroundColor: colors.cardBg,
    borderRadius: 20,
    padding: 20,
    marginBottom: 20,
    borderWidth: 2,
    borderColor: colors.borderAccent,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
    gap: 12,
  },
  sectionIcon: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bellIcon: {
    width: 20,
    height: 24,
    borderWidth: 3,
    borderColor: colors.primaryLight,
    borderTopLeftRadius: 10,
    borderTopRightRadius: 10,
    borderBottomWidth: 0,
    backgroundColor: 'transparent',
  },
  displayIcon: {
    width: 28,
    height: 20,
    borderWidth: 3,
    borderColor: colors.primaryLight,
    borderRadius: 4,
  },
  musicIcon: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 3,
    borderColor: colors.primaryLight,
    borderRightWidth: 0,
    borderBottomWidth: 0,
  },
  infoIcon: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 3,
    borderColor: colors.primaryLight,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: colors.textPrimary,
    letterSpacing: 0.5,
  },

  // Setting Items
  settingItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  settingItemColumn: {
    paddingVertical: 12,
  },
  settingLabel: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: 4,
  },
  settingDescription: {
    fontSize: 13,
    color: colors.textSecondary,
  },

  // Theme Options
  themeOptions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 12,
  },
  themeButton: {
    flex: 1,
    backgroundColor: colors.cardBgTransparent,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: colors.border,
  },
  themeButtonActive: {
    backgroundColor: colors.primaryLight,
    borderColor: colors.primaryLight,
  },
  themeButtonText: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.textSecondary,
  },
  themeButtonTextActive: {
    color: colors.textInverse,
  },

  // Menu Items
  menuItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  menuItemText: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  versionText: {
    fontSize: 14,
    color: colors.textSecondary,
  },
  chevronRight: {
    width: 0,
    height: 0,
    backgroundColor: 'transparent',
    borderStyle: 'solid',
    borderLeftWidth: 8,
    borderTopWidth: 6,
    borderBottomWidth: 6,
    borderLeftColor: colors.primaryLight,
    borderTopColor: 'transparent',
    borderBottomColor: 'transparent',
  },
  menuItemButton: {
    backgroundColor: 'rgba(255, 152, 0, 0.2)',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 12,
    borderWidth: 2,
    borderColor: 'rgba(255, 152, 0, 0.4)',
  },
  menuItemButtonText: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.warning,
  },

  // Sign Out Button
  signOutButton: {
    backgroundColor: 'rgba(255, 59, 48, 0.2)',
    borderRadius: 16,
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    borderWidth: 2,
    borderColor: 'rgba(255, 59, 48, 0.5)',
    marginTop: 10,
  },
  signOutIcon: {
    width: 28,
    height: 28,
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  doorFrame: {
    width: 20,
    height: 24,
    borderWidth: 2,
    borderColor: colors.danger,
    borderRadius: 4,
    borderRightWidth: 0,
  },
  exitArrow: {
    position: 'absolute',
    width: 0,
    height: 0,
    backgroundColor: 'transparent',
    borderStyle: 'solid',
    borderLeftWidth: 8,
    borderTopWidth: 5,
    borderBottomWidth: 5,
    borderLeftColor: colors.danger,
    borderTopColor: 'transparent',
    borderBottomColor: 'transparent',
    right: 2,
  },
  signOutButtonText: {
    fontSize: 17,
    fontWeight: '700',
    color: colors.danger,
    letterSpacing: 1,
  },
});

export default SettingsScreen;