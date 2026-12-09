import {
  DICE_VALUE_RANGE_OPTIONS,
  getAllowedValuesForPreset,
} from '../src/constants/diceConfig';
import { DICE_PIP_LAYOUTS, getDiceFaceTheme } from '../src/constants/diceFaces';
import {
  calculateDiceTotal,
  createDiceList,
  getDiceGridLayout,
  getMultiPanelDimensions,
  getMultiPanelGridShape,
  resizeDiceList,
  rollDieValue,
} from '../src/utils/diceUtils';

describe('diceUtils', () => {
  test('rollDieValue stays within inclusive [min, max]', () => {
    for (let i = 0; i < 100; i += 1) {
      const value = rollDieValue(1, 6);
      expect(value).toBeGreaterThanOrEqual(1);
      expect(value).toBeLessThanOrEqual(6);
    }
  });

  test('createDiceList clamps count between 1 and 40', () => {
    expect(createDiceList(0, 1, 6)).toHaveLength(1);
    expect(createDiceList(50, 1, 6)).toHaveLength(40);
    expect(createDiceList(6, 1, 20)).toHaveLength(6);
  });

  test('resizeDiceList preserves existing locked dice', () => {
    const initial = [
      { id: 'die-0', value: 5, isLocked: true, rollTrigger: 2 },
      { id: 'die-1', value: 3, isLocked: false, rollTrigger: 2 },
    ];
    const grown = resizeDiceList(initial, 4, 1, 6);
    expect(grown).toHaveLength(4);
    expect(grown[0]).toEqual(initial[0]);
    expect(grown[1]).toEqual(initial[1]);
  });

  test('calculateDiceTotal sums all dice values', () => {
    const total = calculateDiceTotal([
      { id: 'die-0', value: 2, isLocked: false, rollTrigger: 1 },
      { id: 'die-1', value: 6, isLocked: true, rollTrigger: 1 },
      { id: 'die-2', value: 4, isLocked: false, rollTrigger: 1 },
    ]);
    expect(total).toBe(12);
  });

  test('getDiceGridLayout scales down cleanly for 40 dice', () => {
    const single = getDiceGridLayout(1, 390, 500);
    const forty = getDiceGridLayout(40, 390, 500);
    expect(single.dieSize).toBeGreaterThan(forty.dieSize);
    expect(forty.columns).toBe(6);
    expect(forty.dieSize).toBeGreaterThanOrEqual(36);
  });

  test('getMultiPanelDimensions computes full-screen split panels', () => {
    expect(getMultiPanelDimensions(1, 0, 400, 800)).toEqual({
      width: 400,
      height: 800,
    });
    expect(getMultiPanelDimensions(2, 0, 400, 800)).toEqual({
      width: 400,
      height: 400,
    });
    expect(getMultiPanelDimensions(3, 1, 400, 900)).toEqual({
      width: 400,
      height: 300,
    });
    expect(getMultiPanelDimensions(4, 2, 400, 800)).toEqual({
      width: 200,
      height: 400,
    });
  });

  test('getMultiPanelGridShape supports 5x8 and 4x10 user grid modes', () => {
    expect(getMultiPanelGridShape(40, 400, 800, '5col')).toEqual({
      cols: 5,
      rows: 8,
    });
    expect(getMultiPanelGridShape(40, 400, 800, '4col')).toEqual({
      cols: 4,
      rows: 10,
    });
  });

  test('getMultiPanelDimensions row widths and heights sum cleanly for 1..40 dice on fractional screen widths', () => {
    const widths = [390, 393, 411.42857, 412];
    const height = 844;
    const topInset = 47;
    const bottomInset = 114;

    for (const width of widths) {
      for (const mode of ['auto', '4col', '5col'] as const) {
        for (const count of [
          1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 15, 19, 23, 30, 40,
        ]) {
          const { cols, rows } = getMultiPanelGridShape(
            count,
            width,
            height,
            mode,
          );
          let totalHeight = 0;

          for (let row = 0; row < rows; row += 1) {
            const startIndex = row * cols;
            const endIndex = Math.min(count, startIndex + cols);
            let rowWidth = 0;
            let rowHeight = 0;

            for (let index = startIndex; index < endIndex; index += 1) {
              const panel = getMultiPanelDimensions(
                count,
                index,
                width,
                height,
                topInset,
                bottomInset,
                mode,
              );
              rowWidth += panel.width;
              rowHeight = panel.height;
            }

            expect(rowWidth).toBeCloseTo(width, 6);
            totalHeight += rowHeight;
          }

          expect(totalHeight).toBeCloseTo(height, 6);
        }
      }
    }
  });

  test('getAllowedValuesForPreset resolves 1-4..1-100 and custom 0-100 values', () => {
    expect(DICE_VALUE_RANGE_OPTIONS.map(o => o.preset)).toEqual([
      '1-4',
      '1-6',
      '1-8',
      '1-10',
      '1-12',
      '1-20',
      '1-100',
      'custom',
    ]);
    expect(getAllowedValuesForPreset('1-4', [])).toEqual([1, 2, 3, 4]);
    expect(getAllowedValuesForPreset('1-100', [])).toHaveLength(100);
    expect(getAllowedValuesForPreset('custom', [100, 0, 7, 7, -1, 101])).toEqual(
      [0, 7, 100],
    );
    expect(getDiceFaceTheme(0).backgroundColor).toBe('#475569');
    expect(getDiceFaceTheme(7).backgroundColor).toBe('#EF4747');
    for (let n = 1; n <= 9; n += 1) {
      expect(DICE_PIP_LAYOUTS[n]).toHaveLength(n);
    }
  });
});

