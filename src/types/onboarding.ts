import type React from 'react';

export interface IllustrationProps {
  size: number;
  accentColor: string;
  secondaryColor: string;
}

export interface OnboardingSlideData {
  id: string;
  title: string;
  description: string;
  backgroundColor: string;
  inkColor: string;
  secondaryInkColor: string;
  accentColor: string;
  accentSecondaryColor: string;
  Illustration: React.ComponentType<IllustrationProps>;
}

