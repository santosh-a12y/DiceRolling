import { PixelRatio } from 'react-native';
import { MAX_DICE_COUNT, MIN_DICE_COUNT } from '../constants/diceConfig';
import type { DiceGridMode, DiceState } from '../types/dice';

/**
 * Generates a uniform random integer in [min, max] inclusive.
 */
export function rollDieValue(min: number, max: number): number {
  const safeMin = Math.ceil(Math.min(min, max));
  const safeMax = Math.floor(Math.max(min, max));
  return Math.floor(Math.random() * (safeMax - safeMin + 1)) + safeMin;
}

/**
 * Creates an initial array of dice with stable IDs.
 */
export function createDiceList(
  count: number,
  min: number,
  max: number,
): DiceState[] {
  const clamped = Math.max(MIN_DICE_COUNT, Math.min(MAX_DICE_COUNT, count));
  return Array.from({ length: clamped }, (_, index) => ({
    id: `die-${index}`,
    value: rollDieValue(min, max),
    isLocked: false,
    rollTrigger: 0,
  }));
}

/**
 * Resizes an existing dice list while preserving values and lock state for existing dice.
 */
export function resizeDiceList(
  current: DiceState[],
  nextCount: number,
  min: number,
  max: number,
): DiceState[] {
  const clamped = Math.max(MIN_DICE_COUNT, Math.min(MAX_DICE_COUNT, nextCount));
  if (clamped === current.length) {
    return current;
  }
  if (clamped < current.length) {
    return current.slice(0, clamped);
  }
  const extra = Array.from(
    { length: clamped - current.length },
    (_, offset) => ({
      id: `die-${current.length + offset}`,
      value: rollDieValue(min, max),
      isLocked: false,
      rollTrigger: 0,
    }),
  );
  return [...current, ...extra];
}

/**
 * Computes the total sum of all dice values.
 */
export function calculateDiceTotal(dice: DiceState[]): number {
  return dice.reduce((sum, die) => sum + die.value, 0);
}

/**
 * Darkens or lightens a hex color by percentage (-100 to 100) for 3D bevel shading.
 */
export function shadeHexColor(hex: string, percent: number): string {
  const normalized = hex.replace('#', '');
  if (normalized.length !== 6) {
    return hex;
  }
  const rRaw = parseInt(normalized.slice(0, 2), 16);
  const gRaw = parseInt(normalized.slice(2, 4), 16);
  const bRaw = parseInt(normalized.slice(4, 6), 16);
  if (Number.isNaN(rRaw) || Number.isNaN(gRaw) || Number.isNaN(bRaw)) {
    return hex;
  }
  const amt = Math.round(2.55 * percent);
  const clamp = (val: number) =>
    Math.max(0, Math.min(255, val)).toString(16).padStart(2, '0');
  return `#${clamp(rRaw + amt)}${clamp(gRaw + amt)}${clamp(bRaw + amt)}`;
}

export function getMultiPanelGridShape(
  count: number,
  screenWidth: number,
  screenHeight: number,
  gridMode: DiceGridMode = 'auto',
): { cols: number; rows: number } {
  if (count <= 1) {
    return { cols: 1, rows: 1 };
  }

  if (gridMode === '5col') {
    const cols = Math.min(count, 5);
    return { cols, rows: Math.ceil(count / cols) };
  }

  if (gridMode === '4col') {
    const cols = Math.min(count, 4);
    return { cols, rows: Math.ceil(count / cols) };
  }

  const isLandscape = screenWidth > screenHeight;
  if (count === 2) {
    return isLandscape ? { cols: 2, rows: 1 } : { cols: 1, rows: 2 };
  }
  if (count === 3) {
    return isLandscape ? { cols: 3, rows: 1 } : { cols: 1, rows: 3 };
  }
  if (count === 4) {
    return { cols: 2, rows: 2 };
  }
  if (count <= 6) {
    return isLandscape ? { cols: 3, rows: 2 } : { cols: 2, rows: 3 };
  }
  if (count <= 9) {
    return { cols: 3, rows: 3 };
  }
  if (count <= 12) {
    return isLandscape ? { cols: 4, rows: 3 } : { cols: 3, rows: 4 };
  }

  const cols = isLandscape ? 6 : 4;
  const rows = Math.ceil(count / cols);
  return { cols, rows };
}

