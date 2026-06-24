import React from 'react';
import { Switch as RNSwitch, StyleSheet } from 'react-native';

interface SwitchProps {
  checked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  disabled?: boolean;
  className?: string;
}

function Switch({ checked = false, onCheckedChange, disabled = false }: SwitchProps) {
  return (
    <RNSwitch
      value={checked}
      onValueChange={onCheckedChange}
      disabled={disabled}
      trackColor={{ false: '#1f3d33', true: '#10b981' }}
      thumbColor={checked ? '#ffffff' : '#f4f3f4'}
      ios_backgroundColor="#1f3d33"
    />
  );
}

export { Switch };
