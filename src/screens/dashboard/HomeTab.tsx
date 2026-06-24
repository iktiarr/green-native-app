import React from 'react';
import { Text, View, TouchableOpacity, TextInput, Image, DimensionValue } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Skeleton } from '@/components/ui/skeleton';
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

interface HomeTabProps {
  loadingPlants: boolean;
  plants: PlantItem[];
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  onPlantSelect: (plant: PlantItem) => void;
}

// 1. StatCard internal sub-component
interface StatCardProps {
  title: string;
  value: string;
  change: string;
  isPositive: boolean;
  icon: keyof typeof Ionicons.glyphMap;
  colors: [string, string];
}

function StatCard({ title, value, change, isPositive, icon, colors }: StatCardProps) {
  return (
    <TouchableOpacity 
      className="flex-1 h-[120px] rounded-3xl overflow-hidden mx-1 border border-zinc-100 dark:border-green-950/20 shadow-sm shadow-black/5" 
      activeOpacity={0.9}
    >
      <LinearGradient
        colors={colors}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        className="flex-1 p-3 justify-between"
      >
        <View className="flex-row justify-between items-center">
          <View className="w-7 h-7 rounded-lg bg-white/20 justify-center items-center">
            <Ionicons name={icon} size={18} color="#ffffff" />
          </View>
          <View className={`px-1.5 py-0.5 rounded-md ${isPositive ? 'bg-emerald-500/25' : 'bg-red-500/25'}`}>
            <Text className={`text-[10px] font-extrabold ${isPositive ? 'text-emerald-300' : 'text-red-300'}`}>
              {isPositive ? '+' : ''}{change}
            </Text>
          </View>
        </View>
        <Text className="text-white text-2xl font-black mt-2">{value}</Text>
        <Text className="text-white/80 text-[10px] font-bold uppercase tracking-wider">{title}</Text>
      </LinearGradient>
    </TouchableOpacity>
  );
}

// 2. ProjectItem internal sub-component
interface ProjectItemProps {
  name: string;
  category: string;
  progress: number;
  statusColor: string;
  icon: keyof typeof Ionicons.glyphMap;
}

function ProjectItem({ name, category, progress, statusColor, icon }: ProjectItemProps) {
  return (
    <View className="flex-row items-center p-3.5 mb-3 rounded-2xl border border-zinc-100 dark:border-green-950/40 bg-zinc-50/50 dark:bg-[#07241d]/40">
      <View 
        className="w-11 h-11 rounded-xl justify-center items-center mr-3"
        style={{ backgroundColor: `${statusColor}15` }}
      >
        <Ionicons name={icon} size={22} color={statusColor} />
      </View>
      <View className="flex-1">
        <Text className="text-sm font-bold text-zinc-900 dark:text-white">{name}</Text>
        <Text className="text-xs text-zinc-400 dark:text-zinc-500 mt-0.5">{category}</Text>
        
        {/* Progress Bar */}
        <View className="h-1.5 bg-zinc-200 dark:bg-green-950/60 rounded-full mt-2 overflow-hidden">
          <View 
            className="h-full rounded-full" 
            style={{ width: `${progress}%`, backgroundColor: statusColor }} 
          />
        </View>
      </View>
      <View className="items-end ml-3">
        <Text className="text-xs font-bold" style={{ color: statusColor }}>{progress}%</Text>
        <Text className="text-[10px] text-zinc-400 dark:text-zinc-500 mt-1">2j lalu</Text>
      </View>
    </View>
  );
}

