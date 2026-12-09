export type DiceFaceValue = 1 | 2 | 3 | 4 | 5 | 6;

export interface DiceFaceTheme {
  value: number;
  backgroundColor: string;
  dotColor: string;
}

export const DICE_FACE_THEMES: Record<DiceFaceValue, DiceFaceTheme> = {
  1: {
    value: 1,
    backgroundColor: '#EF4747', // Vibrant Red
    dotColor: '#5C1818',
  },
  2: {
    value: 2,
    backgroundColor: '#DC8B33', // Vibrant Orange
    dotColor: '#593712',
  },
  3: {
    value: 3,
    backgroundColor: '#C5BD47', // Warm Yellow
    dotColor: '#4F4B19',
  },
  4: {
    value: 4,
    backgroundColor: '#7AC14B', // Fresh Green
    dotColor: '#2F4D1B',
  },
  5: {
    value: 5,
    backgroundColor: '#55A8C4', // Cyan / Sky Blue
    dotColor: '#1E414D',
  },
  6: {
    value: 6,
    backgroundColor: '#9264BC', // Vibrant Purple
    dotColor: '#3A264D',
  },
};

const ZERO_FACE_THEME: DiceFaceTheme = {
  value: 0,
  backgroundColor: '#475569', // Cool Slate for 0
  dotColor: '#F8FAFC',
};

export function getDiceFaceTheme(value: number): DiceFaceTheme {
  if (value === 0) {
    return ZERO_FACE_THEME;
  }
  const normalized = ((((value - 1) % 6) + 6) % 6) + 1;
  return DICE_FACE_THEMES[normalized as DiceFaceValue];
}

// Standard 3x3 row-major grid positions (0..8) supporting 1 to 9 dots
export const DICE_PIP_LAYOUTS: Record<number, number[]> = {
  1: [4],
  2: [0, 8], // Top-left to bottom-right diagonal
  3: [0, 4, 8], // Diagonal 3 dots
  4: [0, 2, 6, 8], // Four corners
  5: [0, 2, 4, 6, 8], // Four corners + center
  6: [0, 2, 3, 5, 6, 8], // Two vertical columns of 3 dots
  7: [0, 2, 3, 4, 5, 6, 8], // Two vertical columns + center
  8: [0, 1, 2, 3, 5, 6, 7, 8], // Outer ring of 8 dots
  9: [0, 1, 2, 3, 4, 5, 6, 7, 8], // Full 3x3 grid of 9 dots
};

