import {
  GridLayoutIllustration,
  MultiDiceIllustration,
  ReadyRollIllustration,
  TapRollIllustration,
} from '../assets/onboarding';
import type { OnboardingSlideData } from '../types/onboarding';

export const ONBOARDING_SLIDES: OnboardingSlideData[] = [
  {
    id: 'tap-roll',
    title: 'Welcome to\nDiceX.',
    description:
      'Tap anywhere, swipe, or press roll to toss crisp color-coded dice with smooth, synchronized motion.',
    backgroundColor: '#FEE2E2',
    inkColor: '#450A0A',
    secondaryInkColor: '#7F1D1D',
    accentColor: '#DC2626',
    accentSecondaryColor: '#FCA5A5',
    Illustration: TapRollIllustration,
  },
  {
    id: 'multi-dice',
    title: 'Roll up to\n40 dice.',
    description:
      'Add or remove dice on the fly with + and −, reset to 1 anytime, and track your live Total automatically.',
    backgroundColor: '#FEF3C7',
    inkColor: '#451A03',
    secondaryInkColor: '#78350F',
    accentColor: '#D97706',
    accentSecondaryColor: '#FCD34D',
    Illustration: MultiDiceIllustration,
  },
  {
    id: 'grid-sound',
    title: 'Custom grids\n& sound.',
    description:
      'Switch between Auto, 5 × 8, and 4 × 10 layouts in Settings and toggle realistic dice roll sound effects.',
    backgroundColor: '#E0F2FE',
    inkColor: '#0C2D48',
    secondaryInkColor: '#1E4E75',
    accentColor: '#0284C7',
    accentSecondaryColor: '#7DD3FC',
    Illustration: GridLayoutIllustration,
  },
  {
    id: 'ready',
    title: 'Ready to\nroll?',
    description:
      'Built for board games, tabletop nights, and quick decisions. Jump in and roll your first dice.',
    backgroundColor: '#DCFCE7',
    inkColor: '#143B26',
    secondaryInkColor: '#275E40',
    accentColor: '#15803D',
    accentSecondaryColor: '#86EFAC',
    Illustration: ReadyRollIllustration,
  },
];