export function HomeTab({
  loadingPlants,
  plants,
  searchQuery,
  setSearchQuery,
  onPlantSelect,
}: HomeTabProps) {
  const { colorScheme } = useColorScheme();
  const isDark = colorScheme === 'dark';

  // Natural plant gradients based on theme
  const statCardGrad1: [string, string] = isDark ? ['#052e21', '#0a4935'] : ['#15803d', '#16a34a'];
  const statCardGrad2: [string, string] = isDark ? ['#0c2d48', '#143d5f'] : ['#0369a1', '#0284c7'];
  const statCardGrad3: [string, string] = isDark ? ['#3e2105', '#57300a'] : ['#b45309', '#d97706'];

  const weeklyData: { day: string; value: number; height: DimensionValue }[] = [
    { day: 'Sen', value: 40, height: '40%' },
    { day: 'Sel', value: 75, height: '75%' },
    { day: 'Rab', value: 55, height: '55%' },
    { day: 'Kam', value: 90, height: '90%' },
    { day: 'Jum', value: 65, height: '65%' },
    { day: 'Sab', value: 85, height: '85%' },
    { day: 'Min', value: 100, height: '100%' },
  ];

  const primaryColor = isDark ? '#16a34a' : '#15803d';

  return (
    <View className="px-5">
      {/* Search Bar */}
      <View className="flex-row items-center border border-zinc-200 dark:border-green-950 bg-white dark:bg-[#0b2e25] h-13 px-4 rounded-2xl mb-5 shadow-sm shadow-black/5">
        <Ionicons name="search-outline" size={20} className="text-zinc-400 dark:text-emerald-500/60 mr-2" />
        <TextInput
          className="flex-1 text-sm text-zinc-900 dark:text-white"
          placeholder="Cari artikel tanaman obat/hias..."
          placeholderTextColor={isDark ? '#047857' : '#a1a1aa'}
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
        {searchQuery ? (
          <TouchableOpacity onPress={() => setSearchQuery('')}>
            <Ionicons name="close-circle" size={18} className="text-zinc-400 dark:text-emerald-500/60" />
          </TouchableOpacity>
        ) : null}
      </View>

      {/* Stats Cards Section */}
      <View className="flex-row justify-between mb-5 -mx-1">
        <StatCard
          title="Total Tanaman"
          value="142"
          change="12%"
          isPositive={true}
          icon="leaf"
          colors={statCardGrad1}
        />
        <StatCard
          title="Kontributor"
          value="24"
          change="8%"
          isPositive={true}
          icon="people"
          colors={statCardGrad2}
        />
        <StatCard
          title="Artikel Baru"
          value="18"
          change="2"
          isPositive={false}
          icon="book"
          colors={statCardGrad3}
        />
      </View>

      {/* Custom Weekly Chart */}
      <View className="rounded-[28px] border border-zinc-200 dark:border-green-950/40 bg-white dark:bg-[#05261e]/40 p-4 mb-6 shadow-sm shadow-black/5">
        <View className="flex-row justify-between items-center mb-5">
          <View>
            <Text className="text-sm font-extrabold text-zinc-900 dark:text-white tracking-wider">Statistik Pembaca</Text>
            <Text className="text-xs text-zinc-400 dark:text-zinc-500 mt-0.5">Pengunjung Artikel Mingguan</Text>
          </View>
          <View className="bg-zinc-100 dark:bg-[#082a22] px-3 py-1.5 rounded-xl">
            <Text className="text-xs font-semibold text-zinc-800 dark:text-zinc-300">Juni 2026</Text>
          </View>
        </View>
        
        {/* Custom Bar Chart Visual */}
        <View className="flex-row justify-between items-end h-40 pt-4 pb-2 px-1">
          {weeklyData.map((data, index) => (
            <View key={index} className="items-center flex-1">
              <View className="w-3 bg-zinc-150 dark:bg-green-950/40 h-28 rounded-full justify-end overflow-hidden">
                <LinearGradient
                  colors={isDark ? ['#16a34a', '#22c55e'] : ['#15803d', '#16a34a']}
                  style={{ height: data.height }}
                  className="w-full rounded-full"
                />
              </View>
              <Text className="text-[10px] text-zinc-400 dark:text-zinc-500 mt-2 font-bold">{data.day}</Text>
            </View>
          ))}
        </View>
      </View>

      {/* Active Projects (Topik Populer) */}
      <Text className="text-base font-black tracking-wide mb-4 text-zinc-900 dark:text-white">Topik Terpopuler</Text>
      <View className="mb-6">
        <ProjectItem
          name="Herbal Masuk Angin"
          category="Tanaman Obat • Jahe & Kencur"
          progress={80}
          statusColor={isDark ? '#22c55e' : '#15803d'}
          icon="medical"
        />
        <ProjectItem
          name="Budidaya Anggrek"
          category="Tanaman Hias • Indoor"
          progress={55}
          statusColor={isDark ? '#34d399' : '#059669'}
          icon="rose"
        />
      </View>

      {/* Feed Tanaman */}
      <Text className="text-base font-black tracking-wide mb-4 text-zinc-900 dark:text-white">Katalog Tanaman</Text>
      
      <View className="mb-10">
        {loadingPlants ? (
          // Skeleton Loader
          <View className="space-y-6">
            <View className="mb-6">
              <Skeleton height={180} className="w-full rounded-none mx-[-20px]" />
              <View className="mt-4 space-y-2">
                <Skeleton height={20} className="w-3/5 rounded-md" />
                <Skeleton height={14} className="w-4/5 rounded-md" />
              </View>
            </View>
            <View className="mb-6">
              <Skeleton height={180} className="w-full rounded-none mx-[-20px]" />
              <View className="mt-4 space-y-2">
                <Skeleton height={20} className="w-3/5 rounded-md" />
                <Skeleton height={14} className="w-4/5 rounded-md" />
              </View>
            </View>
          </View>
        ) : plants.length === 0 ? (
          <View className="items-center justify-center py-10 rounded-3xl border border-zinc-200 dark:border-green-950/40 bg-white dark:bg-[#05261e]/40 shadow-sm">
            <Ionicons name="leaf-outline" size={48} className="text-zinc-300 dark:text-zinc-600" />
            <Text className="text-sm font-semibold mt-3 text-zinc-600 dark:text-zinc-400">Tidak ada tanaman ditemukan</Text>
          </View>
        ) : (
          plants.map((plant) => (
            <TouchableOpacity 
              key={plant.id} 
              className="mb-8 mx-[-20px] bg-transparent active:opacity-95"
              onPress={() => onPlantSelect(plant)}
              activeOpacity={0.9}
            >
              {plant.photoUrl ? (
                <View className="w-full aspect-[2/1] overflow-hidden">
                  <Image
                    source={{ uri: plant.photoUrl }}
                    className="w-full h-full"
                    resizeMode="cover"
                  />
                </View>
              ) : null}

              <View className="px-5 pt-3">
                <Text className="text-lg font-extrabold text-zinc-900 dark:text-white tracking-tight">{plant.name}</Text>
                
                <View className="flex-row items-center mt-1 mb-1.5">
                  <Ionicons name="person-circle-outline" size={16} color={primaryColor} className="mr-1" />
                  <Text className="text-xs text-zinc-400 dark:text-zinc-500 font-semibold">
                    {plant.creator?.username || 'Kolaborator'} • {plant.creator?.role === 'SUPERADMIN' ? 'Admin' : 'Kolaborator'}
                  </Text>
                </View>

                <Text className="text-sm text-zinc-500 dark:text-zinc-400 leading-snug" numberOfLines={2}>
                  {plant.description}
                </Text>
                
                <TouchableOpacity onPress={() => onPlantSelect(plant)} activeOpacity={0.7} className="mt-1 self-start">
                  <Text className="text-sm font-bold text-emerald-700 dark:text-emerald-400">Selengkapnya</Text>
                </TouchableOpacity>

                <View className="flex-row justify-between border-t border-zinc-100 dark:border-green-950/20 pt-3 mt-3">
                  <TouchableOpacity className="flex-1 flex-row justify-center items-center py-2 active:opacity-75" activeOpacity={0.7}>
                    <Ionicons name="heart-outline" size={18} className="text-zinc-400 dark:text-zinc-500 mr-2" />
                    <Text className="text-xs font-bold text-zinc-500 dark:text-zinc-400">Suka</Text>
                  </TouchableOpacity>
                  <TouchableOpacity className="flex-1 flex-row justify-center items-center py-2 active:opacity-75" activeOpacity={0.7}>
                    <Ionicons name="bookmark-outline" size={18} className="text-zinc-400 dark:text-zinc-500 mr-2" />
                    <Text className="text-xs font-bold text-zinc-500 dark:text-zinc-400">Simpan</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </TouchableOpacity>
          ))
        )}
      </View>
    </View>
  );
}
