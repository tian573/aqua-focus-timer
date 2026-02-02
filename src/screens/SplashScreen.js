// src/screens/SplashScreen.js
import React, {useEffect, useRef, useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  Animated,
  Dimensions,
  ImageBackground,
} from 'react-native';

const {width, height} = Dimensions.get('window');

const SplashScreen = ({onFinish}) => {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.8)).current;
  const progressAnim = useRef(new Animated.Value(0)).current;
  const fadeOutAnim = useRef(new Animated.Value(1)).current;
  const [percentage, setPercentage] = useState(0);

  useEffect(() => {
    // Logo animation
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 1000,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 4,
        tension: 40,
        useNativeDriver: true,
      }),
    ]).start();

    // Loading bar animation
    Animated.timing(progressAnim, {
      toValue: 100,
      duration: 2500,
      useNativeDriver: false,
    }).start();

    // Update percentage counter - synced to reach 100%
    const startTime = Date.now();
    const duration = 2500; // Must match animation duration
    
    const interval = setInterval(() => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(Math.floor((elapsed / duration) * 100), 100);
      setPercentage(progress);
      
      if (progress >= 100) {
        clearInterval(interval);
      }
    }, 16); // ~60fps for smooth updates

    // Fade out and navigate after animation completes
    const timer = setTimeout(() => {
      Animated.timing(fadeOutAnim, {
        toValue: 0,
        duration: 500,
        useNativeDriver: true,
      }).start(() => {
        if (onFinish) onFinish();
      });
    }, 2500);

    return () => {
      clearTimeout(timer);
      clearInterval(interval);
    };
  }, []);

  return (
    <Animated.View style={[styles.container, {opacity: fadeOutAnim}]}>
      <ImageBackground
        source={require('../../assets/image/loadingscreen.png')}
        style={styles.backgroundImage}
        resizeMode="cover">
        {/* Subtle dark overlay for depth */}
        <View style={styles.overlay} />

        {/* Logo and text */}
        <Animated.View
          style={[
            styles.logoContainer,
            {
              opacity: fadeAnim,
              transform: [{scale: scaleAnim}],
            },
          ]}>
          <Image
            source={require('../../assets/image/aquafocuslogonobg.png')}
            style={styles.logo}
            resizeMode="contain"
          />
          <View style={styles.textContainer}>
            <Text style={styles.title}>AQUAFOCUS</Text>
            <Text style={styles.tagline}>Dive Deep. Stay Focused.</Text>
          </View>
        </Animated.View>

        {/* Loading bar */}
        <View style={styles.loadingContainer}>
          <View style={styles.loadingBarBackground}>
            <Animated.View
              style={[
                styles.loadingBarFill,
                {
                  width: progressAnim.interpolate({
                    inputRange: [0, 100],
                    outputRange: ['0%', '100%'],
                  }),
                },
              ]}
            />
          </View>
          <Text style={styles.loadingText}>{percentage}%</Text>
        </View>
      </ImageBackground>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  backgroundImage: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.25)', // Lighter overlay
  },
  logoContainer: {
    alignItems: 'center',
    zIndex: 10,
  },
  logo: {
    width: 150,
    height: 150,
    marginBottom: 20,
  },
  textContainer: {
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  title: {
    fontSize: 48,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: 8,
    marginBottom: 8,
    // Multiple layered shadows for depth and glow
    textShadowColor: '#00D4FF',
    textShadowOffset: {width: 0, height: 0},
    textShadowRadius: 20,
    // Additional shadow layers (React Native only supports one, but this creates strong effect)
    elevation: 10,
    fontFamily: 'sans-serif-condensed', // Condensed, modern, water-drop inspired
    fontVariant: ['small-caps'],
  },
  tagline: {
    fontSize: 17,
    color: '#E0F7FF',
    fontStyle: 'italic',
    letterSpacing: 3,
    fontWeight: '400',
    // Glowing shadow effect
    textShadowColor: 'rgba(0, 0, 0, 0.9)',
    textShadowOffset: {width: 2, height: 2},
    textShadowRadius: 8,
    fontFamily: 'serif',
  },
  loadingContainer: {
    position: 'absolute',
    bottom: 100,
    width: width * 0.7,
    alignItems: 'center',
  },
  loadingBarBackground: {
    width: '100%',
    height: 10,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    borderRadius: 10,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: 'rgba(0, 212, 255, 0.7)',
  },
  loadingBarFill: {
    height: '100%',
    backgroundColor: '#00D4FF',
    borderRadius: 8,
    shadowColor: '#00D4FF',
    shadowOffset: {width: 0, height: 0},
    shadowOpacity: 1,
    shadowRadius: 10,
  },
  loadingText: {
    marginTop: 16,
    fontSize: 20,
    color: '#FFFFFF',
    fontWeight: '800',
    letterSpacing: 4,
    // Strong shadow for readability
    textShadowColor: 'rgba(0, 0, 0, 0.95)',
    textShadowOffset: {width: 2, height: 2},
    textShadowRadius: 6,
    fontFamily: 'monospace',
  },
});

export default SplashScreen;