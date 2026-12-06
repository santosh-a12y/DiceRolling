import React from 'react';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import type { IllustrationProps } from '../../types/onboarding';

export function InsightsIllustration({
  size,
  accentColor,
  secondaryColor,
}: IllustrationProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 240 240" fill="none">
      {/* Soft circular backdrop */}
      <Circle cx="120" cy="120" r="96" fill={secondaryColor} opacity={0.45} />
      {/* Chart container */}
      <Rect
        x="48"
        y="58"
        width="144"
        height="124"
        rx="24"
        fill="#FFFFFF"
        opacity={0.94}
      />
      {/* Gentle ascending bars */}
      <Rect
        x="72"
        y="128"
        width="18"
        height="34"
        rx="9"
        fill={secondaryColor}
      />
      <Rect
        x="100"
        y="110"
        width="18"
        height="52"
        rx="9"
        fill={secondaryColor}
      />
      <Rect
        x="128"
        y="94"
        width="18"
        height="68"
        rx="9"
        fill={accentColor}
        opacity={0.7}
      />
      <Rect x="156" y="78" width="18" height="84" rx="9" fill={accentColor} />
      {/* Trend arc */}
      <Path
        d="M76 112C98 106 122 88 164 68"
        stroke={accentColor}
        strokeWidth="4"
        strokeLinecap="round"
        strokeDasharray="6 8"
      />
      {/* Accent dots */}
      <Circle cx="52" cy="56" r="7" fill={accentColor} opacity={0.4} />
      <Circle cx="194" cy="176" r="9" fill={accentColor} opacity={0.35} />
    </Svg>
  );
}

