import React from 'react';
import { StyleSheet } from 'react-native';
import type { SharedValue } from 'react-native-reanimated';
import { Pagination } from 'react-native-reanimated-carousel';

interface OnboardingPaginationProps {
  count: number;
  progress: SharedValue<number>;
  activeColor: string;
  inactiveColor?: string;
  onPress: (index: number) => void;
}

export function OnboardingPagination({
  count,
  progress,
  activeColor,
  inactiveColor = 'rgba(17, 24, 39, 0.18)',
  onPress,
}: OnboardingPaginationProps) {
  const dotStyle = React.useMemo(
    () => ({
      ...BASE_DOT_STYLE,
      backgroundColor: inactiveColor,
    }),
    [inactiveColor],
  );

  const activeDotStyle = React.useMemo(
    () => ({
      ...ACTIVE_DOT_STYLE,
      backgroundColor: activeColor,
    }),
    [activeColor],
  );

  return (
    <Pagination
      count={count}
      progress={progress}
      onPress={onPress}
      containerStyle={styles.container}
      dotStyle={dotStyle}
      activeDotStyle={activeDotStyle}
      getItemAccessibilityLabel={(index, total) =>
        `Go to slide ${index + 1} of ${total}`
      }
    />
  );
}

const BASE_DOT_STYLE = {
  width: 8,
  height: 8,
  borderRadius: 4,
};

const ACTIVE_DOT_STYLE = {
  width: 24,
  height: 8,
  borderRadius: 4,
};

const styles = StyleSheet.create({
  container: {
    gap: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
