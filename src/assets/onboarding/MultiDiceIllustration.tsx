import React from 'react';
import Svg, { Circle, Rect } from 'react-native-svg';
import type { IllustrationProps } from '../../types/onboarding';

export function MultiDiceIllustration({
  size,
  accentColor,
  secondaryColor,
}: IllustrationProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 240 240" fill="none">
      {/* Soft rounded backdrop */}
      <Rect
        x="26"
        y="34"
        width="188"
        height="172"
        rx="38"
        fill={secondaryColor}
        opacity={0.48}
      />

      {/* Top-left Red 1 */}
      <Rect x="48" y="54" width="66" height="66" rx="16" fill="#EF4747" />
      <Circle cx="81" cy="87" r="7.5" fill="#5C1818" />

      {/* Top-right Amber 2 */}
      <Rect x="126" y="54" width="66" height="66" rx="16" fill="#DC8B33" />
      <Circle cx="144" cy="72" r="6.5" fill="#593712" />
      <Circle cx="174" cy="102" r="6.5" fill="#593712" />

      {/* Bottom-left Green 4 */}
      <Rect x="48" y="132" width="66" height="66" rx="16" fill="#7AC14B" />
      <Circle cx="66" cy="150" r="6" fill="#2F4D1B" />
      <Circle cx="96" cy="150" r="6" fill="#2F4D1B" />
      <Circle cx="66" cy="180" r="6" fill="#2F4D1B" />
      <Circle cx="96" cy="180" r="6" fill="#2F4D1B" />

      {/* Bottom-right Cyan 5 */}
      <Rect x="126" y="132" width="66" height="66" rx="16" fill="#55A8C4" />
      <Circle cx="143" cy="149" r="5.5" fill="#1E414D" />
      <Circle cx="175" cy="149" r="5.5" fill="#1E414D" />
      <Circle cx="159" cy="165" r="5.5" fill="#1E414D" />
      <Circle cx="143" cy="181" r="5.5" fill="#1E414D" />
      <Circle cx="175" cy="181" r="5.5" fill="#1E414D" />

      {/* Center '+' badge symbolizing 1..40 dice */}
      <Circle cx="120" cy="126" r="18" fill="#FFFFFF" />
      <Circle cx="120" cy="126" r="14" fill={accentColor} />
      <Rect x="118" y="118" width="4" height="16" rx="2" fill="#FFFFFF" />
      <Rect x="112" y="124" width="16" height="4" rx="2" fill="#FFFFFF" />
    </Svg>
  );
}
