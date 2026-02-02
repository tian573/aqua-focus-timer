// src/screens/PrivacyPolicyScreen.js
import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  SafeAreaView,
  ScrollView,
  ImageBackground,
} from 'react-native';

import soundService from '../services/soundService';

const PrivacyPolicyScreen = ({navigation}) => {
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
          <Text style={styles.headerTitle}>Privacy Policy</Text>
          <View style={styles.backButton} />
        </View>

        <ScrollView 
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}>
          <View style={styles.contentCard}>
            <View style={styles.iconContainer}>
              <View style={styles.lockIcon}>
                <View style={styles.lockBody} />
                <View style={styles.lockShackle} />
              </View>
            </View>

            <Text style={styles.title}>Privacy Policy</Text>
            <Text style={styles.subtitle}>
              We value your privacy and are committed to protecting your personal data.
            </Text>

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Information We Collect</Text>
              <Text style={styles.sectionText}>
                Aqua Focus collects minimal information such as name, email, and usage data to improve your app experience and performance.
              </Text>
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Data Usage</Text>
              <Text style={styles.sectionText}>
                The data collected is used for:
              </Text>
              <Text style={styles.bulletPoint}>• Saving your progress and statistics</Text>
              <Text style={styles.bulletPoint}>• Syncing data across devices</Text>
              <Text style={styles.bulletPoint}>• Improving app features</Text>
              <Text style={styles.bulletPoint}>• Sending notifications (if enabled)</Text>
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Data Security</Text>
              <Text style={styles.sectionText}>
                All information is stored securely using encryption and trusted cloud infrastructure. We do not share your data with third parties without permission.
              </Text>
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Your Rights</Text>
              <Text style={styles.sectionText}>
                You have the right to:
              </Text>
              <Text style={styles.bulletPoint}>• Access your personal data</Text>
              <Text style={styles.bulletPoint}>• Request data deletion</Text>
              <Text style={styles.bulletPoint}>• Control privacy settings</Text>
              <Text style={styles.bulletPoint}>• Opt out of notifications</Text>
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Data Retention</Text>
              <Text style={styles.sectionText}>
                Your data is stored while your account is active. If you delete your account, all personal data will be permanently deleted within 30 days.
              </Text>
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Policy Changes</Text>
              <Text style={styles.sectionText}>
                We may update this privacy policy from time to time. Changes will be notified through the app or email.
              </Text>
            </View>

            <View style={styles.disclaimerBox}>
              <Text style={styles.disclaimerText}>
                By using this app, you agree to our privacy policy and the use of your data for service improvement and communication purposes.
              </Text>
            </View>

            <View style={styles.contactSection}>
              <Text style={styles.contactTitle}>Contact Us</Text>
              <Text style={styles.contactText}>
                If you have questions about our privacy policy, please contact:
              </Text>
              <Text style={styles.contactEmail}>privacy@aquafocus.app</Text>
            </View>

            <Text style={styles.lastUpdated}>
              Last updated: November 23, 2025
            </Text>
          </View>
        </ScrollView>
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
    borderRightColor: '#FFFFFF',
    borderTopColor: 'transparent',
    borderBottomColor: 'transparent',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: 1,
  },

  scrollContent: {
    padding: 20,
    paddingTop: 0,
    paddingBottom: 40,
  },
  contentCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderRadius: 20,
    padding: 25,
    borderWidth: 2,
    borderColor: 'rgba(0, 212, 255, 0.3)',
  },

  // Icon
  iconContainer: {
    alignItems: 'center',
    marginBottom: 20,
  },
  lockIcon: {
    width: 60,
    height: 70,
    position: 'relative',
    alignItems: 'center',
  },
  lockBody: {
    width: 50,
    height: 40,
    backgroundColor: '#00D4FF',
    borderRadius: 8,
    position: 'absolute',
    bottom: 0,
  },
  lockShackle: {
    width: 30,
    height: 30,
    borderWidth: 5,
    borderColor: '#00D4FF',
    borderRadius: 15,
    borderBottomWidth: 0,
    position: 'absolute',
    top: 0,
  },

  // Title
  title: {
    fontSize: 28,
    fontWeight: '900',
    color: '#1A1A1A',
    textAlign: 'center',
    marginBottom: 10,
    letterSpacing: 0.5,
  },
  subtitle: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    marginBottom: 25,
    lineHeight: 20,
    paddingHorizontal: 10,
  },

  // Sections
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#1A1A1A',
    marginBottom: 10,
    letterSpacing: 0.3,
  },
  sectionText: {
    fontSize: 14,
    color: '#444',
    lineHeight: 22,
    marginBottom: 8,
  },
  bulletPoint: {
    fontSize: 14,
    color: '#444',
    lineHeight: 24,
    paddingLeft: 10,
  },

  // Disclaimer
  disclaimerBox: {
    backgroundColor: 'rgba(0, 212, 255, 0.1)',
    padding: 15,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: 'rgba(0, 212, 255, 0.3)',
    marginBottom: 20,
  },
  disclaimerText: {
    fontSize: 13,
    color: '#00A8CC',
    lineHeight: 20,
    fontWeight: '600',
    textAlign: 'center',
  },

  // Contact
  contactSection: {
    alignItems: 'center',
    marginBottom: 20,
  },
  contactTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#1A1A1A',
    marginBottom: 8,
  },
  contactText: {
    fontSize: 13,
    color: '#666',
    textAlign: 'center',
    marginBottom: 8,
  },
  contactEmail: {
    fontSize: 14,
    fontWeight: '700',
    color: '#00A8CC',
  },

  lastUpdated: {
    fontSize: 12,
    color: '#999',
    textAlign: 'center',
    fontStyle: 'italic',
  },
});

export default PrivacyPolicyScreen;