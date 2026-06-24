import React from 'react';
import { View, Text, Image, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Separator } from '@/components/ui/separator';
import { useColorScheme } from 'nativewind';

interface CreatorInfo {
  username: string;
  role: string;
}

interface PlantItem {
  id: number;
  name: string;
  photoUrl: string | null;
  description: string;
  category: string | null;
  creator: CreatorInfo;
  createdAt: string;
}

interface PlantDetailViewProps {
  plant: PlantItem;
}

export function PlantDetailView({ plant }: PlantDetailViewProps) {
  const { colorScheme } = useColorScheme();
  const isDark = colorScheme === 'dark';

  const primaryColor = isDark ? '#22c55e' : '#15803d';
  const textMutedColor = isDark ? '#047857' : '#71717a';

  return (
    <View className="px-5 mt-2">
      {/* Plant image */}
      {plant.photoUrl ? (
        <View className="w-full h-56 rounded-3xl overflow-hidden mb-5 border border-zinc-200 dark:border-green-950/20 shadow-md shadow-black/5">
          <Image
            source={{ uri: plant.photoUrl }}
            className="w-full h-full"
            resizeMode="cover"
          />
        </View>
      ) : null}

      {/* Info and content */}
      <View className="rounded-3xl border border-zinc-150 dark:border-green-950/40 bg-white dark:bg-[#05261e]/40 p-5 shadow-sm shadow-black/5">
        <View className="flex-row justify-between items-start mb-4">
          <Text className="text-xl font-extrabold text-zinc-900 dark:text-white flex-1 mr-2">{plant.name}</Text>
          <View className="px-3 py-1.5 rounded-xl bg-emerald-500/10">
            <Text className="text-[11px] font-extrabold text-emerald-700 dark:text-emerald-400">{plant.category || 'Umum'}</Text>
          </View>
        </View>

        {/* Creator details */}
        <View className="flex-row items-center mb-5">
          <View className="w-8 h-8 rounded-full justify-center items-center mr-2.5 bg-emerald-700 dark:bg-emerald-600">
            <Ionicons name="person" size={14} color="#ffffff" />
          </View>
          <View className="flex-1">
            <Text className="text-sm font-bold text-zinc-900 dark:text-white">
              {plant.creator?.username || 'Kolaborator'}
            </Text>
            <Text className="text-[10px] text-zinc-400 dark:text-zinc-500 font-semibold mt-0.5">
              Uploader • {plant.creator?.role === 'SUPERADMIN' ? 'Admin' : 'Kolaborator'}
            </Text>
          </View>
          <View className="bg-zinc-100 dark:bg-[#082a22] px-2.5 py-1 rounded-lg border border-zinc-200 dark:border-green-950/30">
            <Text className="text-[10px] font-semibold text-zinc-500 dark:text-zinc-400">
              {new Date(plant.createdAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })}
            </Text>
          </View>
        </View>

        {/* Divider */}
        <Separator style={isDark ? { backgroundColor: '#0f3a2f' } : { backgroundColor: '#e4e4e7' }} />

        {/* Description */}
        <Text className="text-[10px] font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider mb-2 mt-5">Deskripsi Botani</Text>
        <Text className="text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed mb-4">{plant.description}</Text>

        {/* Tips Perawatan */}
        <Text className="text-[10px] font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider mb-3">Panduan Perawatan</Text>
        <View className="flex-row justify-between mt-1 mb-2 -mx-1">
          <View className="flex-1 rounded-2xl border border-zinc-200 dark:border-green-950/30 bg-zinc-50 dark:bg-[#07241d]/40 p-3 items-center mx-1 shadow-sm shadow-black/5">
            <View className="w-9 h-9 rounded-full justify-center items-center mb-2 bg-amber-500/10">
              <Ionicons name="sunny" size={18} color="#ffb703" />
            </View>
            <Text className="text-[10px] text-zinc-400 dark:text-zinc-500 font-bold mb-1">Cahaya</Text>
            <Text className="text-xs text-zinc-950 dark:text-white font-extrabold text-center">Sinar Sedang</Text>
          </View>

          <View className="flex-1 rounded-2xl border border-zinc-200 dark:border-green-950/30 bg-zinc-50 dark:bg-[#07241d]/40 p-3 items-center mx-1 shadow-sm shadow-black/5">
            <View className="w-9 h-9 rounded-full justify-center items-center mb-2 bg-sky-500/10">
              <Ionicons name="water" size={18} color="#00b4d8" />
            </View>
            <Text className="text-[10px] text-zinc-400 dark:text-zinc-500 font-bold mb-1">Penyiraman</Text>
            <Text className="text-xs text-zinc-950 dark:text-white font-extrabold text-center">2x Seminggu</Text>
          </View>

          <View className="flex-1 rounded-2xl border border-zinc-200 dark:border-green-950/30 bg-zinc-50 dark:bg-[#07241d]/40 p-3 items-center mx-1 shadow-sm shadow-black/5">
            <View className="w-9 h-9 rounded-full justify-center items-center mb-2 bg-purple-500/10">
              <Ionicons name="earth" size={18} color="#9b5de5" />
            </View>
            <Text className="text-[10px] text-zinc-400 dark:text-zinc-500 font-bold mb-1">Media Tanam</Text>
            <Text className="text-xs text-zinc-950 dark:text-white font-extrabold text-center">Tanah Humus</Text>
          </View>
        </View>

        {/* Action buttons */}
        <View className="flex-row justify-between border-t border-zinc-100 dark:border-green-950/20 pt-4 mt-5 -mx-1">
          <TouchableOpacity className="flex-1 flex-row justify-center items-center h-10 rounded-xl border border-zinc-200 dark:border-green-950 mx-1 active:opacity-75" activeOpacity={0.7}>
            <Ionicons name="heart-outline" size={20} className="text-zinc-400 dark:text-zinc-500" />
            <Text className="text-xs font-bold text-zinc-500 dark:text-zinc-400 ml-1.5">Suka</Text>
          </TouchableOpacity>
          <TouchableOpacity className="flex-1 flex-row justify-center items-center h-10 rounded-xl border border-zinc-200 dark:border-green-950 mx-1 active:opacity-75" activeOpacity={0.7}>
            <Ionicons name="bookmark-outline" size={18} className="text-zinc-400 dark:text-zinc-500" />
            <Text className="text-xs font-bold text-zinc-500 dark:text-zinc-400 ml-1.5">Simpan</Text>
          </TouchableOpacity>
          <TouchableOpacity className="flex-1 flex-row justify-center items-center h-10 rounded-xl border border-zinc-200 dark:border-green-950 mx-1 active:opacity-75" activeOpacity={0.7}>
            <Ionicons name="share-social-outline" size={18} className="text-zinc-400 dark:text-zinc-500" />
            <Text className="text-xs font-bold text-zinc-500 dark:text-zinc-400 ml-1.5">Bagikan</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}
