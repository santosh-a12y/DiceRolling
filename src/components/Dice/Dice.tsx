import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { DiceDisplayMode, DicePresetType } from '../../types/dice';
import { shadeHexColor } from '../../utils/diceUtils';
import { DiceFace, type DiceFaceValue } from './DiceFace';

interface DiceProps {
  value: number;
  size: number;
  diceColor: string;
  pipColor: string;
  displayMode: DiceDisplayMode;
  diceType: DicePresetType;
  isLocked: boolean;
}

export function Dice({
  value,
  size,
  diceColor,
  pipColor,
  displayMode,
  diceType,
  isLocked,
}: DiceProps) {
  const borderRadius = Math.round(size * 0.22);
  const depthOffset = Math.max(4, Math.round(size * 0.085));
  const baseColor = shadeHexColor(diceColor, -24);
  const rimColor = shadeHexColor(diceColor, -10);
  const sheenColor = 'rgba(255, 255, 255, 0.26)';

  return (
    <View
      style={[
        styles.wrapper,
        {
          width: size,
          height: size + depthOffset,
        },
      ]}
    >
      {/* 3D extruded bottom/side bevel */}
      <View
        style={[
          styles.extrudedBase,
          {
            width: size,
            height: size,
            top: depthOffset,
            borderRadius,
            backgroundColor: baseColor,
            borderColor: shadeHexColor(diceColor, -34),
          },
        ]}
      />

      {/* Main top face with bevel highlight */}
      <View
        style={[
          styles.topFace,
          {
            width: size,
            height: size,
            borderRadius,
            backgroundColor: diceColor,
            borderColor: isLocked ? '#F59E0B' : rimColor,
            borderWidth: isLocked ? Math.max(2, Math.round(size * 0.04)) : 1.5,
          },
        ]}
      >
        {/* Subtle top-left specular sheen for 3D curvature */}
        <View
          pointerEvents="none"
          style={[
            styles.sheen,
            {
              borderTopLeftRadius: borderRadius,
              borderTopRightRadius: borderRadius,
              backgroundColor: sheenColor,
            },
          ]}
        />

        <DiceFace
          value={Math.max(1, Math.min(6, value)) as DiceFaceValue}
          width={size}
          height={size}
        />

        {isLocked ? (
          <View
            style={[
              styles.lockBadge,
              {
                width: Math.max(16, Math.round(size * 0.26)),
                height: Math.max(16, Math.round(size * 0.26)),
                borderRadius: Math.max(8, Math.round(size * 0.13)),
              },
            ]}
          >
            <Text
              style={[
                styles.lockText,
                { fontSize: Math.max(8, Math.round(size * 0.14)) },
              ]}
            >
              🔒
            </Text>
          </View>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: 'relative',
  },
  extrudedBase: {
    position: 'absolute',
    left: 0,
    borderWidth: 1,
  },
  topFace: {
    position: 'absolute',
    top: 0,
    left: 0,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  sheen: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: '38%',
  },
  lockBadge: {
    position: 'absolute',
    top: 4,
    right: 4,
    backgroundColor: '#FEF3C7',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#F59E0B',
  },
  lockText: {
    includeFontPadding: false,
  },
});

