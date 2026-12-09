import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import {
  DICE_PIP_LAYOUTS,
  type DiceFaceValue,
  getDiceFaceTheme,
} from '../../constants/diceFaces';
import type { DiceDisplayMode } from '../../types/dice';
import { DiceDot } from './DiceDot';

export type { DiceFaceValue };

interface DiceFaceProps {
  value: number;
  width: number;
  height: number;
  topSafePadding?: number;
  bottomSafePadding?: number;
  displayMode?: DiceDisplayMode;
}

const GRID_CELLS = [0, 1, 2, 3, 4, 5, 6, 7, 8];

export function DiceFace({
  value,
  width,
  height,
  topSafePadding = 0,
  bottomSafePadding = 0,
  displayMode = 'dots',
}: DiceFaceProps) {
  const theme = getDiceFaceTheme(value);
  const canRenderDots =
    displayMode === 'dots' && value >= 1 && value <= 9;
  const activeCells = canRenderDots ? DICE_PIP_LAYOUTS[value] ?? [] : [];

  const safeHeight = Math.max(height - topSafePadding - bottomSafePadding, 40);
  const minSide = Math.min(width, safeHeight);
  const gridSize = Math.round(minSide * 0.66);
  const cellSize = gridSize / 3;
  // Bold dots while keeping breathing room inside each 3x3 cell
  const dotRatio = minSide < 120 ? 0.135 : minSide < 200 ? 0.15 : 0.175;
  const dotSize = Math.max(
    6,
    Math.min(Math.floor(cellSize * 0.8), Math.round(minSide * dotRatio)),
  );
  const digitCount = String(value).length;
  const numberScale = digitCount >= 3 ? 0.3 : digitCount === 2 ? 0.38 : 0.46;
  const numberFontSize = Math.max(13, Math.round(minSide * numberScale));

  return (
    <View
      style={[
        styles.panel,
        {
          width,
          height,
          paddingTop: topSafePadding,
          paddingBottom: bottomSafePadding,
          backgroundColor: theme.backgroundColor,
        },
      ]}
      accessibilityLabel={`Dice face ${value}`}
    >
      {!canRenderDots ? (
        <Text
          numberOfLines={1}
          adjustsFontSizeToFit
          style={[
            styles.numberText,
            {
              color: theme.dotColor,
              fontSize: numberFontSize,
              lineHeight: Math.round(numberFontSize * 1.1),
            },
          ]}
        >
          {value}
        </Text>
      ) : (
        <View
          style={[
            styles.grid,
            {
              width: gridSize,
              height: gridSize,
            },
          ]}
        >
          {GRID_CELLS.map(cellIndex => {
            const isVisible = activeCells.includes(cellIndex);
            return (
              <View
                key={cellIndex}
                style={[
                  styles.cell,
                  {
                    width: cellSize,
                    height: cellSize,
                  },
                ]}
              >
                {isVisible ? (
                  <DiceDot size={dotSize} color={theme.dotColor} />
                ) : null}
              </View>
            );
          })}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  panel: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  numberText: {
    fontWeight: '800',
    textAlign: 'center',
    includeFontPadding: false,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cell: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
