// src/navigation/AppNavigator.js
import React, {useState, useEffect} from 'react';
import {NavigationContainer} from '@react-navigation/native';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import {View, Animated, StyleSheet} from 'react-native';
import auth from '@react-native-firebase/auth';
import firestore from '@react-native-firebase/firestore';

// Import initialization functions
import {initializeUserFishCollection} from '../services/fishService';
import {initializeUserStats} from '../services/userStatsService';
import notificationService from '../services/notificationService';

// Import screens
import SplashScreen from '../screens/SplashScreen';
import LandingScreen from '../screens/LandingScreen';
import SignInScreen from '../screens/SignInScreen';
import SignUpScreen from '../screens/SignUpScreen';
import HomeScreen from '../screens/HomeScreen';
import SelectAreaScreen from '../screens/SelectAreaScreen';
import AquariumScreen from '../screens/AquariumScreen';
import FishDetailScreen from '../screens/FishDetailScreen';
import FishingScreen from '../screens/FishingScreen';
import FishingResultsScreen from '../screens/FishingResultsScreen';
import SettingsScreen from '../screens/SettingsScreen';
import PrivacyPolicyScreen from '../screens/PrivacyPolicyScreen';
import AccountInfoScreen from '../screens/AccountInfoScreen';

const Stack = createNativeStackNavigator();

// Helper function to check and initialize user data
const checkAndInitializeUserData = async () => {
  try {
    const userId = auth().currentUser?.uid;
    if (!userId) {
      console.log('No user logged in');
      return;
    }

    console.log('Checking user data for:', userId);

    // Check if fishCollection exists
    const fishSnapshot = await firestore()
      .collection('users')
      .doc(userId)
      .collection('fishCollection')
      .limit(1)
      .get();

    // Check if stats exist
    const statsDoc = await firestore()
      .collection('users')
      .doc(userId)
      .collection('stats')
      .doc('current')
      .get();

    // Initialize if missing
    if (fishSnapshot.empty) {
      console.log('Fish collection not found, initializing...');
      await initializeUserFishCollection();
      console.log('Fish collection initialized successfully');
    } else {
      console.log('Fish collection already exists');
    }

    if (!statsDoc.exists) {
      console.log('User stats not found, initializing...');
      await initializeUserStats();
      console.log('User stats initialized successfully');
    } else {
      console.log('User stats already exist');
    }

    console.log('User data check complete');
  } catch (error) {
    console.error('Error checking/initializing user data:', error);
  }
};

const AppNavigator = () => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showSplash, setShowSplash] = useState(true);
  const [renderMain, setRenderMain] = useState(false);
  const splashOpacity = React.useRef(new Animated.Value(1)).current;
  const mainOpacity = React.useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const unsubscribe = auth().onAuthStateChanged(async (userState) => {
      setUser(userState);
      
      // Auto-initialize user data if user is logged in
      if (userState) {
        await checkAndInitializeUserData();
        // Check and reschedule notifications when user logs in
        await notificationService.checkAndReschedule();
      }
      
      if (loading) {
        setLoading(false);
      }
    });

    return unsubscribe;
  }, [loading]);

  const handleSplashFinish = () => {
    // Start rendering the main content behind the splash
    setRenderMain(true);
    
    // Small delay to ensure main content is mounted
    setTimeout(() => {
      // Cross-fade: fade out splash while fading in main
      Animated.parallel([
        Animated.timing(splashOpacity, {
          toValue: 0,
          duration: 500,
          useNativeDriver: true,
        }),
        Animated.timing(mainOpacity, {
          toValue: 1,
          duration: 500,
          useNativeDriver: true,
        }),
      ]).start(() => {
        // Remove splash after animation completes
        setShowSplash(false);
      });
    }, 50);
  };

  if (loading && !renderMain) {
    return null;
  }

  return (
    <View style={styles.container}>
      {/* Main Content */}
      {renderMain && (
        <Animated.View style={[styles.screen, {opacity: mainOpacity}]}>
          <NavigationContainer>
            <Stack.Navigator 
              screenOptions={{
                headerShown: false,
              }}>
              {user ? (
                <>
                  <Stack.Screen name="Home" component={HomeScreen} />
                  <Stack.Screen name="SelectArea" component={SelectAreaScreen} />
                  <Stack.Screen name="Fishing" component={FishingScreen} />
                  <Stack.Screen name="FishingResults" component={FishingResultsScreen} />
                  <Stack.Screen name="Aquarium" component={AquariumScreen} />
                  <Stack.Screen name="FishDetail" component={FishDetailScreen} />
                  <Stack.Screen name="Settings" component={SettingsScreen} />
                  <Stack.Screen name="PrivacyPolicy" component={PrivacyPolicyScreen} />
                  <Stack.Screen name="AccountInfo" component={AccountInfoScreen} />
                </>
              ) : (
                <>
                  <Stack.Screen name="Landing" component={LandingScreen} />
                  <Stack.Screen name="SignIn" component={SignInScreen} />
                  <Stack.Screen name="SignUp" component={SignUpScreen} />
                </>
              )}
            </Stack.Navigator>
          </NavigationContainer>
        </Animated.View>
      )}

      {/* Splash Screen Overlay */}
      {showSplash && (
        <Animated.View style={[styles.splashOverlay, {opacity: splashOpacity}]}>
          <SplashScreen onFinish={handleSplashFinish} />
        </Animated.View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  screen: {
    flex: 1,
  },
  splashOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 999,
  },
});

export default AppNavigator;