import React from 'react';
import { View, Text, TextInput, TouchableOpacity, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useColorScheme } from 'nativewind';

interface BuatTabProps {
  user: {
    username: string;
    email: string;
    role?: 'USER' | 'COLLABORATOR' | 'SUPERADMIN';
    isApproved?: boolean;
  } | null;
  plantName: string;
  setPlantName: (name: string) => void;
  plantCategory: string;
  setPlantCategory: (cat: string) => void;
  plantDescription: string;
  setPlantDescription: (desc: string) => void;
  plantPhotoUrl: string;
  setPlantPhotoUrl: (url: string) => void;
  uploadSuccess: boolean;
  uploadError: string;
  uploading: boolean;
  handleUploadPlant: () => void;
}

export function BuatTab({
  user,
  plantName,
  setPlantName,
  plantCategory,
  setPlantCategory,
  plantDescription,
  setPlantDescription,
  plantPhotoUrl,
  setPlantPhotoUrl,
  uploadSuccess,
  uploadError,
  uploading,
  handleUploadPlant,
}: BuatTabProps) {
  const { colorScheme } = useColorScheme();
  const isDark = colorScheme === 'dark';

  const isCollaborator = user?.role === 'COLLABORATOR' || user?.role === 'SUPERADMIN';
  const primaryGradient: [string, string] = isDark ? ['#16a34a', '#22c55e'] : ['#15803d', '#16a34a'];
  const textMutedColor = isDark ? '#047857' : '#71717a';

  if (!isCollaborator) {
    return (
      <View className="px-5 mt-2">
        <View className="rounded-3xl border border-zinc-200 dark:border-green-950 bg-white dark:bg-[#05261e]/40 p-6 items-center shadow-sm">
          <View className="w-14 h-14 rounded-full bg-amber-500/10 justify-center items-center mb-4">
            <Ionicons name="lock-closed" size={30} color="#ffb703" />
          </View>
          <Text className="text-lg font-black text-zinc-900 dark:text-white mb-2">Akses Terbatas</Text>
          <Text className="text-sm text-center text-zinc-500 dark:text-zinc-400 leading-normal mb-5">
            Hanya akun Kolaborator yang disetujui yang dapat mengunggah atau membuat artikel tanaman baru. Akun Anda saat ini terdaftar sebagai Pengguna Biasa ({user?.role || 'USER'}).
          </Text>
          <TouchableOpacity className="h-11 rounded-full bg-amber-500 justify-center items-center px-6" activeOpacity={0.7}>
            <Text className="text-zinc-950 text-sm font-bold">Daftar Sebagai Kolaborator</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View className="px-5 mt-2">
      <Text className="text-lg font-black tracking-wide mb-4 text-zinc-900 dark:text-white">Unggah Tanaman Baru</Text>
      
      <View className="rounded-3xl border border-zinc-150 dark:border-green-950/40 bg-white dark:bg-[#05261e]/40 p-5 shadow-sm shadow-black/5">
        {uploadSuccess && (
          <View className="flex-row items-center bg-emerald-500/10 border border-emerald-500/20 rounded-xl p-3 mb-4">
            <Ionicons name="checkmark-circle-outline" size={18} color="#2ed573" />
            <Text className="text-emerald-700 dark:text-emerald-400 text-xs font-semibold ml-2 flex-1">Tanaman berhasil diunggah!</Text>
          </View>
        )}

        {uploadError ? (
          <View className="flex-row items-center bg-red-500/10 border border-red-500/20 rounded-xl p-3 mb-4">
            <Ionicons name="alert-circle-outline" size={18} color="#ff4757" />
            <Text className="text-red-700 dark:text-red-400 text-xs font-semibold ml-2 flex-1">{uploadError}</Text>
          </View>
        ) : null}

        {/* Photo URL Input */}
        <Text className="text-[10px] font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider mb-2 ml-1">URL Foto Tanaman</Text>
        <View className="flex-row items-center border border-zinc-200 dark:border-green-950 bg-zinc-50 dark:bg-[#0b2e25] h-12 px-4 rounded-xl mb-4">
          <TextInput
            className="flex-1 text-zinc-900 dark:text-white text-sm"
            value={plantPhotoUrl}
            onChangeText={setPlantPhotoUrl}
            placeholder="Contoh: https://images.unsplash.com/..."
            placeholderTextColor={textMutedColor}
            autoCapitalize="none"
            autoCorrect={false}
          />
        </View>

        {/* Name Input */}
        <Text className="text-[10px] font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider mb-2 ml-1">Nama Tanaman</Text>
        <View className="flex-row items-center border border-zinc-200 dark:border-green-950 bg-zinc-50 dark:bg-[#0b2e25] h-12 px-4 rounded-xl mb-4">
          <TextInput
            className="flex-1 text-zinc-900 dark:text-white text-sm"
            value={plantName}
            onChangeText={setPlantName}
            placeholder="Contoh: Lidah Buaya (Aloe Vera)"
            placeholderTextColor={textMutedColor}
          />
        </View>

        {/* Category Input */}
        <Text className="text-[10px] font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider mb-2 ml-1">Kategori</Text>
        <View className="flex-row items-center border border-zinc-200 dark:border-green-950 bg-zinc-50 dark:bg-[#0b2e25] h-12 px-4 rounded-xl mb-4">
          <TextInput
            className="flex-1 text-zinc-900 dark:text-white text-sm"
            value={plantCategory}
            onChangeText={setPlantCategory}
            placeholder="Contoh: Tanaman Obat / Hias"
            placeholderTextColor={textMutedColor}
          />
        </View>

        {/* Description Input */}
        <Text className="text-[10px] font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider mb-2 ml-1">Deskripsi Lengkap</Text>
        <View className="flex-row items-start border border-zinc-200 dark:border-green-950 bg-zinc-50 dark:bg-[#0b2e25] h-24 p-3 rounded-xl mb-4">
          <TextInput
            className="flex-1 text-zinc-900 dark:text-white text-sm"
            style={{ textAlignVertical: 'top' }}
            value={plantDescription}
            onChangeText={setPlantDescription}
            placeholder="Jelaskan manfaat, cara perawatan, dan ciri-ciri tanaman..."
            placeholderTextColor={textMutedColor}
            multiline
            numberOfLines={4}
          />
        </View>

        <TouchableOpacity 
          className="h-13 rounded-full overflow-hidden mt-2 shadow-md shadow-emerald-500/10"
          activeOpacity={0.8}
          onPress={handleUploadPlant}
          disabled={uploading}
        >
          <LinearGradient
            colors={primaryGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            className="flex-1 justify-center items-center"
          >
            {uploading ? (
              <ActivityIndicator size="small" color="#ffffff" />
            ) : (
              <Text className="text-white text-sm font-bold">Unggah Data Tanaman</Text>
            )}
          </LinearGradient>
        </TouchableOpacity>
      </View>
    </View>
  );
}
