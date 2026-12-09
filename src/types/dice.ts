export type DiceGridMode = 'auto' | '4col' | '5col';

export type DiceRollAnimationMode = 'full' | 'reduced' | 'none';

export type DiceValuePreset =
  | '1-4'
  | '1-6'
  | '1-8'
  | '1-10'
  | '1-12'
  | '1-20'
  | '1-100'
  | 'custom';

export interface DiceItem {
  id: string;
  value: number;
  backgroundColor: string;
  isRolling: boolean;
  isLocked: boolean;
}

export type DicePresetType =
  | 'D4'
  | 'D6'
  | 'D8'
  | 'D10'
  | 'D12'
  | 'D20'
  | 'D100'
  | 'CUSTOM';

export type DiceDisplayMode = 'dots' | 'numbers';

export type DiceAnimationStyle = 'tumble' | 'spin' | 'none';

export type DiceAnimationSpeed = 'slow' | 'normal' | 'fast';

export type TableThemeId = 'light' | 'dark' | 'felt';

export interface DiceState {
  id: string;
  value: number;
  isLocked: boolean;
  /** Incrementing counter used to trigger per-die roll animations */
  rollTrigger: number;
}

export interface DiceSettingsConfig {
  diceCount: number;
  diceType: DicePresetType;
  minValue: number;
  maxValue: number;
  diceColor: string;
  pipColor: string;
  displayMode: DiceDisplayMode;
  animationStyle: DiceAnimationStyle;
  animationSpeed: DiceAnimationSpeed;
  soundEnabled: boolean;
  hapticsEnabled: boolean;
  tapToRoll: boolean;
  shakeToRoll: boolean;
  tableTheme: TableThemeId;
}

export interface DiceColorOption {
  id: string;
  name: string;
  diceColor: string;
  pipColor: string;
}

export interface TableTheme {
  id: TableThemeId;
  name: string;
  background: string;
  surface: string;
  surfaceBorder: string;
  textPrimary: string;
  textSecondary: string;
  accent: string;
  accentText: string;
  statusBarStyle: 'dark-content' | 'light-content';
}

