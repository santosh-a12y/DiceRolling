import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  Extrapolation,
  interpolate,
  type SharedValue,
  useAnimatedStyle,
} from 'react-native-reanimated';
import type { OnboardingSlideData } from '../types/onboarding';

interface OnboardingSlideProps {
  item: OnboardingSlideData;
  relativeProgress: SharedValue<number>;
  width: number;
  illustrationSize: number;
}

export function OnboardingSlide({
  item,
  relativeProgress,
  width,
  illustrationSize,
}: OnboardingSlideProps) {
  const { Illustration } = item;

  // Illustration lags behind page scroll for layered depth
  const artworkStyle = useAnimatedStyle(() => {
    const progress = relativeProgress.value;
    const translateX = interpolate(
      progress,
      [-1, 0, 1],
      [-width * 0.4, 0, width * 0.4],
      Extrapolation.CLAMP,
    );
    const scale = interpolate(
      progress,
      [-1, 0, 1],
      [0.84, 1, 0.84],
      Extrapolation.CLAMP,
    );
    const opacity = interpolate(
      progress,
      [-1, -0.55, 0, 0.55, 1],
      [0, 0.45, 1, 0.45, 0],
      Extrapolation.CLAMP,
    );

    return {
      opacity,
      transform: [{ translateX }, { scale }],
    };
  });

  // Title leads the page scroll
  const titleStyle = useAnimatedStyle(() => {
    const progress = relativeProgress.value;
    const translateX = interpolate(
      progress,
      [-1, 0, 1],
      [width * 0.25, 0, -width * 0.25],
      Extrapolation.CLAMP,
    );
    const translateY = interpolate(
      progress,
      [-1, 0, 1],
      [12, 0, 12],
      Extrapolation.CLAMP,
    );
    const opacity = interpolate(
      progress,
      [-0.8, -0.35, 0, 0.35, 0.8],
      [0, 0.5, 1, 0.5, 0],
      Extrapolation.CLAMP,
    );

    return {
      opacity,
      transform: [{ translateX }, { translateY }],
    };
  });

  // Description leads slightly further for staggered typography
  const descriptionStyle = useAnimatedStyle(() => {
    const progress = relativeProgress.value;
    const translateX = interpolate(
      progress,
      [-1, 0, 1],
      [width * 0.45, 0, -width * 0.45],
      Extrapolation.CLAMP,
    );
    const translateY = interpolate(
      progress,
      [-1, 0, 1],
      [18, 0, 18],
      Extrapolation.CLAMP,
    );
    const opacity = interpolate(
      progress,
      [-0.75, -0.3, 0, 0.3, 0.75],
      [0, 0.4, 1, 0.4, 0],
      Extrapolation.CLAMP,
    );

    return {
      opacity,
      transform: [{ translateX }, { translateY }],
    };
  });

  return (
    <View style={[styles.container, { width }]}>
      <Animated.View style={[styles.illustrationWrapper, artworkStyle]}>
        <Illustration
          size={illustrationSize}
          accentColor={item.accentColor}
          secondaryColor={item.accentSecondaryColor}
        />
      </Animated.View>

      <View style={styles.textBlock}>
        <Animated.View style={titleStyle}>
          <Text style={[styles.title, { color: item.inkColor }]}>
            {item.title}
          </Text>
        </Animated.View>

        <Animated.View style={descriptionStyle}>
          <Text
            style={[styles.description, { color: item.secondaryInkColor }]}
          >
            {item.description}
          </Text>
        </Animated.View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
  },
  illustrationWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 36,
  },
  textBlock: {
    width: '100%',
    maxWidth: 360,
    alignItems: 'center',
  },
  title: {
    fontSize: 34,
    lineHeight: 40,
    fontWeight: '800',
    letterSpacing: -0.6,
    textAlign: 'center',
    marginBottom: 14,
  },
  description: {
    fontSize: 16,
    lineHeight: 24,
    fontWeight: '400',
    textAlign: 'center',
    paddingHorizontal: 8,
  },
});

