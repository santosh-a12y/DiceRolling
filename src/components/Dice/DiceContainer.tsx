import React, { useMemo, useState } from 'react';
import {
  type LayoutChangeEvent,
  Pressable,
  StyleSheet,
  View,
} from 'react-native';
import type { DiceSettingsConfig, DiceState } from '../../types/dice';
import { getDiceGridLayout } from '../../utils/diceUtils';
import { DiceRollAnimation } from './DiceRollAnimation';

interface DiceContainerProps {
  dice: DiceState[];
  settings: DiceSettingsConfig;
  onRoll: () => void;
  onToggleLock: (id: string) => void;
}

export function DiceContainer({
  dice,
  settings,
  onRoll,
  onToggleLock,
}: DiceContainerProps) {
  const [bounds, setBounds] = useState({ width: 340, height: 360 });

  const handleLayout = (event: LayoutChangeEvent) => {
    const { width, height } = event.nativeEvent.layout;
    if (width > 0 && height > 0) {
      setBounds({ width, height });
    }
  };

  const { columns, dieSize, gap } = useMemo(
    () => getDiceGridLayout(dice.length, bounds.width, bounds.height),
    [dice.length, bounds.width, bounds.height],
  );

  const gridWidth = columns * dieSize + (columns - 1) * gap;
  const maxScatter = Math.min(20, Math.max(6, Math.round(gap * 0.85)));

  return (
    <Pressable
      onPress={settings.tapToRoll ? onRoll : undefined}
      onLayout={handleLayout}
      accessibilityRole="button"
      accessibilityLabel="Dice rolling area. Tap to roll."
      style={styles.arena}
    >
      <View
        style={[
          styles.grid,
          {
            width: gridWidth,
            gap,
          },
        ]}
      >
        {dice.map((die, index) => (
          <DiceRollAnimation
            key={die.id}
            die={die}
            index={index}
            size={dieSize}
            minValue={settings.minValue}
            maxValue={settings.maxValue}
            diceColor={settings.diceColor}
            pipColor={settings.pipColor}
            displayMode={settings.displayMode}
            diceType={settings.diceType}
            animationStyle={settings.animationStyle}
            animationSpeed={settings.animationSpeed}
            maxScatter={maxScatter}
            onToggleLock={onToggleLock}
          />
        ))}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  arena: {
    flex: 1,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'center',
  },
});

