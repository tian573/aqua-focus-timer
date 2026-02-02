// src/components/MiniAquarium.js
import React, {useEffect, useRef, useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  Image,
  Dimensions,
  Pressable,
} from 'react-native';
import {FISH_IMAGES} from '../data/fishImages';
import soundService from '../services/soundService';

const {width} = Dimensions.get('window');
const AQUARIUM_WIDTH = width - 80; 
const AQUARIUM_HEIGHT = 180;
const BASE_FISH_SIZE = 50;

// Create an Animated Pressable so the "Touch Area" moves WITH the fish
const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

const FISH_SIZE_CONFIG = {
  // ... (Paste your full config here or keep existing)
  'wg_c1': 0.7, 'wg_c2': 0.9, 'wg_u1': 1.0, 'wg_u1_mutation': 1.2,
  'wg_u2': 1.1, 'wg_r1': 1.3, 'wg_r1_mutation': 1.5, 'wg_r2': 1.4,
  'wg_e1': 1.6, 'wg_e2': 1.8, 'wg_e2_mutation': 2.2, 'wg_l1': 2.0,
  'wg_l2': 2.3, 'wg_l2_mutation': 2.8, 
  'sg_c1': 0.6, 'sg_c2': 0.8, 'sg_u1': 0.9, 'sg_u2': 1.2,
  'sg_r1': 1.3, 'sg_r2': 1.5, 'sg_e1': 1.7, 'sg_e2': 2.0,
  'sg_l1': 2.2, 'sg_l2': 2.5,
  'dt_c1': 0.8, 'dt_c2': 0.7, 'dt_u1': 1.0, 'dt_u2': 1.4,
  'dt_r1': 1.2, 'dt_r2': 1.6, 'dt_e1': 1.9, 'dt_e2': 1.8,
  'dt_l1': 2.4, 'dt_l1_mutation': 3.0, 'dt_l2': 2.6,
  'ca_c1': 0.5, 'ca_c2': 0.6, 'ca_u1': 1.0, 'ca_u2': 1.1,
  'ca_r1': 1.5, 'ca_r2': 1.7, 'ca_r2_mutation': 2.0, 'ca_e1': 2.1,
  'ca_e2': 1.6, 'ca_e2_mutation': 2.3, 'ca_l1': 3.5, 'ca_l2': 2.8,
  'myth_1': 2.1, 'myth_1_mutation': 4.0, 'myth_2': 3.2,
  'myth_3': 2.5, 'myth_4': 2.9,
};

const getFishSize = (fish) => {
  const sizeMultiplier = FISH_SIZE_CONFIG[fish.id] || 1.0;
  return BASE_FISH_SIZE * sizeMultiplier;
};

const Bubble = ({startX, startY, onComplete}) => {
  const translateY = useRef(new Animated.Value(0)).current;
  const translateX = useRef(new Animated.Value(0)).current;
  const opacity = useRef(new Animated.Value(0.8)).current;
  const scale = useRef(new Animated.Value(0.5)).current;

  useEffect(() => {
    const driftAmount = (Math.random() - 0.5) * 30;
    Animated.parallel([
      Animated.timing(translateY, {
        toValue: -100,
        duration: 2000 + Math.random() * 1000,
        useNativeDriver: true,
      }),
      Animated.timing(translateX, {
        toValue: driftAmount,
        duration: 2000 + Math.random() * 1000,
        useNativeDriver: true,
      }),
      Animated.timing(opacity, {
        toValue: 0,
        duration: 2000,
        useNativeDriver: true,
      }),
      Animated.timing(scale, {
        toValue: 1,
        duration: 1500,
        useNativeDriver: true,
      }),
    ]).start(() => {
      onComplete();
    });
  }, []);

  return (
    <Animated.View
      style={[
        styles.bubble,
        {
          left: startX,
          top: startY,
          opacity,
          transform: [{translateY}, {translateX}, {scale}],
        },
      ]}
    />
  );
};

