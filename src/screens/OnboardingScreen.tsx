import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { StatusBar, StyleSheet, View, useWindowDimensions } from 'react-native';
import Animated, {
  Extrapolation,
  cancelAnimation,
  interpolate,
  interpolateColor,
  useAnimatedStyle,
  useSharedValue,
} from 'react-native-reanimated';
import type { CarouselRef } from 'react-native-reanimated-carousel';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { OnboardingButton } from '../components/OnboardingButton';
import { OnboardingCarousel } from '../components/OnboardingCarousel';
import { OnboardingPagination } from '../components/OnboardingPagination';
import { ONBOARDING_SLIDES } from '../constants/onboardingData';
import type { OnboardingSlideData } from '../types/onboarding';

export interface OnboardingScreenProps {
  slides?: OnboardingSlideData[];
  /**
   * Callback invoked when the user presses "Get Started" on the final slide.
   * Wire this to your navigation action (e.g., navigation.replace('Home')).
   */
  onComplete?: () => void;
}

export function OnboardingScreen({
  slides = ONBOARDING_SLIDES,
  onComplete,
}: OnboardingScreenProps) {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const carouselRef = useRef<CarouselRef>(null);
  const progress = useSharedValue(0);
  const [activeIndex, setActiveIndex] = useState(0);

  const lastIndex = Math.max(slides.length - 1, 0);
  const isLastSlide = activeIndex >= lastIndex;
  const activeSlide = slides[activeIndex] ?? slides[0];

  const { inputRange, backgroundColors, accentColors } = useMemo(() => {
    const indices = slides.map((_, idx) => idx);
    return {
      inputRange: indices.length > 1 ? indices : [0, 1],
      backgroundColors:
        slides.length > 1
          ? slides.map(s => s.backgroundColor)
          : [slides[0]?.backgroundColor ?? '#FFFFFF', '#FFFFFF'],
      accentColors:
        slides.length > 1
          ? slides.map(s => s.accentColor)
          : [slides[0]?.accentColor ?? '#111827', '#111827'],
    };
  }, [slides]);

  useEffect(() => {
    return () => {
      cancelAnimation(progress);
    };
  }, [progress]);

  const animatedBackgroundStyle = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(
      progress.value,
      inputRange,
      backgroundColors,
    ),
  }));

  const animatedButtonStyle = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(
      progress.value,
      inputRange,
      accentColors,
    ),
  }));

  const animatedSkipStyle = useAnimatedStyle(() => {
    const opacity =
      lastIndex > 0
        ? interpolate(
            progress.value,
            [Math.max(lastIndex - 1, 0), lastIndex],
            [1, 0],
            Extrapolation.CLAMP,
          )
        : 0;
    return { opacity };
  });

  const handleSnapToItem = useCallback((index: number) => {
    setActiveIndex(index);
  }, []);

  const handleSkip = useCallback(() => {
    if (isLastSlide) {
      return;
    }
    carouselRef.current?.scrollTo({ index: lastIndex, animated: true });
  }, [isLastSlide, lastIndex]);

  const handleNext = useCallback(() => {
    if (isLastSlide) {
      onComplete?.();
      return;
    }
    carouselRef.current?.next({ animated: true });
  }, [isLastSlide, onComplete]);

  const handlePaginationPress = useCallback((index: number) => {
    carouselRef.current?.scrollTo({ index, animated: true });
  }, []);

  if (!activeSlide) {
    return null;
  }

  return (
    <Animated.View
      style={[
        styles.root,
        animatedBackgroundStyle,
        {
          paddingTop: insets.top,
          paddingBottom: Math.max(insets.bottom, 16),
        },
      ]}
    >
      <StatusBar barStyle="dark-content" />

      {/* Top bar with Skip action */}
      <View style={styles.topBar}>
        <View
          style={styles.skipContainer}
          pointerEvents={isLastSlide ? 'none' : 'auto'}
        >
          <OnboardingButton
            label="Skip"
            variant="ghost"
            onPress={handleSkip}
            disabled={isLastSlide}
            animatedContainerStyle={animatedSkipStyle}
            textStyle={{ color: activeSlide.secondaryInkColor }}
            accessibilityLabel="Skip to the final onboarding slide"
          />
        </View>
      </View>

      {/* Main horizontal parallax carousel */}
      <OnboardingCarousel
        carouselRef={carouselRef}
        slides={slides}
        width={width}
        height={height}
        progress={progress}
        onSnapToItem={handleSnapToItem}
      />

      {/* Bottom pagination and Next / Get Started controls */}
      <View style={styles.footer}>
        <OnboardingPagination
          count={slides.length}
          activeIndex={activeIndex}
          progress={progress}
          inputRange={inputRange}
          accentColors={accentColors}
          onPress={handlePaginationPress}
        />

        <View style={styles.actionRow}>
          {isLastSlide ? (
            <OnboardingButton
              label="Get Started"
              variant="primary"
              onPress={handleNext}
              animatedContainerStyle={animatedButtonStyle}
              containerStyle={styles.getStartedButton}
              accessibilityLabel="Get Started"
            />
          ) : (
            <OnboardingButton
              label="Next"
              variant="primary"
              onPress={handleNext}
              animatedContainerStyle={animatedButtonStyle}
              accessibilityLabel="Next slide"
            />
          )}
        </View>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  topBar: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 8,
    minHeight: 52,
  },
  skipContainer: {
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
  footer: {
    width: '100%',
    paddingHorizontal: 24,
    paddingTop: 12,
    paddingBottom: 12,
    gap: 24,
    alignItems: 'center',
  },
  actionRow: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  getStartedButton: {
    minWidth: 200,
  },
});
