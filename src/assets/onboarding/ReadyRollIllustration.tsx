import React from 'react';
import Svg, { Circle, G, Path, Rect } from 'react-native-svg';
import type { IllustrationProps } from '../../types/onboarding';

export function ReadyRollIllustration({
  size,
  accentColor,
  secondaryColor,
}: IllustrationProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 240 240" fill="none">
      {/* Layered emerald glow */}
      <Circle cx="120" cy="122" r="98" fill={secondaryColor} opacity={0.45} />
      <Circle cx="120" cy="122" r="72" fill="#FFFFFF" opacity={0.92} />

      {/* Tilted lucky 6-pip die */}
      <G transform="rotate(8 120 122)">
        <Rect
          x="74"
          y="76"
          width="92"
          height="92"
          rx="22"
          fill={accentColor}
        />
        {/* 6 crisp white pips */}
        <Circle cx="101" cy="99" r="7" fill="#FFFFFF" />
        <Circle cx="139" cy="99" r="7" fill="#FFFFFF" />
        <Circle cx="101" cy="122" r="7" fill="#FFFFFF" />
        <Circle cx="139" cy="122" r="7" fill="#FFFFFF" />
        <Circle cx="101" cy="145" r="7" fill="#FFFFFF" />
        <Circle cx="139" cy="145" r="7" fill="#FFFFFF" />
      </G>

      {/* Checkmark badge */}
      <Circle cx="164" cy="166" r="22" fill="#FFFFFF" />
      <Circle cx="164" cy="166" r="17" fill="#15803D" />
      <Path
        d="M156 166.5L161.5 172L173 160.5"
        stroke="#FFFFFF"
        strokeWidth="3.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Sparkles */}
      <Circle cx="58" cy="64" r="7" fill={accentColor} opacity={0.45} />
      <Circle cx="186" cy="62" r="5.5" fill={accentColor} opacity={0.55} />
      <Circle cx="54" cy="170" r="5.5" fill={accentColor} opacity={0.4} />
    </Svg>
  );
}
