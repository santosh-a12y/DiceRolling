import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { ANIMATION_SPEED_MS } from '../../constants/diceConfig';
import { useDiceAnimation } from '../../hooks/useDiceAnimation';
import type {
  DiceAnimationSpeed,
  DiceAnimationStyle,
  DiceDisplayMode,
  DicePresetType,
  DiceState,
} from '../../types/dice';
import { rollDieValue } from '../../utils/diceUtils';
import { Dice } from './Dice';

interface DiceRollAnimationProps {
  die: DiceState;
  index: number;
  size: number;
  minValue: number;
  maxValue: number;
  diceColor: string;
  pipColor: string;
  displayMode: DiceDisplayMode;
  diceType: DicePresetType;
  animationStyle: DiceAnimationStyle;
  animationSpeed: DiceAnimationSpeed;
  maxScatter: number;
  onToggleLock: (id: string) => void;
}

function DiceRollAnimationInner({
  die,
  index,
  size,
  minValue,
  maxValue,
  diceColor,
  pipColor,
  displayMode,
  diceType,
  animationStyle,
  animationSpeed,
  maxScatter,
  onToggleLock,
}: DiceRollAnimationProps) {
  const [displayedValue, setDisplayedValue] = useState(die.value);

  const { dieAnimatedStyle, shadowAnimatedStyle } = useDiceAnimation({
    rollTrigger: die.rollTrigger,
    isLocked: die.isLocked,
    index,
    animationStyle,
    animationSpeed,
    maxScatter,
  });

  // Cycle intermediate values while tumbling, then settle on the exact generated value
  useEffect(() => {
    if (
      die.rollTrigger === 0 ||
      die.isLocked ||
      animationStyle === 'none'
    ) {
      setDisplayedValue(die.value);
      return;
    }

    const totalMs = ANIMATION_SPEED_MS[animationSpeed] + (index % 5) * 32;
    const revealAtMs = Math.round(totalMs * 0.68);
    const stepMs = Math.max(55, Math.round(totalMs / 9));

    const interval = setInterval(() => {
      setDisplayedValue(rollDieValue(minValue, maxValue));
    }, stepMs);

    const revealTimer = setTimeout(() => {
      clearInterval(interval);
      setDisplayedValue(die.value);
    }, revealAtMs);

    return () => {
      clearInterval(interval);
      clearTimeout(revealTimer);
    };
  }, [
    die.rollTrigger,
    die.value,
    die.isLocked,
    minValue,
    maxValue,
    animationStyle,
    animationSpeed,
    index,
  ]);

  const depthOffset = Math.max(4, Math.round(size * 0.085));
  const shadowRadius = Math.round(size * 0.22);

  return (
    <Pressable
      onPress={() => onToggleLock(die.id)}
      accessibilityRole="button"
      accessibilityLabel={`Die ${index + 1}, value ${die.value}, ${
        die.isLocked ? 'locked' : 'unlocked'
      }. Tap to ${die.isLocked ? 'unlock' : 'lock'}.`}
      style={[
        styles.slot,
        {
          width: size,
          height: size + depthOffset + 6,
        },
      ]}
    >
      {/* Dynamic tabletop shadow */}
      <Animated.View
        pointerEvents="none"
        style={[
          styles.shadow,
          {
            width: size * 0.9,
            height: size * 0.88,
            top: depthOffset + 5,
            borderRadius: shadowRadius,
          },
          shadowAnimatedStyle,
        ]}
      />

      {/* 3D Animated Die */}
      <Animated.View style={dieAnimatedStyle}>
        <View>
          <Dice
            value={displayedValue}
            size={size}
            diceColor={diceColor}
            pipColor={pipColor}
            displayMode={displayMode}
            diceType={diceType}
            isLocked={die.isLocked}
          />
        </View>
      </Animated.View>
    </Pressable>
  );
}

export const DiceRollAnimation = React.memo(DiceRollAnimationInner);

const styles = StyleSheet.create({
  slot: {
    alignItems: 'center',
    justifyContent: 'flex-start',
  },
  shadow: {
    position: 'absolute',
    backgroundColor: '#000000',
  },
});
