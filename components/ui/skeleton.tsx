import React from 'react';
import { View, StyleSheet } from 'react-native';

interface SkeletonProps {
  width?: number | string;
  height?: number | string;
  borderRadius?: number;
  style?: object;
  className?: string;
}

function Skeleton({ width, height, borderRadius = 6, style }: SkeletonProps) {
  return (
    <View
      style={[
        styles.base,
        width ? { width: width as number } : undefined,
        height ? { height: height as number } : undefined,
        { borderRadius },
        style,
      ]}
    />
  );
}

const styles = StyleSheet.create({
  base: {
    backgroundColor: '#1f3d33',
    borderRadius: 6,
  },
});

export { Skeleton };
