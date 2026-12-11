import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, {
  Extrapolation,
  type SharedValue,
  interpolate,
  interpolateColor,
  useAnimatedStyle,
} from 'react-native-reanimated';

interface OnboardingPaginationProps {
  count: number;
  activeIndex?: number;
  progress: SharedValue<number>;
  inputRange: number[];
  accentColors: string[];
  inactiveColor?: string;
  onPress: (index: number) => void;
}

  const BASE_DOT_SIZE = 8;
  const ACTIVE_DOT_WIDTH = 24;
  const DOT_RADIUS = BASE_DOT_SIZE / 2;
  const DEFAULT_ACTIVE_COLOR = '#111827';
  const DEFAULT_INACTIVE_COLOR = 'rgba(17, 24, 39, 0.18)';

  interface PaginationDotProps {
    index: number;
    count: number;
    selected: boolean;
    progress: SharedValue<number>;
inputRange: number[];
accentColors: string[];
inactiveColor: string;
onPress: (index: number) => void;
}

function PaginationDot({
  index,
  count,
  selected,
  progress,
  inputRange,
  accentColors,
  inactiveColor,
  onPress,
}: PaginationDotProps) {
  const animatedDotStyle = useAnimatedStyle(() => {
    const distance =
      count <= 1 ? 0 : Math.min(1, Math.abs(progress.value - index));

    const currentActiveColor =
      accentColors.length > 1 && inputRange.length === accentColors.length
        ? interpolateColor(progress.value, inputRange, accentColors)
        : accentColors[0] ?? DEFAULT_ACTIVE_COLOR;

    const backgroundColor =
      distance <= 0
        ? currentActiveColor
        : distance >= 1
          ? inactiveColor
          : interpolateColor(
            distance,
            [0, 1],
            [currentActiveColor, inactiveColor],
          );

    return {
      width: interpolate(
        distance,
        [0, 1],
        [ACTIVE_DOT_WIDTH, BASE_DOT_SIZE],
        Extrapolation.CLAMP,
      ),
      height: BASE_DOT_SIZE,
      borderRadius: DOT_RADIUS,
      backgroundColor,
    };
  }, [index, count, progress, inputRange, accentColors, inactiveColor]);

  return (
    <Pressable
      onPress={() => onPress(index)}
      accessibilityRole="button"
      accessibilityLabel={`Go to slide ${index + 1} of ${count}`}
      accessibilityState={{ selected }}
      hitSlop={{ top: 10, bottom: 10, left: 4, right: 4 }}
      style={styles.dotSlot}
    >
      <Animated.View style={animatedDotStyle} />
    </Pressable>
  );
}

export function OnboardingPagination({
  count,
  activeIndex = 0,
  progress,
  inputRange,
  accentColors,
  inactiveColor = DEFAULT_INACTIVE_COLOR,
  onPress,
}: OnboardingPaginationProps) {
  if (count <= 0) {
    return null;
  }

  return (
    <View style={styles.container}>
      {Array.from({ length: count }, (_, index) => (
        <PaginationDot
          key={index}
          index={index}
          count={count}
          selected={activeIndex === index}
          progress={progress}
          inputRange={inputRange}
          accentColors={accentColors}
          inactiveColor={inactiveColor}
          onPress={onPress}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dotSlot: {
    width: ACTIVE_DOT_WIDTH,
    height: BASE_DOT_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
