// src/screens/LandingScreen.js
import React, {useEffect} from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  Image,
  Animated,
  Dimensions,
  ImageBackground,
} from 'react-native';

const {width, height} = Dimensions.get('window');

const LandingScreen = ({navigation}) => {
  const fadeAnim = new Animated.Value(0);
  const slideAnim = new Animated.Value(50);
  const bubble1Anim = new Animated.Value(0);
  const bubble2Anim = new Animated.Value(0);
  const bubble3Anim = new Animated.Value(0);
  const bubble4Anim = new Animated.Value(0);
  const bubble5Anim = new Animated.Value(0);
  const bubble6Anim = new Animated.Value(0);
  const glowAnim = new Animated.Value(0);

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 1000,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 1000,
        useNativeDriver: true,
      }),
    ]).start();

    // Logo glow pulse
    Animated.loop(
      Animated.sequence([
        Animated.timing(glowAnim, {
          toValue: 1,
          duration: 2000,
          useNativeDriver: true,
        }),
        Animated.timing(glowAnim, {
          toValue: 0,
          duration: 2000,
          useNativeDriver: true,
        }),
      ])
    ).start();

    // Bubble animations with different delays and durations
    const startBubble = (anim, delay, duration) => {
      setTimeout(() => {
        Animated.loop(
          Animated.sequence([
            Animated.timing(anim, {
              toValue: 1,
              duration: duration,
              useNativeDriver: true,
            }),
            Animated.timing(anim, {
              toValue: 0,
              duration: 0,
              useNativeDriver: true,
            }),
          ])
        ).start();
      }, delay);
    };

    startBubble(bubble1Anim, 0, 4000);
    startBubble(bubble2Anim, 800, 5000);
    startBubble(bubble3Anim, 1600, 4500);
    startBubble(bubble4Anim, 2400, 5500);
    startBubble(bubble5Anim, 1200, 4800);
    startBubble(bubble6Anim, 2000, 5200);
  }, []);

  const renderBubble = (anim, left, size) => (
    <Animated.View
      style={[
        styles.bubble,
        {
          left: left,
          width: size,
          height: size,
          borderRadius: size / 2,
          transform: [
            {
              translateY: anim.interpolate({
                inputRange: [0, 1],
                outputRange: [height, -100],
              }),
            },
          ],
          opacity: anim.interpolate({
            inputRange: [0, 0.1, 0.9, 1],
            outputRange: [0, 0.6, 0.6, 0],
          }),
        },
      ]}
    />
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* Background Image */}
      <ImageBackground
        source={require('../../assets/image/landingpage.png')}
        style={styles.backgroundImage}
        resizeMode="cover">
        {/* Subtle overlay for depth */}
        <View style={styles.overlay} />

        {/* Bubbles animation */}
        <View style={styles.bubblesContainer}>
          {renderBubble(bubble1Anim, '10%', 20)}
          {renderBubble(bubble2Anim, '30%', 15)}
          {renderBubble(bubble3Anim, '50%', 25)}
          {renderBubble(bubble4Anim, '70%', 18)}
          {renderBubble(bubble5Anim, '85%', 22)}
          {renderBubble(bubble6Anim, '20%', 16)}
        </View>



        <Animated.View
          style={[
            styles.content,
            {
              opacity: fadeAnim,
              transform: [{translateY: slideAnim}],
            },
          ]}>
          {/* Logo */}
          <Animated.View
            style={[
              styles.logoContainer,
              {
                opacity: glowAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: [1, 0.8],
                }),
              },
            ]}>
            <Image
              source={require('../../assets/image/aquafocuslogonobg.png')}
              style={styles.logo}
              resizeMode="contain"
            />
          </Animated.View>

          {/* Title and description */}
          <Text style={styles.title}>AQUAFOCUS</Text>
          <Text style={styles.tagline}>Dive into productivity</Text>
          <Text style={styles.description}>
            Stay focused with immersive AFK fishing simulation. {'\n'}
            Watch your virtual aquarium grow as you work.
          </Text>

          {/* Buttons */}
          <View style={styles.buttonContainer}>
            <TouchableOpacity
              style={styles.primaryButton}
              onPress={() => navigation.navigate('SignUp')}
              activeOpacity={0.8}>
              <View style={styles.buttonGradient}>
                <View style={styles.buttonIcon}>
                  <View style={styles.fishingRod} />
                  <View style={styles.fishingLine} />
                  <View style={styles.fishingHook} />
                </View>
                <Text style={styles.primaryButtonText}>Start Fishing</Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.secondaryButton}
              onPress={() => navigation.navigate('SignIn')}
              activeOpacity={0.8}>
              <View style={styles.waveIcon}>
                <View style={styles.wave} />
                <View style={[styles.wave, styles.wave2]} />
                <View style={[styles.wave, styles.wave3]} />
              </View>
              <Text style={styles.secondaryButtonText}>Sign In</Text>
            </TouchableOpacity>
          </View>

          {/* Features */}
          <View style={styles.featuresContainer}>
            <View style={styles.feature}>
              <View style={styles.timerIcon}>
                <View style={styles.timerCircle} />
                <View style={styles.timerHand} />
              </View>
              <Text style={styles.featureText}>FOCUS TIMER</Text>
            </View>
            
            <View style={styles.featureSeparator} />
            
            <View style={styles.feature}>
              <View style={styles.fishIcon}>
                <View style={styles.fishBody} />
                <View style={styles.fishTail} />
                <View style={styles.fishEye} />
              </View>
              <Text style={styles.featureText}>COLLECT FISH</Text>
            </View>
            
            <View style={styles.featureSeparator} />
            
            <View style={styles.feature}>
              <View style={styles.trophyIcon}>
                <View style={styles.trophyCup} />
                <View style={styles.trophyBase} />
              </View>
              <Text style={styles.featureText}>EARN REWARDS</Text>
            </View>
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
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  bubblesContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  bubble: {
    position: 'absolute',
    bottom: 0,
    backgroundColor: 'rgba(255, 255, 255, 0.4)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.6)',
  },

  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    paddingTop: 60,
  },
  logoContainer: {
    marginBottom: 20,
  },
  logo: {
    width: 120,
    height: 120,
    shadowColor: '#00D4FF',
    shadowOffset: {width: 0, height: 0},
    shadowOpacity: 0.8,
    shadowRadius: 25,
  },
  title: {
    fontSize: 52,
    fontWeight: '900',
    color: '#FFFFFF',
    marginBottom: 8,
    letterSpacing: 8,
    textShadowColor: '#00D4FF',
    textShadowOffset: {width: 0, height: 0},
    textShadowRadius: 20,
    fontFamily: 'sans-serif-condensed',
    fontVariant: ['small-caps'],
  },
  tagline: {
    fontSize: 19,
    color: '#E0F7FF',
    marginBottom: 12,
    fontStyle: 'italic',
    letterSpacing: 3,
    textShadowColor: 'rgba(0, 0, 0, 0.9)',
    textShadowOffset: {width: 2, height: 2},
    textShadowRadius: 8,
    fontFamily: 'serif',
  },
  description: {
    fontSize: 15,
    color: '#E8F4F8',
    textAlign: 'center',
    marginBottom: 40,
    lineHeight: 24,
    paddingHorizontal: 10,
    letterSpacing: 1.2,
    textShadowColor: 'rgba(0, 0, 0, 0.9)',
    textShadowOffset: {width: 2, height: 2},
    textShadowRadius: 6,
    fontWeight: '400',
    fontFamily: 'sans-serif-light',
  },
  buttonContainer: {
    width: '100%',
    gap: 15,
    marginBottom: 40,
  },
  primaryButton: {
    borderRadius: 12,
    overflow: 'hidden',
    shadowColor: '#00D4FF',
    shadowOffset: {width: 0, height: 6},
    shadowOpacity: 0.6,
    shadowRadius: 12,
    elevation: 8,
  },
  buttonGradient: {
    backgroundColor: '#00A8CC',
    padding: 18,
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 12,
  },
  primaryButtonText: {
    color: '#fff',
    fontSize: 19,
    fontWeight: '800',
    letterSpacing: 1,
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: {width: 1, height: 1},
    textShadowRadius: 3,
  },
  secondaryButton: {
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    padding: 18,
    borderRadius: 12,
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 12,
    borderWidth: 2,
    borderColor: '#00D4FF',
    shadowColor: '#00D4FF',
    shadowOffset: {width: 0, height: 4},
    shadowOpacity: 0.4,
    shadowRadius: 8,
  },
  secondaryButtonText: {
    color: '#00D4FF',
    fontSize: 19,
    fontWeight: '700',
    letterSpacing: 1,
    textShadowColor: 'rgba(0, 0, 0, 0.8)',
    textShadowOffset: {width: 1, height: 1},
    textShadowRadius: 4,
  },
  featuresContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    width: '100%',
    paddingHorizontal: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    paddingVertical: 20,
    borderRadius: 15,
  },
  feature: {
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  featureSeparator: {
    width: 1,
    height: 85,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
  },
  // Custom Icon Styles
  // Fishing Rod Icon
  buttonIcon: {
    width: 24,
    height: 24,
    position: 'relative',
  },
  fishingRod: {
    width: 3,
    height: 20,
    backgroundColor: '#8B4513',
    position: 'absolute',
    left: 8,
    top: 0,
    transform: [{rotate: '45deg'}],
    borderRadius: 2,
  },
  fishingLine: {
    width: 1,
    height: 12,
    backgroundColor: '#E0E0E0',
    position: 'absolute',
    left: 18,
    top: 8,
  },
  fishingHook: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#C0C0C0',
    position: 'absolute',
    left: 17,
    top: 19,
  },
  // Wave Icon
  waveIcon: {
    width: 24,
    height: 18,
    position: 'relative',
  },
  wave: {
    width: 24,
    height: 4,
    backgroundColor: '#00D4FF',
    borderRadius: 2,
    position: 'absolute',
    opacity: 0.8,
  },
  wave2: {
    top: 7,
    opacity: 0.6,
  },
  wave3: {
    top: 14,
    opacity: 0.4,
  },
  // Simple Professional Feature Icons
  timerIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(0, 212, 255, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#00D4FF',
  },
  timerCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#00D4FF',
  },
  timerHand: {
    width: 2,
    height: 8,
    backgroundColor: '#00D4FF',
    position: 'absolute',
    borderRadius: 1,
  },
  fishIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(255, 215, 0, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#FFD700',
  },
  fishBody: {
    width: 20,
    height: 12,
    backgroundColor: '#FFD700',
    borderRadius: 10,
  },
  fishTail: {
    width: 0,
    height: 0,
    backgroundColor: 'transparent',
    borderStyle: 'solid',
    borderLeftWidth: 8,
    borderRightWidth: 0,
    borderBottomWidth: 6,
    borderTopWidth: 6,
    borderLeftColor: '#FFD700',
    borderRightColor: 'transparent',
    borderBottomColor: 'transparent',
    borderTopColor: 'transparent',
    position: 'absolute',
    right: 13,
  },
  fishEye: {
    width: 3,
    height: 3,
    borderRadius: 2,
    backgroundColor: '#000',
    position: 'absolute',
    left: 17,
  },
  trophyIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(0, 255, 127, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#00FF7F',
  },
  trophyCup: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 3,
    borderColor: '#00FF7F',
    backgroundColor: 'transparent',
  },
  trophyBase: {
    width: 6,
    height: 6,
    backgroundColor: '#00FF7F',
    borderRadius: 3,
    position: 'absolute',
  },
  featureIcon: {
    fontSize: 36,
    marginBottom: 8,
    textShadowColor: 'rgba(0, 0, 0, 0.5)',
    textShadowOffset: {width: 1, height: 1},
    textShadowRadius: 3,
  },
  featureText: {
    fontSize: 12,
    color: '#E8F4F8',
    fontWeight: '600',
    letterSpacing: 1,
    textShadowColor: 'rgba(0, 0, 0, 0.9)',
    textShadowOffset: {width: 1, height: 1},
    textShadowRadius: 4,
    fontFamily: 'sans-serif-medium',
  },
});

export default LandingScreen;