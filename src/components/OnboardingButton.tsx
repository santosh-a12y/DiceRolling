import React from 'react';
import {
  Pressable,
  type StyleProp,
  StyleSheet,
  Text,
  type TextStyle,
  type ViewStyle,
} from 'react-native';
import Animated, { type AnimatedStyle } from 'react-native-reanimated';

interface OnboardingButtonProps {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'ghost';
  animatedContainerStyle?: StyleProp<AnimatedStyle<ViewStyle>>;
  containerStyle?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
  disabled?: boolean;
  accessibilityLabel?: string;
}

export function OnboardingButton({
  label,
  onPress,
  variant = 'primary',
  animatedContainerStyle,
  containerStyle,
  textStyle,
  disabled = false,
  accessibilityLabel,
}: OnboardingButtonProps) {
  const isPrimary = variant === 'primary';

  return (
    <Animated.View
      style={[
        isPrimary ? styles.primaryWrapper : styles.ghostWrapper,
        animatedContainerStyle,
        containerStyle,
      ]}
    >
      <Pressable
        onPress={onPress}
        disabled={disabled}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel ?? label}
        hitSlop={isPrimary ? undefined : 12}
        style={({ pressed }) => [
          isPrimary ? styles.primaryPressable : styles.ghostPressable,
          pressed && !disabled && styles.pressed,
        ]}
      >
        <Text
          style={[
            isPrimary ? styles.primaryText : styles.ghostText,
            textStyle,
          ]}
        >
          {label}
        </Text>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  primaryWrapper: {
    borderRadius: 999,
    overflow: 'hidden',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.14,
    shadowRadius: 12,
    elevation: 4,
  },
  primaryPressable: {
    minHeight: 52,
    minWidth: 132,
    paddingHorizontal: 28,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 0.2,
  },
  ghostWrapper: {
    borderRadius: 999,
  },
  ghostPressable: {
    minHeight: 44,
    paddingHorizontal: 14,
    paddingVertical: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ghostText: {
    fontSize: 15,
    fontWeight: '600',
  },
  pressed: {
    opacity: 0.78,
    transform: [{ scale: 0.97 }],
  },
});

