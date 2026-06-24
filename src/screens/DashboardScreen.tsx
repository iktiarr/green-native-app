import React, { useState, useEffect } from 'react';
import { Text, View, ScrollView, TouchableOpacity, RefreshControl } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { API_URL, fetchWithTimeout } from '../config/api';
import { useColorScheme } from 'nativewind';

// Import sub-components
import { HomeTab } from './dashboard/HomeTab';
import { BuatTab } from './dashboard/BuatTab';
import { ChatTab } from './dashboard/ChatTab';
import { PlantDetailView } from './dashboard/PlantDetailView';
import { SettingsView } from './dashboard/SettingsView';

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

interface DashboardScreenProps {
  user: { 
    username: string; 
    email: string;
    role?: 'USER' | 'COLLABORATOR' | 'SUPERADMIN';
    isApproved?: boolean;
  } | null;
  token: string | null;
  onLogout: () => void;
  onLoginPress: () => void;
}

export default function DashboardScreen({ user, token, onLogout, onLoginPress }: DashboardScreenProps) {
  const { colorScheme } = useColorScheme();
  const isDark = colorScheme === 'dark';
  
  // Navigation states
  const [activeTab, setActiveTab] = useState<'home' | 'buat' | 'chat'>('home');
  const [showSettings, setShowSettings] = useState<boolean>(false);
  const [selectedPlant, setSelectedPlant] = useState<PlantItem | null>(null);

  // Data states
  const [plants, setPlants] = useState<PlantItem[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loadingPlants, setLoadingPlants] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  // Upload Form states
  const [plantName, setPlantName] = useState('');
  const [plantCategory, setPlantCategory] = useState('');
  const [plantDescription, setPlantDescription] = useState('');
  const [plantPhotoUrl, setPlantPhotoUrl] = useState('');
  const [uploadSuccess, setUploadSuccess] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const [uploading, setUploading] = useState(false);

  const shuffleArray = <T,>(array: T[]): T[] => {
    const arr = [...array];
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  };

  const fetchPlants = async (search: string = '', shuffle: boolean = false) => {
    setLoadingPlants(true);
    try {
      const response = await fetchWithTimeout(`${API_URL}/api/plants?search=${encodeURIComponent(search)}`);
      const data = await response.json();
      if (response.ok) {
        let fetchedPlants = data.plants || [];
        if (shuffle) {
          fetchedPlants = shuffleArray(fetchedPlants);
        }
        setPlants(fetchedPlants);
      } else {
        console.error('Failed to fetch plants:', data.message);
      }
    } catch (error) {
      console.error('Fetch plants request error:', error);
    } finally {
      setLoadingPlants(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchPlants(searchQuery, true);
    setRefreshing(false);
  };

  useEffect(() => {
    if (!showSettings) {
      fetchPlants(searchQuery);
    }
  }, [searchQuery, showSettings]);

  const handleUploadPlant = async () => {
    if (!plantName.trim() || !plantDescription.trim()) {
      setUploadError('Nama dan deskripsi tanaman wajib diisi');
      return;
    }

    setUploading(true);
    setUploadError('');
    setUploadSuccess(false);

    try {
      const response = await fetchWithTimeout(`${API_URL}/api/plants`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: plantName.trim(),
          category: plantCategory.trim() || undefined,
          description: plantDescription.trim(),
          photoUrl: plantPhotoUrl.trim() || undefined,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setUploadError(data.message || 'Gagal mengunggah tanaman');
      } else {
        setUploadSuccess(true);
        setPlantName('');
        setPlantCategory('');
        setPlantDescription('');
        setPlantPhotoUrl('');
        fetchPlants('');
        setTimeout(() => setUploadSuccess(false), 4000);
      }
    } catch (error) {
      console.error('Upload plant request error:', error);
      setUploadError('Tidak dapat menghubungi server.');
    } finally {
      setUploading(false);
    }
  };

  const bgGradient: [string, string] = isDark ? ['#041c16', '#020e0b'] : ['#ffffff', '#f8faf9'];
  const primaryColor = isDark ? '#16a34a' : '#15803d';
  const textMutedColor = isDark ? '#047857' : '#71717a';

  return (
    <View className="flex-1 bg-white dark:bg-[#041c16]">
      {/* Background Gradient */}
      <LinearGradient
        colors={bgGradient}
        className="absolute inset-0"
      />

      {/* Header */}
      {selectedPlant ? (
        <View className="flex-row justify-between items-center px-5 pt-14 pb-4 border-b border-zinc-100 dark:border-green-950/40 bg-white/80 dark:bg-[#041c16]/80 backdrop-blur-md">
          <View className="flex-row items-center flex-1">
            <TouchableOpacity 
              onPress={() => setSelectedPlant(null)} 
              className="w-10 h-10 rounded-xl justify-center items-center mr-3 bg-black/5 dark:bg-white/10" 
              activeOpacity={0.7}
            >
              <Ionicons name="arrow-back" size={22} className="text-zinc-950 dark:text-white" />
            </TouchableOpacity>
            <Text className="text-lg font-extrabold flex-1 text-zinc-900 dark:text-white" numberOfLines={1}>
              {selectedPlant.name}
            </Text>
          </View>
        </View>
      ) : (
        <View className="flex-row justify-between items-center px-5 pt-14 pb-4 border-b border-zinc-100 dark:border-green-950/40 bg-white/80 dark:bg-[#041c16]/80 backdrop-blur-md">
          <View className="flex-row items-center flex-1">
            <Text className="text-xl font-black tracking-tight text-zinc-900 dark:text-white">Belajar Tanaman</Text>
          </View>
          <View className="flex-row items-center">
            <TouchableOpacity 
              className="w-10 h-10 rounded-xl justify-center items-center bg-black/5 dark:bg-white/10" 
              activeOpacity={0.7}
              onPress={() => {
                setShowSettings(!showSettings);
                setSelectedPlant(null);
              }}
            >
              <Ionicons name={showSettings ? "close-outline" : "settings-outline"} size={22} className="text-zinc-900 dark:text-white" />
            </TouchableOpacity>
          </View>
        </View>
      )}

      <ScrollView 
        contentContainerStyle={{ paddingTop: 20 }}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            colors={[primaryColor]}
            tintColor={primaryColor}
          />
        }
      >
        {showSettings ? (
          <SettingsView
            user={user}
            token={token}
            onLogout={onLogout}
            onLoginPress={onLoginPress}
          />
        ) : selectedPlant ? (
          <PlantDetailView plant={selectedPlant} />
        ) : activeTab === 'home' ? (
          <HomeTab
            loadingPlants={loadingPlants}
            plants={plants}
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            onPlantSelect={setSelectedPlant}
          />
        ) : activeTab === 'buat' ? (
          <BuatTab
            user={user}
            plantName={plantName}
            setPlantName={setPlantName}
            plantCategory={plantCategory}
            setPlantCategory={setPlantCategory}
            plantDescription={plantDescription}
            setPlantDescription={setPlantDescription}
            plantPhotoUrl={plantPhotoUrl}
            setPlantPhotoUrl={setPlantPhotoUrl}
            uploadSuccess={uploadSuccess}
            uploadError={uploadError}
            uploading={uploading}
            handleUploadPlant={handleUploadPlant}
          />
        ) : (
          <ChatTab />
        )}
        
        {/* Extra spacing at bottom to avoid overlap with navigation bar */}
        <View className="h-28" />
      </ScrollView>

      {/* Floating Bottom Navigation Bar */}
      <View className="absolute bottom-6 left-5 right-5 h-16 rounded-[24px] flex-row justify-around items-center border border-zinc-200 dark:border-green-950 bg-white/95 dark:bg-[#05261e]/95 shadow-lg shadow-black/5 elevation-8">
        <TouchableOpacity
          className="items-center justify-center w-20 h-full"
          onPress={() => {
            setShowSettings(false);
            setSelectedPlant(null);
            setActiveTab('home');
          }}
          activeOpacity={0.7}
        >
          <Ionicons
            name={activeTab === 'home' && !showSettings && !selectedPlant ? 'home' : 'home-outline'}
            size={22}
            color={activeTab === 'home' && !showSettings && !selectedPlant ? primaryColor : textMutedColor}
          />
          <Text 
            className="text-[10px] font-bold mt-1"
            style={{ color: activeTab === 'home' && !showSettings && !selectedPlant ? primaryColor : textMutedColor }}
          >
            Home
          </Text>
          {activeTab === 'home' && !showSettings && !selectedPlant && <View className="absolute bottom-1 w-4 h-[3px] rounded-full bg-emerald-700 dark:bg-emerald-400" />}
        </TouchableOpacity>

        {token ? (
          <>
            <TouchableOpacity
              className="items-center justify-center w-20 h-full"
              onPress={() => {
                setShowSettings(false);
                setSelectedPlant(null);
                setActiveTab('buat');
              }}
              activeOpacity={0.7}
            >
              <Ionicons
                name={activeTab === 'buat' && !showSettings ? 'add-circle' : 'add-circle-outline'}
                size={22}
                color={activeTab === 'buat' && !showSettings ? primaryColor : textMutedColor}
              />
              <Text 
                className="text-[10px] font-bold mt-1"
                style={{ color: activeTab === 'buat' && !showSettings ? primaryColor : textMutedColor }}
              >
                Buat
              </Text>
              {activeTab === 'buat' && !showSettings && <View className="absolute bottom-1 w-4 h-[3px] rounded-full bg-emerald-700 dark:bg-emerald-400" />}
            </TouchableOpacity>

            <TouchableOpacity
              className="items-center justify-center w-20 h-full"
              onPress={() => {
                setShowSettings(false);
                setSelectedPlant(null);
                setActiveTab('chat');
              }}
              activeOpacity={0.7}
            >
              <Ionicons
                name={activeTab === 'chat' && !showSettings ? 'chatbubbles' : 'chatbubbles-outline'}
                size={22}
                color={activeTab === 'chat' && !showSettings ? primaryColor : textMutedColor}
              />
              <Text 
                className="text-[10px] font-bold mt-1"
                style={{ color: activeTab === 'chat' && !showSettings ? primaryColor : textMutedColor }}
              >
                Chat
              </Text>
              {activeTab === 'chat' && !showSettings && <View className="absolute bottom-1 w-4 h-[3px] rounded-full bg-emerald-700 dark:bg-emerald-400" />}
            </TouchableOpacity>
          </>
        ) : (
          <TouchableOpacity
            className="items-center justify-center w-20 h-full"
            onPress={() => {
              setShowSettings(true);
              setSelectedPlant(null);
            }}
            activeOpacity={0.7}
          >
            <Ionicons
              name={showSettings ? 'settings' : 'settings-outline'}
              size={22}
              color={showSettings ? primaryColor : textMutedColor}
            />
            <Text 
              className="text-[10px] font-bold mt-1"
              style={{ color: showSettings ? primaryColor : textMutedColor }}
            >
              Pengaturan
            </Text>
            {showSettings && <View className="absolute bottom-1 w-4 h-[3px] rounded-full bg-emerald-700 dark:bg-emerald-400" />}
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}
