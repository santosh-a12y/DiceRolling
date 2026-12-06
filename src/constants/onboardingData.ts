import {
  FocusIllustration,
  InsightsIllustration,
  LaunchIllustration,
  RhythmIllustration,
} from '../assets/onboarding';
import type { OnboardingSlideData } from '../types/onboarding';

export const ONBOARDING_SLIDES: OnboardingSlideData[] = [
  {
    id: 'focus',
    title: 'Breathe.\nSlow down.',
    description:
      'Take three intentional minutes each day to step out of the rush and clear your mind.',
    backgroundColor: '#EDE9FE',
    inkColor: '#261D4C',
    secondaryInkColor: '#4F447A',
    accentColor: '#6D28D9',
    accentSecondaryColor: '#C4B5FD',
    Illustration: FocusIllustration,
  },
  {
    id: 'rhythm',
    title: 'One thing\nat a time.',
    description:
      'Protect your attention with calm focus sessions designed around your natural daily rhythm.',
    backgroundColor: '#FFF1E6',
    inkColor: '#4A2B18',
    secondaryInkColor: '#7A523B',
    accentColor: '#D95D39',
    accentSecondaryColor: '#FDBA74',
    Illustration: RhythmIllustration,
  },
  {
    id: 'insights',
    title: 'See your\nquiet progress.',
    description:
      'Gentle weekly reflections help you notice patterns without noisy streaks or pressure.',
    backgroundColor: '#E0F2FE',
    inkColor: '#13314A',
    secondaryInkColor: '#3B607D',
    accentColor: '#0284C7',
    accentSecondaryColor: '#7DD3FC',
    Illustration: InsightsIllustration,
  },
  {
    id: 'launch',
    title: 'Ready when\nyou are.',
    description:
      'Set your first calm intention in seconds and build a calmer routine that lasts.',
    backgroundColor: '#DCFCE7',
    inkColor: '#143B26',
    secondaryInkColor: '#35664B',
    accentColor: '#15803D',
    accentSecondaryColor: '#86EFAC',
    Illustration: LaunchIllustration,
  },
];

