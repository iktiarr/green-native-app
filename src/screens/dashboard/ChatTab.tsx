import React from 'react';
import { View, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export function ChatTab() {
  return (
    <View className="items-center justify-center py-20">
      <Ionicons name="chatbubbles-outline" size={64} className="text-zinc-400 dark:text-zinc-500" />
      <Text className="text-base font-semibold mt-4 text-center px-10 text-zinc-900 dark:text-white">
        Halaman Obrolan (Chat) Sedang Dikembangkan
      </Text>
    </View>
  );
}