const SwimmingFish = ({fish, index}) => {
  const fishSize = getFishSize(fish);
  
  // Animation Values
  const position = useRef(new Animated.Value(0)).current;
  const verticalPosition = useRef(new Animated.Value(0)).current;
  const scaleX = useRef(new Animated.Value(1)).current;
  
  // Ref for tracking current position without re-renders
  const currentPosRef = useRef({ x: 0, y: 0 });
  const [bubbles, setBubbles] = useState([]);

  useEffect(() => {
    // OPTIMIZED FOR 5 FISH: Divide into 5 lanes instead of 3
    const safeHeight = Math.max(0, AQUARIUM_HEIGHT - fishSize - 20); 
    const slotHeight = safeHeight / 5; // Changed from 3 to 5 lanes
    
    // Each fish gets its own lane (0-4) to prevent overlap
    const laneIndex = index % 5;
    const initialY = laneIndex * slotHeight + (Math.random() * 8); // Reduced random offset
    
    verticalPosition.setValue(initialY);
    
    // Stagger starting positions horizontally
    const startX = (index * 70) % (AQUARIUM_WIDTH - fishSize);
    currentPosRef.current = { x: startX, y: initialY };

    // Stagger animation start times more for 5 fish
    const startDelay = index * 800; // Slightly faster stagger
    const swimDuration = 7000 + (index * 1500); // Varied speeds
    
    // Reduced vertical movement to stay in lanes
    const verticalRange = Math.min(20, slotHeight * 0.6); // Stay mostly in lane

    const timeout = setTimeout(() => {
      startSwimming(swimDuration, verticalRange, startX);
    }, startDelay);

    const posListener = position.addListener(({value}) => { currentPosRef.current.x = value; });
    const vertListener = verticalPosition.addListener(({value}) => { currentPosRef.current.y = value; });

    return () => {
      clearTimeout(timeout);
      position.stopAnimation();
      verticalPosition.stopAnimation();
      position.removeListener(posListener);
      verticalPosition.removeListener(vertListener);
    };
  }, [fishSize]);

  const startSwimming = (duration, vRange, startX) => {
    const goingRight = Math.random() > 0.5;
    if (goingRight) {
      position.setValue(startX);
      scaleX.setValue(1);
      swimRight(duration, vRange);
    } else {
      position.setValue(AQUARIUM_WIDTH - fishSize - startX);
      scaleX.setValue(-1);
      swimLeft(duration, vRange);
    }
  };

  const swimRight = (duration, vRange) => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(verticalPosition, { toValue: vRange, duration: 2000, useNativeDriver: true }),
        Animated.timing(verticalPosition, { toValue: 0, duration: 2000, useNativeDriver: true }),
      ])
    ).start();

    Animated.sequence([
      Animated.timing(position, { toValue: AQUARIUM_WIDTH - fishSize, duration: duration, useNativeDriver: true }),
      Animated.timing(scaleX, { toValue: -1, duration: 200, useNativeDriver: true }),
    ]).start(() => swimLeft(duration, vRange));
  };

  const swimLeft = (duration, vRange) => {
    Animated.sequence([
      Animated.timing(position, { toValue: 0, duration: duration, useNativeDriver: true }),
      Animated.timing(scaleX, { toValue: 1, duration: 200, useNativeDriver: true }),
    ]).start(() => swimRight(duration, vRange));
  };

  const handleFishPress = () => {
    soundService.playBubble();
    const {x, y} = currentPosRef.current;
    
    const bubbleCount = 3 + Math.floor(Math.random() * 3);
    const newBubbles = [];
    for (let i = 0; i < bubbleCount; i++) {
      newBubbles.push({
        id: Date.now() + Math.random(),
        x: x + fishSize / 2 + (Math.random() - 0.5) * 20,
        y: y + fishSize / 2 + (Math.random() - 0.5) * 10,
      });
    }
    setBubbles(prev => [...prev, ...newBubbles]);
  };

  const removeBubble = (bubbleId) => {
    setBubbles(prev => prev.filter(b => b.id !== bubbleId));
  };

  return (
    <>
      <AnimatedPressable
        onPress={handleFishPress}
        android_disableSound={true}
        // HITSLOP: This adds 30px invisible padding to every side of the fish
        // Making it MUCH easier to tap.
        hitSlop={{top: 30, bottom: 30, left: 30, right: 30}}
        style={[
          styles.fishContainer,
          {
            width: fishSize,
            height: fishSize,
            transform: [
              {translateX: position},
              {translateY: verticalPosition},
              {scaleX: scaleX},
            ],
          },
        ]}>
        <Image
          source={FISH_IMAGES[fish.id]}
          style={styles.fishImage}
          resizeMode="contain"
        />
      </AnimatedPressable>

      {bubbles.map(bubble => (
        <Bubble
          key={bubble.id}
          startX={bubble.x}
          startY={bubble.y}
          onComplete={() => removeBubble(bubble.id)}
        />
      ))}
    </>
  );
};

const MiniAquarium = ({favoriteFish}) => {
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(fadeAnim, {toValue: 1, duration: 800, useNativeDriver: true}).start();
  }, []);

  return (
    <Animated.View style={[styles.container, {opacity: fadeAnim}]}>
      {favoriteFish && favoriteFish.length > 0 ? (
        favoriteFish.map((fish, index) => (
          <SwimmingFish key={fish.id} fish={fish} index={index} />
        ))
      ) : (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>
            Tandai ikan sebagai favorit untuk menampilkannya di sini!
          </Text>
        </View>
      )}
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
    height: '100%',
    position: 'relative',
  },
  fishContainer: {
    position: 'absolute',
    top: 0, 
    left: 0,
    zIndex: 10,
  },
  fishImage: {
    width: '100%',
    height: '100%',
  },
  bubble: {
    position: 'absolute',
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: 'rgba(173, 216, 230, 0.6)',
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.8)',
    zIndex: 20, 
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 30,
  },
  emptyText: {
    fontSize: 14,
    color: '#B0E0E6',
    textAlign: 'center',
    fontStyle: 'italic',
  },
});

export default MiniAquarium;