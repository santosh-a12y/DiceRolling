import React from 'react';
import { StyleSheet, View } from 'react-native';
import {
  DICE_FACE_THEMES,
  DICE_PIP_LAYOUTS,
  type DiceFaceValue,
} from '../../constants/diceFaces';
import { DiceDot } from './DiceDot';

export type { DiceFaceValue };

interface DiceFaceProps {
  value: DiceFaceValue;
  width: number;
  height: number;
  topSafePadding?: number;
  bottomSafePadding?: number;
}

const GRID_CELLS = [0, 1, 2, 3, 4, 5, 6, 7, 8];

export function DiceFace({
  value,
  width,
  height,
  topSafePadding = 0,
  bottomSafePadding = 0,
}: DiceFaceProps) {
  const theme = DICE_FACE_THEMES[value];
  const activeCells = DICE_PIP_LAYOUTS[value];

  const safeHeight = Math.max(height - topSafePadding - bottomSafePadding, 40);
  const minSide = Math.min(width, safeHeight);
  const gridSize = Math.round(minSide * 0.62);
  const cellSize = gridSize / 3;
  // Scale dots down slightly when panels are smaller (many dice) and prevent cell overflow
  const dotRatio = minSide < 120 ? 0.11 : minSide < 200 ? 0.125 : 0.145;
  const dotSize = Math.max(
    5,
    Math.min(Math.floor(cellSize * 0.72), Math.round(minSide * dotRatio)),
  );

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
    </View>
  );
}

const styles = StyleSheet.create({
  panel: {
    alignItems: 'center',
    justifyContent: 'center',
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
