// src/screens/AccountInfoScreen.js
import React, {useState, useEffect} from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  SafeAreaView,
  ScrollView,
  ImageBackground,
  Alert,
  ActivityIndicator,
  TextInput,
  Modal,
  Image,
} from 'react-native';
import auth from '@react-native-firebase/auth';
import firestore from '@react-native-firebase/firestore';
import {getLevelTitle, formatFocusTime, getUserStats} from '../services/userStatsService';
import {useThemedStyles} from '../hooks/useThemedStyles';
import soundService from '../services/soundService';

const AVATAR_COLORS = [
  '#FF6B6B', '#4ECDC4', '#45B7D1', '#FFA07A', 
  '#98D8C8', '#F7DC6F', '#BB8FCE', '#85C1E2',
  '#F8B739', '#52B788', '#E76F51', '#8338EC'
];

const AccountInfoScreen = ({navigation}) => {
  const styles = useThemedStyles(createStyles);
  const user = auth().currentUser;
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [editName, setEditName] = useState('');
  const [selectedColor, setSelectedColor] = useState('#4ECDC4');
  const [updating, setUpdating] = useState(false);
  const [userProfile, setUserProfile] = useState(null);

  useEffect(() => {
    loadUserData();
  }, []);

  const loadUserData = async () => {
    try {
      setLoading(true);
      const userId = auth().currentUser?.uid;
      if (!userId) {
        setLoading(false);
        return;
      }

      const statsDoc = await firestore()
        .collection('users')
        .doc(userId)
        .collection('stats')
        .doc('current')
        .get();

      if (statsDoc.exists) {
        setStats(statsDoc.data());
      }

      const profileDoc = await firestore()
        .collection('users')
        .doc(userId)
        .get();

      if (profileDoc.exists) {
        const profileData = profileDoc.data();
        setUserProfile(profileData);
        setSelectedColor(profileData?.avatarColor || '#4ECDC4');
        setEditName(profileData?.displayName || user?.displayName || user?.email?.split('@')[0] || 'User');
      } else {
        const initialProfile = {
          displayName: user?.displayName || user?.email?.split('@')[0] || 'User',
          email: user?.email || '',
          avatarColor: '#4ECDC4',
          createdAt: firestore.FieldValue.serverTimestamp(),
          updatedAt: firestore.FieldValue.serverTimestamp(),
        };
        await firestore().collection('users').doc(userId).set(initialProfile);
        setUserProfile(initialProfile);
        setSelectedColor('#4ECDC4');
        setEditName(initialProfile.displayName);
      }
    } catch (error) {
      console.error('Error loading user data:', error);
      Alert.alert('Error', 'Failed to load user data');
      setSelectedColor('#4ECDC4');
      setEditName(user?.displayName || user?.email?.split('@')[0] || 'User');
    } finally {
      setLoading(false);
    }
  };

  const handleSyncNow = async () => {
    soundService.playButton();
    setSyncing(true);
    
    try {
      const userId = auth().currentUser?.uid;
      if (!userId) {
        Alert.alert('Error', 'User not authenticated');
        return;
      }

      const freshStats = await getUserStats();
      
      setStats(freshStats);

      await firestore()
        .collection('users')
        .doc(userId)
        .collection('stats')
        .doc('current')
        .update({
          updatedAt: firestore.FieldValue.serverTimestamp(),
        });

      await firestore()
        .collection('users')
        .doc(userId)
        .update({
          lastSyncedAt: firestore.FieldValue.serverTimestamp(),
          updatedAt: firestore.FieldValue.serverTimestamp(),
        });

      Alert.alert('Success', 'Data successfully synced with cloud');
      
      await loadUserData();
    } catch (error) {
      console.error('Error syncing data:', error);
      Alert.alert('Error', 'Failed to sync data. Please try again.');
    } finally {
      setSyncing(false);
    }
  };

  const handleSaveProfile = async () => {
    if (!editName.trim()) {
      Alert.alert('Error', 'Name cannot be empty');
      return;
    }

    soundService.playButton();
    setUpdating(true);

    try {
      const userId = auth().currentUser?.uid;
      if (!userId) {
        Alert.alert('Error', 'User not authenticated');
        return;
      }

      await firestore()
        .collection('users')
        .doc(userId)
        .set({
          displayName: editName.trim(),
          avatarColor: selectedColor,
          email: user?.email,
          updatedAt: firestore.FieldValue.serverTimestamp(),
        }, { merge: true });

      await auth().currentUser.updateProfile({
        displayName: editName.trim(),
      });

      Alert.alert('Success', 'Profile updated successfully');
      setEditModalVisible(false);
      
      await loadUserData();
    } catch (error) {
      console.error('Error updating profile:', error);
      Alert.alert('Error', 'Failed to update profile. Please try again.');
    } finally {
      setUpdating(false);
    }
  };

  const getUserName = () => {
    if (userProfile?.displayName) {
      return userProfile.displayName;
    } else if (user?.displayName) {
      return user.displayName;
    } else if (user?.email) {
      return user.email.split('@')[0];
    }
    return 'User';
  };

  const getAvatarColor = () => {
    return userProfile?.avatarColor || selectedColor || '#4ECDC4';
  };

  const hasProfilePhoto = () => {
    return user?.photoURL && user.photoURL.trim() !== '';
  };

  const getJoinDate = () => {
    if (user?.metadata?.creationTime) {
      const date = new Date(user.metadata.creationTime);
      return date.toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      });
    }
    return 'Unknown';
  };

  const getLastSync = () => {
    const syncTime = userProfile?.lastSyncedAt || stats?.updatedAt;
    if (syncTime) {
      const date = syncTime.toDate ? syncTime.toDate() : new Date(syncTime);
      return date.toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    }
    return 'Never synced';
  };

  const levelTitle = stats ? getLevelTitle(stats.level) : 'Loading...';

  return (
    <SafeAreaView style={styles.container}>
      <ImageBackground
        source={require('../../assets/image/backgroundv2.png')}
        style={styles.backgroundImage}
        resizeMode="cover">
        <View style={styles.overlay} />

        {/* Header */}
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
          <Text style={styles.headerTitle}>Account Info</Text>
          <View style={styles.backButton} />
        </View>

        <ScrollView 
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}>
          {/* Profile Card */}
          <View style={styles.profileCard}>
            <View style={styles.avatarContainer}>
              <View style={[styles.avatar, {backgroundColor: getAvatarColor()}]}>
                {hasProfilePhoto() ? (
                  <Image 
                    source={{uri: user.photoURL}} 
                    style={styles.profilePhoto}
                    defaultSource={require('../../assets/image/backgroundv2.png')}
                  />
                ) : (
                  <View style={styles.avatarIcon}>
                    <View style={styles.avatarHead} />
                    <View style={styles.avatarBody} />
                  </View>
                )}
              </View>
            </View>

            <Text style={styles.userName}>{getUserName()}</Text>
            
            {loading ? (
              <ActivityIndicator color="#00D4FF" size="small" />
            ) : (
              <Text style={styles.userLevel}>
                {levelTitle} - Level {stats?.level || 0}
              </Text>
            )}
          </View>

          {/* Info Section */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <View style={styles.infoIcon} />
              <Text style={styles.sectionTitle}>Profile Information</Text>
            </View>

            <View style={styles.infoItem}>
              <Text style={styles.infoLabel}>Name</Text>
              <Text style={styles.infoValue}>{getUserName()}</Text>
            </View>

            <View style={styles.infoItem}>
              <Text style={styles.infoLabel}>Email</Text>
              <Text style={styles.infoValue}>{user?.email || 'Not available'}</Text>
            </View>

            <View style={styles.infoItem}>
              <Text style={styles.infoLabel}>Joined Since</Text>
              <Text style={styles.infoValue}>{getJoinDate()}</Text>
            </View>
          </View>

          {/* Cloud Sync Section */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <View style={styles.cloudIcon} />
              <Text style={styles.sectionTitle}>Cloud Sync</Text>
            </View>

            <View style={styles.syncInfo}>
              <View style={styles.syncStatusContainer}>
                <View style={styles.syncStatusDot} />
                <Text style={styles.syncStatusText}>Synced</Text>
              </View>
              <Text style={styles.syncDateText}>
                Last: {getLastSync()}
              </Text>
            </View>

            <Pressable
              android_disableSound={true}
              style={({pressed}) => [
                styles.syncButton,
                syncing && styles.syncButtonDisabled,
                pressed && !syncing && {opacity: 0.8}
              ]}
              onPress={handleSyncNow}
              disabled={syncing}>
              {syncing ? (
                <View style={styles.syncButtonContent}>
                  <ActivityIndicator color="#FFFFFF" size="small" />
                  <Text style={[styles.syncButtonText, {marginLeft: 10}]}>
                    Syncing...
                  </Text>
                </View>
              ) : (
                <Text style={styles.syncButtonText}>Sync Now</Text>
              )}
            </Pressable>
          </View>

          {/* Stats Section */}
          {!loading && stats && (
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <View style={styles.statsIcon} />
                <Text style={styles.sectionTitle}>Statistics</Text>
              </View>

              <View style={styles.statsGrid}>
                <View style={styles.statBox}>
                  <Text style={styles.statValue}>{stats.level}</Text>
                  <Text style={styles.statLabel}>Level</Text>
                </View>

                <View style={styles.statBox}>
                  <Text style={styles.statValue}>{stats.experience}</Text>
                  <Text style={styles.statLabel}>XP</Text>
                </View>

                <View style={styles.statBox}>
                  <Text style={styles.statValue}>{stats.totalFishCaught || 0}</Text>
                  <Text style={styles.statLabel}>Total Fish</Text>
                </View>

                <View style={styles.statBox}>
                  <Text style={styles.statValue}>{formatFocusTime(stats.totalFocusTime || 0)}</Text>
                  <Text style={styles.statLabel}>Total Focus</Text>
                </View>
              </View>
            </View>
          )}

          {/* Account Actions */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <View style={styles.settingsIcon} />
              <Text style={styles.sectionTitle}>Account Actions</Text>
            </View>

            <Pressable
              android_disableSound={true}
              style={({pressed}) => [
                styles.dangerButton,
                pressed && {opacity: 0.8}
              ]}
              onPress={() => {
                soundService.playButton();
                Alert.alert(
                  'Delete Account',
                  'Are you sure you want to delete your account? This action cannot be undone.',
                  [
                    {text: 'Cancel', style: 'cancel'},
                    {
                      text: 'Delete',
                      style: 'destructive',
                      onPress: () => Alert.alert('Info', 'This feature is coming soon'),
                    },
                  ]
                );
              }}>
              <Text style={styles.dangerButtonText}>Delete Account</Text>
            </Pressable>
          </View>
        </ScrollView>

        {/* Edit Profile Modal */}
        <Modal
          visible={editModalVisible}
          transparent={true}
          animationType="fade"
          onRequestClose={() => setEditModalVisible(false)}>
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <Text style={styles.modalTitle}>Edit Profile</Text>

              {/* Name Input */}
              <View style={styles.inputContainer}>
                <Text style={styles.inputLabel}>Display Name</Text>
                <TextInput
                  style={styles.input}
                  value={editName}
                  onChangeText={setEditName}
                  placeholder="Enter your name"
                  placeholderTextColor="#666"
                  maxLength={30}
                />
              </View>

              {/* Avatar Color Picker */}
              <View style={styles.inputContainer}>
                <Text style={styles.inputLabel}>Avatar Color</Text>
                <View style={styles.colorPicker}>
                  {AVATAR_COLORS.map((color) => (
                    <Pressable
                      key={color}
                      style={[
                        styles.colorOption,
                        {backgroundColor: color},
                        selectedColor === color && styles.colorOptionSelected
                      ]}
                      onPress={() => {
                        soundService.playButton();
                        setSelectedColor(color);
                      }}
                    />
                  ))}
                </View>
              </View>

              {/* Preview */}
              <View style={styles.previewContainer}>
                <Text style={styles.previewLabel}>Preview</Text>
                <View style={[styles.previewAvatar, {backgroundColor: selectedColor}]}>
                  {hasProfilePhoto() ? (
                    <Image 
                      source={{uri: user.photoURL}} 
                      style={styles.previewProfilePhoto}
                    />
                  ) : (
                    <View style={styles.avatarIcon}>
                      <View style={styles.avatarHead} />
                      <View style={styles.avatarBody} />
                    </View>
                  )}
                </View>
                <Text style={styles.previewName}>{editName || 'Your Name'}</Text>
              </View>

              {/* Buttons */}
              <View style={styles.modalButtons}>
                <Pressable
                  style={[styles.modalButton, styles.modalButtonCancel]}
                  onPress={() => {
                    soundService.playButton();
                    setEditModalVisible(false);
                  }}
                  disabled={updating}>
                  <Text style={styles.modalButtonTextCancel}>Cancel</Text>
                </Pressable>

                <Pressable
                  style={[styles.modalButton, styles.modalButtonSave]}
                  onPress={handleSaveProfile}
                  disabled={updating}>
                  {updating ? (
                    <ActivityIndicator color="#FFFFFF" size="small" />
                  ) : (
                    <Text style={styles.modalButtonTextSave}>Save</Text>
                  )}
                </Pressable>
              </View>
            </View>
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

  // Header
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 40,
    paddingBottom: 20,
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
    fontSize: 20,
    fontWeight: '900',
    color: colors.textPrimary,
    letterSpacing: 1,
  },

  scrollContent: {
    padding: 20,
    paddingTop: 0,
    paddingBottom: 40,
  },

  // Profile Card
  profileCard: {
    backgroundColor: colors.cardBg,
    borderRadius: 20,
    padding: 30,
    alignItems: 'center',
    marginBottom: 20,
    borderWidth: 2,
    borderColor: colors.borderAccent,
  },
  avatarContainer: {
    marginBottom: 20,
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 4,
    borderColor: colors.textPrimary,
    overflow: 'hidden',
  },
  profilePhoto: {
    width: '100%',
    height: '100%',
    borderRadius: 50,
  },
  avatarIcon: {
    position: 'relative',
    width: 50,
    height: 60,
  },
  avatarHead: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: colors.textPrimary,
    position: 'absolute',
    top: 0,
    left: 10,
  },
  avatarBody: {
    width: 40,
    height: 25,
    backgroundColor: colors.textPrimary,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    position: 'absolute',
    bottom: 0,
    left: 5,
  },
  userName: {
    fontSize: 24,
    fontWeight: '900',
    color: colors.textPrimary,
    marginBottom: 8,
    letterSpacing: 0.5,
  },
  userLevel: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textSecondary,
    letterSpacing: 0.5,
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
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: colors.textPrimary,
    letterSpacing: 0.5,
  },

  // Icons
  infoIcon: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 3,
    borderColor: colors.primaryLight,
  },
  cloudIcon: {
    width: 28,
    height: 20,
    borderWidth: 3,
    borderColor: colors.primaryLight,
    borderRadius: 10,
    borderBottomWidth: 0,
  },
  statsIcon: {
    width: 24,
    height: 24,
    borderWidth: 3,
    borderColor: colors.primaryLight,
    borderRadius: 4,
  },
  settingsIcon: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 3,
    borderColor: colors.primaryLight,
  },

  // Info Items
  infoItem: {
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  infoLabel: {
    fontSize: 13,
    color: colors.textSecondary,
    marginBottom: 6,
    fontWeight: '600',
  },
  infoValue: {
    fontSize: 16,
    color: colors.textPrimary,
    fontWeight: '700',
  },

  // Sync
  syncInfo: {
    backgroundColor: 'rgba(0, 212, 255, 0.1)',
    padding: 15,
    borderRadius: 12,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: colors.borderAccent,
  },
  syncStatusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    gap: 8,
  },
  syncStatusDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.success,
  },
  syncStatusText: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  syncDateText: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  syncButton: {
    backgroundColor: colors.primary,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  syncButtonDisabled: {
    opacity: 0.6,
  },
  syncButtonContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  syncButtonText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#FFFFFF',
  },

  // Stats Grid
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  statBox: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: 'rgba(0, 212, 255, 0.1)',
    padding: 15,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.borderAccent,
  },
  statValue: {
    fontSize: 28,
    fontWeight: '900',
    color: colors.primaryLight,
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: colors.textSecondary,
    fontWeight: '600',
  },

  // Action Buttons
  actionButton: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  actionButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.textPrimary,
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
  dangerButton: {
    backgroundColor: 'rgba(255, 59, 48, 0.2)',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 12,
    borderWidth: 2,
    borderColor: 'rgba(255, 59, 48, 0.4)',
  },
  dangerButtonText: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.danger,
  },

  // Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContent: {
    backgroundColor: colors.cardBg,
    borderRadius: 20,
    padding: 24,
    width: '100%',
    maxWidth: 400,
    borderWidth: 2,
    borderColor: colors.borderAccent,
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: '900',
    color: colors.textPrimary,
    marginBottom: 24,
    textAlign: 'center',
    letterSpacing: 0.5,
  },
  inputContainer: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textSecondary,
    marginBottom: 8,
  },
  input: {
    backgroundColor: 'rgba(0, 212, 255, 0.1)',
    borderWidth: 2,
    borderColor: colors.borderAccent,
    borderRadius: 12,
    padding: 14,
    fontSize: 16,
    color: colors.textPrimary,
    fontWeight: '600',
  },
  colorPicker: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  colorOption: {
    width: 50,
    height: 50,
    borderRadius: 25,
    borderWidth: 3,
    borderColor: 'transparent',
  },
  colorOptionSelected: {
    borderColor: colors.textPrimary,
    transform: [{scale: 1.1}],
  },
  previewContainer: {
    alignItems: 'center',
    marginVertical: 20,
    padding: 20,
    backgroundColor: 'rgba(0, 212, 255, 0.05)',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.borderAccent,
  },
  previewLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.textSecondary,
    marginBottom: 12,
  },
  previewAvatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: colors.textPrimary,
    marginBottom: 12,
    overflow: 'hidden',
  },
  previewProfilePhoto: {
    width: '100%',
    height: '100%',
    borderRadius: 40,
  },
  previewName: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  modalButtons: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 8,
  },
  modalButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalButtonCancel: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderWidth: 2,
    borderColor: colors.border,
  },
  modalButtonSave: {
    backgroundColor: colors.primary,
  },
  modalButtonTextCancel: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  modalButtonTextSave: {
    fontSize: 15,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});

export default AccountInfoScreen;