import React from 'react';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import type { IllustrationProps } from '../../types/onboarding';

export function LaunchIllustration({
  size,
  accentColor,
  secondaryColor,
}: IllustrationProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 240 240" fill="none">
      {/* Layered soft circles */}
      <Circle cx="120" cy="124" r="96" fill={secondaryColor} opacity={0.45} />
      <Circle cx="120" cy="124" r="68" fill="#FFFFFF" opacity={0.9} />
      {/* Checkmark / milestone badge */}
      <Circle cx="120" cy="124" r="46" fill={accentColor} />
      <Path
        d="M100 125L114 139L142 109"
        stroke="#FFFFFF"
        strokeWidth="8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Orbiting sparkles */}
      <Circle cx="62" cy="64" r="8" fill={accentColor} opacity={0.45} />
      <Rect
        x="174"
        y="56"
        width="14"
        height="14"
        rx="7"
        fill={accentColor}
        opacity={0.55}
      />
      <Circle cx="186" cy="174" r="6" fill={accentColor} opacity={0.4} />
    </Svg>
  );
}

