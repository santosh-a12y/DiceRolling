import React, { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  Extrapolation,
  interpolate,
  type SharedValue,
  useAnimatedStyle,
  useSharedValue,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import type { DiceDisplayMode } from '../../types/dice';
import { DiceFace, type DiceFaceValue } from './DiceFace';

export interface RollStepRequest {
  id: number;
  targetFace: DiceFaceValue;
  durationMs: number;
  isFinalStep: boolean;
}

interface DiceFaceCarouselProps {
  width: number;
  height: number;
  topSafePadding?: number;
  bottomSafePadding?: number;
  slotAFace: number;
  slotBFace: number;
  displayMode?: DiceDisplayMode;
  isRolling: boolean;
  allowLock?: boolean;
  isAnimatingDie: boolean;
  sharedProgress: SharedValue<number>;
  sharedActiveSlot: SharedValue<0 | 1>;
  onTapRoll: () => void;
  onToggleLock?: () => void;
}

export function DiceFaceCarousel({
  width,
  height,
  topSafePadding = 0,
  bottomSafePadding = 0,
  slotAFace,
  slotBFace,
  displayMode = 'dots',
  isRolling,
  allowLock = false,
  isAnimatingDie,
  sharedProgress,
  sharedActiveSlot,
  onTapRoll,
  onToggleLock,
}: DiceFaceCarouselProps) {
  const isAnimating = useSharedValue(isAnimatingDie ? 1 : 0);

  useEffect(() => {
    isAnimating.value = isAnimatingDie ? 1 : 0;
  }, [isAnimatingDie, isAnimating]);

  // When Lock Dice is enabled, tapping toggles lock and touch-to-roll gestures are turned off
  const tapGesture = Gesture.Tap()
    .enabled(!isRolling)
    .onEnd((_event, success) => {
      if (success) {
        if (allowLock) {
          if (onToggleLock) {
            scheduleOnRN(onToggleLock);
          }
        } else {
          scheduleOnRN(onTapRoll);
        }
      }
    });

  const swipeRollGesture = Gesture.Pan()
    .enabled(!isRolling && !allowLock)
    .activeOffsetX([-20, 20])
    .onEnd(event => {
      if (Math.abs(event.translationX) > 20 || Math.abs(event.velocityX) > 250) {
        scheduleOnRN(onTapRoll);
      }
    });

  const composedGesture = allowLock
    ? tapGesture
    : Gesture.Race(tapGesture, swipeRollGesture);

  // Full-screen right-to-left horizontal translateX sliding for Slot A
  const slotAStyle = useAnimatedStyle(() => {
    const p = isAnimating.value === 1 ? sharedProgress.value : 0;
    const isOutgoing = sharedActiveSlot.value === 0;

    if (isOutgoing) {
      const translateX = interpolate(
        p,
        [0, 1],
        [0, -width],
        Extrapolation.CLAMP,
      );
      return {
        zIndex: 1,
        transform: [{ translateX }],
      };
    }

    const translateX = interpolate(
      p,
      [0, 1],
      [width, 0],
      Extrapolation.CLAMP,
    );
    return {
      zIndex: 2,
      transform: [{ translateX }],
    };
  });

  // Full-screen right-to-left horizontal translateX sliding for Slot B
  const slotBStyle = useAnimatedStyle(() => {
    const p = isAnimating.value === 1 ? sharedProgress.value : 0;
    const isOutgoing = sharedActiveSlot.value === 1;

    if (isOutgoing) {
      const translateX = interpolate(
        p,
        [0, 1],
        [0, -width],
        Extrapolation.CLAMP,
      );
      return {
        zIndex: 1,
        transform: [{ translateX }],
      };
    }

    const translateX = interpolate(
      p,
      [0, 1],
      [width, 0],
      Extrapolation.CLAMP,
    );
    return {
      zIndex: 2,
      transform: [{ translateX }],
    };
  });

  return (
    <GestureDetector gesture={composedGesture}>
      <View style={[styles.container, { width, height }]}>
        <Animated.View style={[styles.panelLayer, slotAStyle]}>
          <DiceFace
            value={slotAFace}
            width={width}
            height={height}
            topSafePadding={topSafePadding}
            bottomSafePadding={bottomSafePadding}
            displayMode={displayMode}
          />
        </Animated.View>

        <Animated.View style={[styles.panelLayer, slotBStyle]}>
          <DiceFace
            value={slotBFace}
            width={width}
            height={height}
            topSafePadding={topSafePadding}
            bottomSafePadding={bottomSafePadding}
            displayMode={displayMode}
          />
        </Animated.View>
      </View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'relative',
    overflow: 'hidden',
  },
  panelLayer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
});
