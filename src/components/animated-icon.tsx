
import * as SplashScreen from 'expo-splash-screen';
import { useState } from 'react';
import {
  Dimensions,
  StyleSheet,
  View,
  Text,
} from 'react-native';

import Animated, {
  Easing,
  Keyframe,
} from 'react-native-reanimated';

import { scheduleOnRN } from 'react-native-worklets';

const INITIAL_SCALE_FACTOR =
  Dimensions.get('screen').height / 90;

const DURATION = 600;

// HIỆU ỨNG SPLASH SCREEN
export function AnimatedSplashOverlay() {
  const [animate, setAnimate] = useState(false);
  const [visible, setVisible] = useState(true);

  if (!visible) return null;

  const splashKeyframe = new Keyframe({
    0: {
      transform: [{ scale: 1 }],
      opacity: 1,
    },
    20: {
      opacity: 1,
    },
    70: {
      opacity: 0,
      easing: Easing.elastic(0.7),
    },
    100: {
      opacity: 0,
      transform: [{ scale: 1 }],
      easing: Easing.elastic(0.7),
    },
  });

  const logo = (
    <View style={styles.logoCircle}>
      <Text style={styles.logoText}>M</Text>
    </View>
  );

  return animate ? (
    <Animated.View
      entering={splashKeyframe
        .duration(DURATION)
        .withCallback((finished) => {
          'worklet';

          if (finished) {
            scheduleOnRN(setVisible, false);
          }
        })}
      style={styles.splashOverlay}
    >
      {logo}
    </Animated.View>
  ) : (
    <View
      onLayout={() => {
        SplashScreen.hideAsync().finally(() => {
          setAnimate(true);
        });
      }}
      style={styles.splashOverlay}
    >
      {logo}
    </View>
  );
}

// CÁC HIỆU ỨNG ANIMATION
const keyframe = new Keyframe({
  0: {
    transform: [{ scale: INITIAL_SCALE_FACTOR }],
  },
  100: {
    transform: [{ scale: 1 }],
    easing: Easing.elastic(0.7),
  },
});

const logoKeyframe = new Keyframe({
  0: {
    transform: [{ scale: 1.3 }],
    opacity: 0,
  },
  40: {
    transform: [{ scale: 1.3 }],
    opacity: 0,
    easing: Easing.elastic(0.7),
  },
  100: {
    opacity: 1,
    transform: [{ scale: 1 }],
    easing: Easing.elastic(0.7),
  },
});

const glowKeyframe = new Keyframe({
  0: {
    transform: [{ rotateZ: '0deg' }],
  },
  100: {
    transform: [{ rotateZ: '7200deg' }],
  },
});

// ICON ANIMATION
export function AnimatedIcon() {
  return (
    <View style={styles.iconContainer}>

      <Animated.View
        entering={glowKeyframe.duration(60 * 1000 * 4)}
        style={styles.glow}
      />

      <Animated.View
        entering={keyframe.duration(DURATION)}
        style={styles.background}
      />

      <Animated.View
        style={styles.imageContainer}
        entering={logoKeyframe.duration(DURATION)}
      >
        <Text style={styles.iconLogo}>M</Text>
      </Animated.View>

    </View>
  );
}

// GIAO DIỆN
const styles = StyleSheet.create({
  imageContainer: {
    justifyContent: 'center',
    alignItems: 'center',
  },

  glow: {
    width: 201,
    height: 201,
    position: 'absolute',
    borderRadius: 110,
    backgroundColor: 'rgba(117, 185, 223, 0.18)',
  },

  iconContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    width: 128,
    height: 128,
    zIndex: 100,
  },

  background: {
    borderRadius: 40,
    backgroundColor: '#75B9DF',
    width: 128,
    height: 128,
    position: 'absolute',
  },

  iconLogo: {
    fontSize: 52,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },

  logoCircle: {
    width: 76,
    height: 71,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
  },

  logoText: {
    fontSize: 42,
    fontWeight: 'bold',
    color: '#75B9DF',
  },

  splashOverlay: {
   position: 'absolute',
top: 0,
left: 0,
right: 0,
bottom: 0,
    backgroundColor: '#208AEF',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1000,
  },
});

