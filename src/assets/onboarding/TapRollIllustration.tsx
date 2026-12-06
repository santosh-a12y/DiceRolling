import React from 'react';
import Svg, { Circle, G, Path, Rect } from 'react-native-svg';
import type { IllustrationProps } from '../../types/onboarding';

export function TapRollIllustration({
  size,
  accentColor,
  secondaryColor,
}: IllustrationProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 240 240" fill="none">
      {/* Soft concentric tap halos */}
      <Circle cx="120" cy="120" r="102" fill={secondaryColor} opacity={0.35} />
      <Circle cx="120" cy="120" r="78" fill={secondaryColor} opacity={0.55} />

      {/* Motion swipe arcs */}
      <Path
        d="M42 92C50 68 68 50 92 42"
        stroke={accentColor}
        strokeWidth="5"
        strokeLinecap="round"
        opacity={0.55}
      />
      <Path
        d="M198 148C190 172 172 190 148 198"
        stroke={accentColor}
        strokeWidth="5"
        strokeLinecap="round"
        opacity={0.55}
      />

      {/* Tilted rounded DiceX die */}
      <G transform="rotate(-10 120 120)">
        {/* Subtle drop shadow */}
        <Rect
          x="64"
          y="70"
          width="116"
          height="116"
          rx="26"
          fill="#111827"
          opacity={0.14}
        />
        {/* Die body */}
        <Rect
          x="62"
          y="62"
          width="116"
          height="116"
          rx="26"
          fill={accentColor}
        />
        {/* Inner highlight rim */}
        <Rect
          x="67"
          y="67"
          width="106"
          height="106"
          rx="22"
          stroke="#FFFFFF"
          strokeWidth="2.5"
          opacity={0.28}
        />
        {/* 5 pips in X pattern */}
        <Circle cx="92" cy="92" r="10" fill="#FFFFFF" />
        <Circle cx="148" cy="92" r="10" fill="#FFFFFF" />
        <Circle cx="120" cy="120" r="10" fill="#FFFFFF" />
        <Circle cx="92" cy="148" r="10" fill="#FFFFFF" />
        <Circle cx="148" cy="148" r="10" fill="#FFFFFF" />
      </G>

      {/* Floating pip accents */}
      <Circle cx="190" cy="68" r="7" fill={accentColor} opacity={0.45} />
      <Circle cx="50" cy="172" r="6" fill={accentColor} opacity={0.4} />
    </Svg>
  );
}
