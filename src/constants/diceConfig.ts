import type {
  DiceAnimationSpeed,
  DiceColorOption,
  DicePresetType,
  DiceSettingsConfig,
  DiceValuePreset,
  TableTheme,
  TableThemeId,
} from '../types/dice';

export const MIN_DICE_COUNT = 1;
export const MAX_DICE_COUNT = 40;

export const DICE_VALUE_RANGE_OPTIONS: Array<{
  preset: DiceValuePreset;
  label: string;
  min?: number;
  max?: number;
}> = [
  { preset: '1-4', label: '1-4', min: 1, max: 4 },
  { preset: '1-6', label: '1-6', min: 1, max: 6 },
  { preset: '1-8', label: '1-8', min: 1, max: 8 },
  { preset: '1-10', label: '1-10', min: 1, max: 10 },
  { preset: '1-12', label: '1-12', min: 1, max: 12 },
  { preset: '1-20', label: '1-20', min: 1, max: 20 },
  { preset: '1-100', label: '1-100', min: 1, max: 100 },
  { preset: 'custom', label: 'Custom' },
];

export const DEFAULT_CUSTOM_VALUES = [1, 2, 3, 4, 5, 6];

export function getAllowedValuesForPreset(
  preset: DiceValuePreset,
  customValues: number[],
): number[] {
  if (preset === 'custom') {
    const valid = Array.from(
      new Set(customValues.filter(v => Number.isInteger(v) && v >= 0 && v <= 100)),
    ).sort((a, b) => a - b);
    return valid.length > 0 ? valid : DEFAULT_CUSTOM_VALUES;
  }
  const match = DICE_VALUE_RANGE_OPTIONS.find(item => item.preset === preset);
  const min = match?.min ?? 1;
  const max = match?.max ?? 6;
  return Array.from({ length: max - min + 1 }, (_, i) => min + i);
}

export const DICE_PRESETS: Array<{
  type: DicePresetType;
  label: string;
  min: number;
  max: number;
}> = [
  { type: 'D4', label: 'D4', min: 1, max: 4 },
  { type: 'D6', label: 'D6', min: 1, max: 6 },
  { type: 'D8', label: 'D8', min: 1, max: 8 },
  { type: 'D10', label: 'D10', min: 1, max: 10 },
  { type: 'D12', label: 'D12', min: 1, max: 12 },
  { type: 'D20', label: 'D20', min: 1, max: 20 },
  { type: 'D100', label: 'D100', min: 1, max: 100 },
  { type: 'CUSTOM', label: 'Custom', min: 1, max: 6 },
];

export const DICE_COLOR_OPTIONS: DiceColorOption[] = [
  {
    id: 'ivory',
    name: 'Ivory',
    diceColor: '#FFFFFF',
    pipColor: '#111827',
  },
  {
    id: 'crimson',
    name: 'Crimson',
    diceColor: '#DC2626',
    pipColor: '#FFFFFF',
  },
  {
    id: 'royal',
    name: 'Royal Blue',
    diceColor: '#2563EB',
    pipColor: '#FFFFFF',
  },
  {
    id: 'emerald',
    name: 'Emerald',
    diceColor: '#059669',
    pipColor: '#FFFFFF',
  },
  {
    id: 'amber',
    name: 'Amber',
    diceColor: '#D97706',
    pipColor: '#FFFFFF',
  },
  {
    id: 'violet',
    name: 'Violet',
    diceColor: '#7C3AED',
    pipColor: '#FFFFFF',
  },
  {
    id: 'obsidian',
    name: 'Obsidian',
    diceColor: '#1F2937',
    pipColor: '#F9FAFB',
  },
];

export const TABLE_THEMES: Record<TableThemeId, TableTheme> = {
  light: {
    id: 'light',
    name: 'Crisp Light',
    background: '#F3F4F6',
    surface: '#FFFFFF',
    surfaceBorder: '#E5E7EB',
    textPrimary: '#111827',
    textSecondary: '#6B7280',
    accent: '#2563EB',
    accentText: '#FFFFFF',
    statusBarStyle: 'dark-content',
  },
  dark: {
    id: 'dark',
    name: 'Midnight',
    background: '#111318',
    surface: '#1C2029',
    surfaceBorder: '#2B303B',
    textPrimary: '#F9FAFB',
    textSecondary: '#9CA3AF',
    accent: '#3B82F6',
    accentText: '#FFFFFF',
    statusBarStyle: 'light-content',
  },
  felt: {
    id: 'felt',
    name: 'Tabletop Felt',
    background: '#134E2E',
    surface: '#1A603A',
    surfaceBorder: '#25794B',
    textPrimary: '#ECFDF5',
    textSecondary: '#A7F3D0',
    accent: '#F59E0B',
    accentText: '#111827',
    statusBarStyle: 'light-content',
  },
};

export const ANIMATION_SPEED_MS: Record<DiceAnimationSpeed, number> = {
  slow: 1100,
  normal: 760,
  fast: 460,
};

export const DEFAULT_DICE_SETTINGS: DiceSettingsConfig = {
  diceCount: 1,
  diceType: 'D6',
  minValue: 1,
  maxValue: 6,
  diceColor: '#FFFFFF',
  pipColor: '#111827',
  displayMode: 'dots',
  animationStyle: 'tumble',
  animationSpeed: 'normal',
  soundEnabled: true,
  hapticsEnabled: true,
  tapToRoll: true,
  shakeToRoll: true,
  tableTheme: 'light',
};

export const ONBOARDING_STORAGE_KEY = '@dicex/onboarding_completed';
export const DICE_SETTINGS_STORAGE_KEY = '@dicex/dice_settings';

