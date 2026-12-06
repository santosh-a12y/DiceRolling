import React from 'react';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import type { IllustrationProps } from '../../types/onboarding';

export function FocusIllustration({
  size,
  accentColor,
  secondaryColor,
}: IllustrationProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 240 240" fill="none">
      {/* Outer soft breathing halo */}
      <Circle cx="120" cy="120" r="102" fill={secondaryColor} opacity={0.35} />
      <Circle cx="120" cy="120" r="76" fill={secondaryColor} opacity={0.55} />
      {/* Inner focal orb */}
      <Circle cx="120" cy="120" r="46" fill={accentColor} />
      {/* Minimalist lotus / breath arcs */}
      <Path
        d="M120 56C134 74 134 94 120 112C106 94 106 74 120 56Z"
        fill="#FFFFFF"
        opacity={0.9}
      />
      <Path
        d="M84 128C100 116 112 118 120 132C104 140 92 138 84 128Z"
        fill="#FFFFFF"
        opacity={0.8}
      />
      <Path
        d="M156 128C140 116 128 118 120 132C136 140 148 138 156 128Z"
        fill="#FFFFFF"
        opacity={0.8}
      />
      {/* Floating accent particles */}
      <Circle cx="50" cy="70" r="6" fill={accentColor} opacity={0.45} />
      <Circle cx="192" cy="84" r="8" fill={accentColor} opacity={0.35} />
      <Rect
        x="174"
        y="168"
        width="14"
        height="14"
        rx="7"
        fill={accentColor}
        opacity={0.5}
      />
    </Svg>
  );
}

