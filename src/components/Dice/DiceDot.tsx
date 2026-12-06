import React from 'react';
import { StyleSheet, View } from 'react-native';

interface DiceDotProps {
  size: number;
  color: string;
}

export function DiceDot({ size, color }: DiceDotProps) {
  return (
    <View
      style={[
        styles.dot,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: color,
        },
      ]}
    />
  );
}

const styles = StyleSheet.create({
  dot: {},
});