function getPixelAlignedSegment(
  totalSize: number,
  segmentCount: number,
  segmentIndex: number,
): number {
  if (totalSize <= 0) {
    return 0;
  }
  if (segmentCount <= 1) {
    return totalSize;
  }
  const start =
    segmentIndex === 0
      ? 0
      : PixelRatio.roundToNearestPixel(
          (totalSize * segmentIndex) / segmentCount,
        );
  const end =
    segmentIndex === segmentCount - 1
      ? totalSize
      : PixelRatio.roundToNearestPixel(
          (totalSize * (segmentIndex + 1)) / segmentCount,
        );
  return Math.max(0, end - start);
}

/**
 * Computes edge-to-edge full-screen panel dimensions for N dice (1..40).
 * Every row gets an equal pixel-aligned visible height within the safe area (`screenHeight - topInset - bottomInset`),
 * while the top row extends by `topInset` into the status bar and the bottom row extends by `bottomInset`
 * into the bottom navigation area.
 */
export function getMultiPanelDimensions(
  count: number,
  index: number,
  screenWidth: number,
  screenHeight: number,
  topInset = 0,
  bottomInset = 0,
  gridMode: DiceGridMode = 'auto',
): { width: number; height: number } {
  if (count <= 1) {
    return { width: screenWidth, height: screenHeight };
  }

  const { cols, rows } = getMultiPanelGridShape(
    count,
    screenWidth,
    screenHeight,
    gridMode,
  );

  const safeHeight = Math.max(screenHeight - topInset - bottomInset, rows * 40);

  const rowIndex = Math.floor(index / cols);
  const colIndex = index % cols;
  const isTopRow = rowIndex === 0;
  const isLastRow = rowIndex === rows - 1;
  const itemsInLastRow = count - (rows - 1) * cols;
  const rowCols = isLastRow && itemsInLastRow > 0 ? itemsInLastRow : cols;

  const baseRowHeight = getPixelAlignedSegment(safeHeight, rows, rowIndex);
  const panelHeight =
    baseRowHeight + (isTopRow ? topInset : 0) + (isLastRow ? bottomInset : 0);

  return {
    width: getPixelAlignedSegment(screenWidth, rowCols, colIndex),
    height: panelHeight,
  };
}

/**
 * Computes responsive grid columns and die size for 1 to 40 dice.
 */
export function getDiceGridLayout(
  count: number,
  containerWidth: number,
  containerHeight: number,
): { columns: number; dieSize: number; gap: number } {
  const safeWidth = Math.max(containerWidth - 32, 200);
  const safeHeight = Math.max(containerHeight - 24, 200);

  let columns = 1;
  if (count === 1) {
    columns = 1;
  } else if (count <= 4) {
    columns = 2;
  } else if (count <= 9) {
    columns = 3;
  } else if (count <= 16) {
    columns = 4;
  } else if (count <= 25) {
    columns = 5;
  } else {
    columns = 6;
  }

  // Widen grid in landscape
  if (safeWidth > safeHeight * 1.15 && count > 2) {
    columns = Math.min(count, Math.max(columns, Math.ceil(columns * 1.35)));
  }

  const rows = Math.ceil(count / columns);
  const gap = count <= 4 ? 18 : count <= 12 ? 14 : count <= 24 ? 10 : 8;

  const maxByWidth = Math.floor((safeWidth - gap * (columns - 1)) / columns);
  const maxByHeight = Math.floor((safeHeight - gap * (rows - 1)) / rows);
  const rawMax = Math.min(maxByWidth, maxByHeight);

  const preferredCap =
    count === 1
      ? 148
      : count <= 2
        ? 118
        : count <= 4
          ? 100
          : count <= 9
            ? 84
            : count <= 16
              ? 68
              : count <= 25
                ? 56
                : 46;

  const dieSize = Math.max(36, Math.min(rawMax, preferredCap));
  return { columns, dieSize, gap };
}
