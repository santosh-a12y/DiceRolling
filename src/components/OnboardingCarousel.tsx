import React from 'react';
import { StyleSheet, View } from 'react-native';
import type { SharedValue } from 'react-native-reanimated';
import { Carousel, type CarouselRef } from 'react-native-reanimated-carousel';
import type { OnboardingSlideData } from '../types/onboarding';
import { OnboardingSlide } from './OnboardingSlide';

interface OnboardingCarouselProps {
  carouselRef: React.RefObject<CarouselRef | null>;
  slides: OnboardingSlideData[];
  width: number;
  height: number;
  progress: SharedValue<number>;
  onSnapToItem: (index: number) => void;
}

export function OnboardingCarousel({
  carouselRef,
  slides,
  width,
  height,
  progress,
  onSnapToItem,
}: OnboardingCarouselProps) {
  const illustrationSize = Math.min(width * 0.66, height * 0.36, 260);

  return (
    <View style={styles.wrapper}>
      <Carousel
        ref={carouselRef}
        data={slides}
        loop={false}
        overscrollEnabled={false}
        snapMode="page"
        itemSize={width}
        progress={progress}
        renderWindowSize={3}
        onSnapToItem={onSnapToItem}
        keyExtractor={item => item.id}
        style={styles.carousel}
        renderItem={({ item, relativeProgress }) => (
          <OnboardingSlide
            item={item}
            relativeProgress={relativeProgress}
            width={width}
            illustrationSize={illustrationSize}
          />
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    flex: 1,
    width: '100%',
  },
  carousel: {
    flex: 1,
    width: '100%',
  },
});

