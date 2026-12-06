import React from 'react';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import type { IllustrationProps } from '../../types/onboarding';

export function GridLayoutIllustration({
  size,
  accentColor,
  secondaryColor,
}: IllustrationProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 240 240" fill="none">
      {/* Backdrop circle */}
      <Circle cx="120" cy="120" r="98" fill={secondaryColor} opacity={0.45} />

      {/* Phone/grid frame */}
      <Rect
        x="48"
        y="46"
        width="144"
        height="148"
        rx="26"
        fill="#FFFFFF"
        opacity={0.95}
      />

      {/* 3x3 organized dice grid cells */}
      <Rect x="64" y="64" width="32" height="32" rx="8" fill="#EF4747" />
      <Circle cx="80" cy="80" r="3.5" fill="#FFFFFF" />

      <Rect x="104" y="64" width="32" height="32" rx="8" fill="#DC8B33" />
      <Circle cx="114" cy="74" r="3" fill="#FFFFFF" />
      <Circle cx="126" cy="86" r="3" fill="#FFFFFF" />

      <Rect x="144" y="64" width="32" height="32" rx="8" fill="#C5BD47" />
      <Circle cx="153" cy="73" r="2.8" fill="#FFFFFF" />
      <Circle cx="160" cy="80" r="2.8" fill="#FFFFFF" />
      <Circle cx="167" cy="87" r="2.8" fill="#FFFFFF" />

      <Rect x="64" y="104" width="32" height="32" rx="8" fill="#7AC14B" />
      <Circle cx="73" cy="113" r="2.8" fill="#FFFFFF" />
      <Circle cx="87" cy="113" r="2.8" fill="#FFFFFF" />
      <Circle cx="73" cy="127" r="2.8" fill="#FFFFFF" />
      <Circle cx="87" cy="127" r="2.8" fill="#FFFFFF" />

      <Rect x="104" y="104" width="32" height="32" rx="8" fill="#55A8C4" />
      <Circle cx="113" cy="113" r="2.6" fill="#FFFFFF" />
      <Circle cx="127" cy="113" r="2.6" fill="#FFFFFF" />
      <Circle cx="120" cy="120" r="2.6" fill="#FFFFFF" />
      <Circle cx="113" cy="127" r="2.6" fill="#FFFFFF" />
      <Circle cx="127" cy="127" r="2.6" fill="#FFFFFF" />

      <Rect x="144" y="104" width="32" height="32" rx="8" fill="#9264BC" />
      <Circle cx="153" cy="112" r="2.4" fill="#FFFFFF" />
      <Circle cx="167" cy="112" r="2.4" fill="#FFFFFF" />
      <Circle cx="153" cy="120" r="2.4" fill="#FFFFFF" />
      <Circle cx="167" cy="120" r="2.4" fill="#FFFFFF" />
      <Circle cx="153" cy="128" r="2.4" fill="#FFFFFF" />
      <Circle cx="167" cy="128" r="2.4" fill="#FFFFFF" />

      {/* Bottom settings / sound pill */}
      <Rect
        x="64"
        y="148"
        width="112"
        height="30"
        rx="15"
        fill={secondaryColor}
        opacity={0.55}
      />
      <Circle cx="84" cy="163" r="7" fill={accentColor} />
      <Path
        d="M97 157C100 160 100 166 97 169"
        stroke={accentColor}
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <Rect
        x="110"
        y="159"
        width="50"
        height="8"
        rx="4"
        fill={accentColor}
        opacity={0.75}
      />
    </Svg>
  );
}
