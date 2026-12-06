import React from 'react';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import type { IllustrationProps } from '../../types/onboarding';

export function RhythmIllustration({
  size,
  accentColor,
  secondaryColor,
}: IllustrationProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 240 240" fill="none">
      {/* Backdrop rounded card */}
      <Rect
        x="34"
        y="46"
        width="172"
        height="148"
        rx="36"
        fill={secondaryColor}
        opacity={0.45}
      />
      {/* Elevated focus card */}
      <Rect
        x="54"
        y="64"
        width="132"
        height="112"
        rx="24"
        fill="#FFFFFF"
        opacity={0.92}
      />
      {/* Rhythm wave */}
      <Path
        d="M74 134C88 106 102 106 116 126C130 146 146 144 166 108"
        stroke={accentColor}
        strokeWidth="8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Focus dot & top bar */}
      <Rect
        x="74"
        y="84"
        width="54"
        height="10"
        rx="5"
        fill={secondaryColor}
      />
      <Circle cx="160" cy="89" r="9" fill={accentColor} />
      {/* Floating accents */}
      <Circle cx="44" cy="176" r="10" fill={accentColor} opacity={0.35} />
      <Circle cx="198" cy="54" r="7" fill={accentColor} opacity={0.5} />
    </Svg>
  );
}

