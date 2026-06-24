import React from 'react';
import { View, StyleSheet } from 'react-native';

interface SeparatorProps {
  orientation?: 'horizontal' | 'vertical';
  className?: string;
  style?: object;
}

function Separator({ orientation = 'horizontal', style }: SeparatorProps) {
  return (
    <View
      style={[
        styles.base,
        orientation === 'horizontal' ? styles.horizontal : styles.vertical,
        style,
      ]}
    />
  );
}

const styles = StyleSheet.create({
  base: {
    backgroundColor: '#1f3d33',
    flexShrink: 0,
  },
  horizontal: {
    height: 1,
    width: '100%',
    marginVertical: 12,
  },
  vertical: {
    width: 1,
    height: '100%',
  },
});

export { Separator };
