import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, ScrollView, TouchableOpacity, Dimensions, Image, DimensionValue, TextInput, Switch, ActivityIndicator, RefreshControl } from 'react-native';
import { API_URL } from '../config/api';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';

const { width } = Dimensions.get('window');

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
    <TouchableOpacity style={styles.card} activeOpacity={0.9}>
      <LinearGradient
        colors={colors}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.cardGradient}
      >
        <View style={styles.cardHeader}>
          <View style={styles.cardIconBg}>
            <Ionicons name={icon} size={20} color="#ffffff" />
          </View>
          <View style={[styles.badge, { backgroundColor: isPositive ? 'rgba(46, 213, 115, 0.2)' : 'rgba(255, 71, 87, 0.2)' }]}>
            <Text style={[styles.badgeText, { color: isPositive ? '#2ed573' : '#ff4757' }]}>
              {isPositive ? '+' : ''}{change}
            </Text>
          </View>
        </View>
        <Text style={styles.cardValue}>{value}</Text>
        <Text style={styles.cardTitle}>{title}</Text>
      </LinearGradient>
    </TouchableOpacity>
  );
}

interface ProjectItemProps {
  name: string;
  category: string;
  progress: number;
  statusColor: string;
  icon: keyof typeof Ionicons.glyphMap;
}

function ProjectItem({ name, category, progress, statusColor, icon }: ProjectItemProps) {
  return (
    <View style={styles.projectItem}>
      <View style={[styles.projectIconContainer, { backgroundColor: `${statusColor}15` }]}>
        <Ionicons name={icon} size={22} color={statusColor} />
      </View>
      <View style={styles.projectDetails}>
        <Text style={styles.projectName}>{name}</Text>
        <Text style={styles.projectCategory}>{category}</Text>
        
        {/* Progress Bar */}
        <View style={styles.progressBarBg}>
          <View style={[styles.progressBarFill, { width: `${progress}%`, backgroundColor: statusColor }]} />
        </View>
      </View>
      <View style={styles.projectMeta}>
        <Text style={[styles.projectProgressText, { color: statusColor }]}>{progress}%</Text>
        <Text style={styles.projectTime}>2j lalu</Text>
      </View>
    </View>
  );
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
}

export default function DashboardScreen({ user, token, onLogout }: DashboardScreenProps) {
  const [activeTab, setActiveTab] = useState<'home' | 'buat' | 'chat'>('home');
  const [showSettings, setShowSettings] = useState<boolean>(false);

  // Settings sub-view state
  const [settingsSubView, setSettingsSubView] = useState<'profile' | 'general' | 'security' | 'badge' | 'notifications' | 'others' | null>(null);

  // Plants list and search state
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

  const [plants, setPlants] = useState<PlantItem[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loadingPlants, setLoadingPlants] = useState(false);
  const [selectedPlant, setSelectedPlant] = useState<PlantItem | null>(null);

  // Form states for uploading plant (Buat tab)
  const [plantName, setPlantName] = useState('');
  const [plantCategory, setPlantCategory] = useState('');
  const [plantDescription, setPlantDescription] = useState('');
  const [plantPhotoUrl, setPlantPhotoUrl] = useState('');
  const [uploadSuccess, setUploadSuccess] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const [uploading, setUploading] = useState(false);

  const [refreshing, setRefreshing] = useState(false);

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
      const response = await fetch(`${API_URL}/api/plants?search=${encodeURIComponent(search)}`);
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
      const response = await fetch(`${API_URL}/api/plants`, {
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
        // Refresh feed data
        fetchPlants('');
        // Clear success message after 4 seconds
        setTimeout(() => setUploadSuccess(false), 4000);
      }
    } catch (error) {
      console.error('Upload plant request error:', error);
      setUploadError('Tidak dapat menghubungi server.');
    } finally {
      setUploading(false);
    }
  };

  // Profile fields state
  const [fullName, setFullName] = useState(user?.username || 'Masdan');
  const [phoneNumber, setPhoneNumber] = useState('+62 812-3456-7890');
  const [bio, setBio] = useState('Pencinta botani dan tanaman obat tradisional.');
  const [profileSaved, setProfileSaved] = useState(false);

  // General settings state
  const [language, setLanguage] = useState<'id' | 'en'>('id');
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [vibrationEnabled, setVibrationEnabled] = useState(true);

  // Security settings state
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordSaved, setPasswordSaved] = useState(false);
  const [biometricsEnabled, setBiometricsEnabled] = useState(false);

  // Notifications settings state
  const [pushNotif, setPushNotif] = useState(true);
  const [emailNotif, setEmailNotif] = useState(false);
  const [chatNotif, setChatNotif] = useState(true);
  const [plantUpdateNotif, setPlantUpdateNotif] = useState(true);

  // Dummy data for custom chart
  const weeklyData: { day: string; value: number; height: DimensionValue }[] = [
    { day: 'Sen', value: 40, height: '40%' },
    { day: 'Sel', value: 75, height: '75%' },
    { day: 'Rab', value: 55, height: '55%' },
    { day: 'Kam', value: 90, height: '90%' },
    { day: 'Jum', value: 65, height: '65%' },
    { day: 'Sab', value: 85, height: '85%' },
    { day: 'Min', value: 100, height: '100%' },
  ];

  return (
    <View style={styles.container}>
      {/* Background Gradient */}
      <LinearGradient
        colors={['#0c0914', '#151124', '#0c0914']}
        style={StyleSheet.absoluteFill}
      />

      {/* Header */}
      {selectedPlant ? (
        <View style={styles.header}>
          <View style={[styles.headerLeft, { flexDirection: 'row', alignItems: 'center', flex: 1 }]}>
            <TouchableOpacity 
              onPress={() => setSelectedPlant(null)} 
              style={styles.backBtn} 
              activeOpacity={0.7}
            >
              <Ionicons name="arrow-back" size={22} color="#ffffff" />
            </TouchableOpacity>
            <Text style={styles.detailHeaderTitle} numberOfLines={1}>{selectedPlant.name}</Text>
          </View>
        </View>
      ) : (
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <Text style={styles.welcomeText}>Selamat Datang,</Text>
            <Text style={styles.userName}>{user ? user.username : 'Masdan'}</Text>
          </View>
          <View style={styles.headerRight}>
            <TouchableOpacity 
              style={styles.headerButton} 
              activeOpacity={0.7}
              onPress={() => {
                setShowSettings(!showSettings);
                setSettingsSubView(null);
                setSelectedPlant(null);
              }}
            >
              <Ionicons name={showSettings ? "close-outline" : "settings-outline"} size={22} color="#ffffff" />
            </TouchableOpacity>
          </View>
        </View>
      )}

      <ScrollView 
        contentContainerStyle={styles.scrollContent} 
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            colors={['#c77dff']}
            tintColor="#c77dff"
          />
        }
      >
        {showSettings ? (
          settingsSubView === 'profile' ? (
            <View style={styles.settingsContainer}>
              <View style={styles.subViewHeader}>
                <TouchableOpacity onPress={() => { setSettingsSubView(null); setProfileSaved(false); }} style={styles.backBtn} activeOpacity={0.7}>
                  <Ionicons name="arrow-back" size={20} color="#ffffff" />
                </TouchableOpacity>
                <Text style={styles.subViewTitle}>Profil Saya</Text>
              </View>

              <View style={styles.settingsCard}>
                <View style={styles.profileSection}>
                  <View style={styles.profileAvatarLarge}>
                    <Ionicons name="person" size={32} color="#ffffff" />
                    <TouchableOpacity style={styles.avatarEditBadge} activeOpacity={0.8}>
                      <Ionicons name="camera" size={14} color="#ffffff" />
                    </TouchableOpacity>
                  </View>
                  <Text style={styles.profileNameText}>{fullName}</Text>
                  <Text style={styles.profileRoleText}>{user ? user.role : 'USER'}</Text>
                </View>

                {profileSaved && (
                  <View style={styles.successAlert}>
                    <Ionicons name="checkmark-circle-outline" size={18} color="#2ed573" />
                    <Text style={styles.successAlertText}>Profil berhasil disimpan!</Text>
                  </View>
                )}

                <Text style={styles.inputLabel}>Nama Lengkap</Text>
                <View style={styles.formInputContainer}>
                  <TextInput
                    style={styles.formInput}
                    value={fullName}
                    onChangeText={setFullName}
                    placeholder="Nama Lengkap"
                    placeholderTextColor="#4a5568"
                  />
                </View>

                <Text style={styles.inputLabel}>No. Telepon</Text>
                <View style={styles.formInputContainer}>
                  <TextInput
                    style={styles.formInput}
                    value={phoneNumber}
                    onChangeText={setPhoneNumber}
                    placeholder="Contoh: +62 812-xxxx-xxxx"
                    placeholderTextColor="#4a5568"
                    keyboardType="phone-pad"
                  />
                </View>

                <Text style={styles.inputLabel}>Bio Singkat</Text>
                <View style={[styles.formInputContainer, { height: 80, alignItems: 'flex-start', paddingTop: 10 }]}>
                  <TextInput
                    style={[styles.formInput, { textAlignVertical: 'top' }]}
                    value={bio}
                    onChangeText={setBio}
                    placeholder="Tulis bio singkat tentang Anda..."
                    placeholderTextColor="#4a5568"
                    multiline
                    numberOfLines={3}
                  />
                </View>

                <TouchableOpacity 
                  style={styles.submitBtn}
                  activeOpacity={0.8}
                  onPress={() => {
                    setProfileSaved(true);
                    setTimeout(() => setProfileSaved(false), 3000);
                  }}
                >
                  <LinearGradient
                    colors={['#9d4edd', '#7b2cbf']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={styles.submitBtnGradient}
                  >
                    <Text style={styles.submitBtnText}>Simpan Perubahan</Text>
                  </LinearGradient>
                </TouchableOpacity>
              </View>
            </View>
          ) : settingsSubView === 'general' ? (
            <View style={styles.settingsContainer}>
              <View style={styles.subViewHeader}>
                <TouchableOpacity onPress={() => setSettingsSubView(null)} style={styles.backBtn} activeOpacity={0.7}>
                  <Ionicons name="arrow-back" size={20} color="#ffffff" />
                </TouchableOpacity>
                <Text style={styles.subViewTitle}>Pengaturan Umum</Text>
              </View>

              <View style={styles.settingsCard}>
                <Text style={styles.inputLabel}>Bahasa Aplikasi</Text>
                <View style={styles.langSelector}>
                  <TouchableOpacity 
                    style={[styles.langBtn, language === 'id' && styles.langBtnActive]} 
                    onPress={() => setLanguage('id')}
                    activeOpacity={0.7}
                  >
                    <Text style={[styles.langBtnText, language === 'id' && styles.langBtnTextActive]}>Bahasa Indonesia</Text>
                  </TouchableOpacity>
                  <TouchableOpacity 
                    style={[styles.langBtn, language === 'en' && styles.langBtnActive]} 
                    onPress={() => setLanguage('en')}
                    activeOpacity={0.7}
                  >
                    <Text style={[styles.langBtnText, language === 'en' && styles.langBtnTextActive]}>English</Text>
                  </TouchableOpacity>
                </View>

                <View style={styles.settingsDivider} />

                <View style={styles.toggleRow}>
                  <View style={styles.toggleRowLabel}>
                    <Text style={styles.toggleTitle}>Mode Gelap</Text>
                    <Text style={styles.toggleDesc}>Tema gelap neon premium diaktifkan</Text>
                  </View>
                  <Switch
                    value={true}
                    disabled={true}
                    trackColor={{ false: '#2d3748', true: '#c77dff' }}
                    thumbColor="#ffffff"
                  />
                </View>

                <View style={styles.toggleRow}>
                  <View style={styles.toggleRowLabel}>
                    <Text style={styles.toggleTitle}>Efek Suara</Text>
                    <Text style={styles.toggleDesc}>Mainkan suara navigasi aplikasi</Text>
                  </View>
                  <Switch
                    value={soundEnabled}
                    onValueChange={setSoundEnabled}
                    trackColor={{ false: '#2d3748', true: '#c77dff' }}
                    thumbColor={soundEnabled ? '#ffffff' : '#a0aec0'}
                  />
                </View>

                <View style={styles.toggleRow}>
                  <View style={styles.toggleRowLabel}>
                    <Text style={styles.toggleTitle}>Haptic Feedback</Text>
                    <Text style={styles.toggleDesc}>Gunakan getaran lembut pada interaksi</Text>
                  </View>
                  <Switch
                    value={vibrationEnabled}
                    onValueChange={setVibrationEnabled}
                    trackColor={{ false: '#2d3748', true: '#c77dff' }}
                    thumbColor={vibrationEnabled ? '#ffffff' : '#a0aec0'}
                  />
                </View>
              </View>
            </View>
          ) : settingsSubView === 'security' ? (
            <View style={styles.settingsContainer}>
              <View style={styles.subViewHeader}>
                <TouchableOpacity onPress={() => { setSettingsSubView(null); setOldPassword(''); setNewPassword(''); setConfirmPassword(''); setPasswordSaved(false); }} style={styles.backBtn} activeOpacity={0.7}>
                  <Ionicons name="arrow-back" size={20} color="#ffffff" />
                </TouchableOpacity>
                <Text style={styles.subViewTitle}>Keamanan</Text>
              </View>

              <View style={styles.settingsCard}>
                <Text style={styles.cardSubtitle}>Ganti Password</Text>
                
                {passwordSaved && (
                  <View style={styles.successAlert}>
                    <Ionicons name="checkmark-circle-outline" size={18} color="#2ed573" />
                    <Text style={styles.successAlertText}>Password berhasil diperbarui!</Text>
                  </View>
                )}

                <Text style={styles.inputLabel}>Password Saat Ini</Text>
                <View style={styles.formInputContainer}>
                  <TextInput
                    style={styles.formInput}
                    value={oldPassword}
                    onChangeText={setOldPassword}
                    secureTextEntry
                    placeholder="••••••••"
                    placeholderTextColor="#4a5568"
                  />
                </View>

                <Text style={styles.inputLabel}>Password Baru</Text>
                <View style={styles.formInputContainer}>
                  <TextInput
                    style={styles.formInput}
                    value={newPassword}
                    onChangeText={setNewPassword}
                    secureTextEntry
                    placeholder="Minimal 6 karakter"
                    placeholderTextColor="#4a5568"
                  />
                </View>

                <Text style={styles.inputLabel}>Konfirmasi Password Baru</Text>
                <View style={styles.formInputContainer}>
                  <TextInput
                    style={styles.formInput}
                    value={confirmPassword}
                    onChangeText={setConfirmPassword}
                    secureTextEntry
                    placeholder="Ulangi password baru"
                    placeholderTextColor="#4a5568"
                  />
                </View>

                <TouchableOpacity 
                  style={styles.submitBtn}
                  activeOpacity={0.8}
                  onPress={() => {
                    if (oldPassword && newPassword && confirmPassword) {
                      setPasswordSaved(true);
                      setOldPassword('');
                      setNewPassword('');
                      setConfirmPassword('');
                      setTimeout(() => setPasswordSaved(false), 3000);
                    }
                  }}
                >
                  <LinearGradient
                    colors={['#9d4edd', '#7b2cbf']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={styles.submitBtnGradient}
                  >
                    <Text style={styles.submitBtnText}>Perbarui Password</Text>
                  </LinearGradient>
                </TouchableOpacity>

                <View style={styles.settingsDivider} />

                <Text style={styles.cardSubtitle}>Otentikasi Login</Text>

                <View style={styles.toggleRow}>
                  <View style={styles.toggleRowLabel}>
                    <Text style={styles.toggleTitle}>Sidik Jari / Face ID</Text>
                    <Text style={styles.toggleDesc}>Masuk lebih cepat dengan biometrik</Text>
                  </View>
                  <Switch
                    value={biometricsEnabled}
                    onValueChange={setBiometricsEnabled}
                    trackColor={{ false: '#2d3748', true: '#c77dff' }}
                    thumbColor={biometricsEnabled ? '#ffffff' : '#a0aec0'}
                  />
                </View>

                <TouchableOpacity style={styles.secondaryBtn} activeOpacity={0.7}>
                  <Text style={styles.secondaryBtnText}>Keluar dari Semua Sesi Lain</Text>
                </TouchableOpacity>
              </View>
            </View>
          ) : settingsSubView === 'badge' ? (
            <View style={styles.settingsContainer}>
              <View style={styles.subViewHeader}>
                <TouchableOpacity onPress={() => setSettingsSubView(null)} style={styles.backBtn} activeOpacity={0.7}>
                  <Ionicons name="arrow-back" size={20} color="#ffffff" />
                </TouchableOpacity>
                <Text style={styles.subViewTitle}>Badge & Prestasi</Text>
              </View>

              <Text style={styles.badgeSectionIntro}>
                Dapatkan lencana prestisius dengan aktif berkontribusi dan mempelajari dunia botani.
              </Text>

              <View style={styles.badgeGrid}>
                <View style={styles.badgeCard}>
                  <View style={[styles.badgeIconContainer, styles.badgeUnlocked]}>
                    <Ionicons name="leaf" size={28} color="#2ed573" />
                  </View>
                  <Text style={styles.badgeName}>Pecinta Daun</Text>
                  <Text style={styles.badgeDesc}>Akun pertama terdaftar</Text>
                  <View style={styles.badgeStatusActive}>
                    <Text style={styles.badgeStatusTextActive}>Tersedia</Text>
                  </View>
                </View>

                <View style={styles.badgeCard}>
                  <View style={[
                    styles.badgeIconContainer, 
                    user?.role === 'COLLABORATOR' && user?.isApproved ? styles.badgeUnlockedCollab : styles.badgeLocked
                  ]}>
                    <Ionicons name="checkmark-circle" size={28} color={user?.role === 'COLLABORATOR' && user?.isApproved ? "#00b4d8" : "#4a5568"} />
                  </View>
                  <Text style={styles.badgeName}>Kolaborator Ahli</Text>
                  <Text style={styles.badgeDesc}>Akun kontributor terverifikasi</Text>
                  {user?.role === 'COLLABORATOR' && user?.isApproved ? (
                    <View style={styles.badgeStatusActiveCollab}>
                      <Text style={styles.badgeStatusTextCollab}>Aktif</Text>
                    </View>
                  ) : (
                    <View style={styles.badgeStatusLocked}>
                      <Ionicons name="lock-closed" size={10} color="#718096" style={{ marginRight: 4 }} />
                      <Text style={styles.badgeStatusTextLocked}>Terkunci</Text>
                    </View>
                  )}
                </View>

                <View style={styles.badgeCard}>
                  <View style={[styles.badgeIconContainer, styles.badgeLocked]}>
                    <Ionicons name="flask" size={28} color="#4a5568" />
                  </View>
                  <Text style={styles.badgeName}>Spesialis Herbal</Text>
                  <Text style={styles.badgeDesc}>Unggah 5 jenis tanaman obat</Text>
                  <View style={styles.badgeStatusLocked}>
                    <Ionicons name="lock-closed" size={10} color="#718096" style={{ marginRight: 4 }} />
                    <Text style={styles.badgeStatusTextLocked}>Terkunci</Text>
                  </View>
                </View>

                <View style={styles.badgeCard}>
                  <View style={[styles.badgeIconContainer, styles.badgeLocked]}>
                    <Ionicons name="book" size={28} color="#4a5568" />
                  </View>
                  <Text style={styles.badgeName}>Kreator Botani</Text>
                  <Text style={styles.badgeDesc}>Unggah total 10 data tanaman</Text>
                  <View style={styles.badgeStatusLocked}>
                    <Ionicons name="lock-closed" size={10} color="#718096" style={{ marginRight: 4 }} />
                    <Text style={styles.badgeStatusTextLocked}>Terkunci</Text>
                  </View>
                </View>
              </View>
            </View>
          ) : settingsSubView === 'notifications' ? (
            <View style={styles.settingsContainer}>
              <View style={styles.subViewHeader}>
                <TouchableOpacity onPress={() => setSettingsSubView(null)} style={styles.backBtn} activeOpacity={0.7}>
                  <Ionicons name="arrow-back" size={20} color="#ffffff" />
                </TouchableOpacity>
                <Text style={styles.subViewTitle}>Notifikasi</Text>
              </View>

              <View style={styles.settingsCard}>
                <View style={styles.toggleRow}>
                  <View style={styles.toggleRowLabel}>
                    <Text style={styles.toggleTitle}>Notifikasi Push</Text>
                    <Text style={styles.toggleDesc}>Aktifkan push alert ke handphone</Text>
                  </View>
                  <Switch
                    value={pushNotif}
                    onValueChange={setPushNotif}
                    trackColor={{ false: '#2d3748', true: '#c77dff' }}
                    thumbColor={pushNotif ? '#ffffff' : '#a0aec0'}
                  />
                </View>

                <View style={styles.toggleRow}>
                  <View style={styles.toggleRowLabel}>
                    <Text style={styles.toggleTitle}>Email Mingguan</Text>
                    <Text style={styles.toggleDesc}>Terima newsletter mingguan tanaman</Text>
                  </View>
                  <Switch
                    value={emailNotif}
                    onValueChange={setEmailNotif}
                    trackColor={{ false: '#2d3748', true: '#c77dff' }}
                    thumbColor={emailNotif ? '#ffffff' : '#a0aec0'}
                  />
                </View>

                <View style={styles.toggleRow}>
                  <View style={styles.toggleRowLabel}>
                    <Text style={styles.toggleTitle}>Obrolan Baru</Text>
                    <Text style={styles.toggleDesc}>Terima pemberitahuan pesan masuk</Text>
                  </View>
                  <Switch
                    value={chatNotif}
                    onValueChange={setChatNotif}
                    trackColor={{ false: '#2d3748', true: '#c77dff' }}
                    thumbColor={chatNotif ? '#ffffff' : '#a0aec0'}
                  />
                </View>

                <View style={styles.toggleRow}>
                  <View style={styles.toggleRowLabel}>
                    <Text style={styles.toggleTitle}>Update Tanaman Baru</Text>
                    <Text style={styles.toggleDesc}>Beri tahu ketika ada tanaman baru rilis</Text>
                  </View>
                  <Switch
                    value={plantUpdateNotif}
                    onValueChange={setPlantUpdateNotif}
                    trackColor={{ false: '#2d3748', true: '#c77dff' }}
                    thumbColor={plantUpdateNotif ? '#ffffff' : '#a0aec0'}
                  />
                </View>
              </View>
            </View>
          ) : settingsSubView === 'others' ? (
            <View style={styles.settingsContainer}>
              <View style={styles.subViewHeader}>
                <TouchableOpacity onPress={() => setSettingsSubView(null)} style={styles.backBtn} activeOpacity={0.7}>
                  <Ionicons name="arrow-back" size={20} color="#ffffff" />
                </TouchableOpacity>
                <Text style={styles.subViewTitle}>Lainnya</Text>
              </View>

              <View style={styles.settingsCard}>
                <TouchableOpacity style={styles.settingsItem} activeOpacity={0.7}>
                  <View style={styles.settingsItemLeft}>
                    <Ionicons name="help-circle-outline" size={20} color="#c77dff" style={{ marginRight: 12 }} />
                    <Text style={styles.settingsItemText}>Pusat Bantuan & FAQ</Text>
                  </View>
                  <Ionicons name="chevron-forward" size={16} color="#4a5568" />
                </TouchableOpacity>

                <TouchableOpacity style={styles.settingsItem} activeOpacity={0.7}>
                  <View style={styles.settingsItemLeft}>
                    <Ionicons name="shield-outline" size={20} color="#c77dff" style={{ marginRight: 12 }} />
                    <Text style={styles.settingsItemText}>Kebijakan Privasi</Text>
                  </View>
                  <Ionicons name="chevron-forward" size={16} color="#4a5568" />
                </TouchableOpacity>

                <TouchableOpacity style={styles.settingsItem} activeOpacity={0.7}>
                  <View style={styles.settingsItemLeft}>
                    <Ionicons name="document-text-outline" size={20} color="#c77dff" style={{ marginRight: 12 }} />
                    <Text style={styles.settingsItemText}>Syarat & Ketentuan</Text>
                  </View>
                  <Ionicons name="chevron-forward" size={16} color="#4a5568" />
                </TouchableOpacity>

                <View style={styles.settingsDivider} />

                <TouchableOpacity style={styles.deleteAccBtn} activeOpacity={0.8}>
                  <LinearGradient
                    colors={['#7f1d1d', '#991b1b']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={styles.deleteAccBtnGradient}
                  >
                    <Ionicons name="trash-outline" size={18} color="#ffffff" style={{ marginRight: 8 }} />
                    <Text style={styles.deleteAccBtnText}>Hapus Akun Permanen</Text>
                  </LinearGradient>
                </TouchableOpacity>
              </View>

              <Text style={styles.versionText}>Aplikasi Dunia Belajar Tanaman v1.2.0 (Build 34)</Text>
            </View>
          ) : (
            <View style={styles.settingsContainer}>
              <Text style={styles.sectionTitle}>Pengaturan Akun</Text>
              
              <View style={styles.settingsCard}>
                <View style={styles.profileSection}>
                  <View style={styles.profileAvatarLarge}>
                    <Ionicons name="person" size={32} color="#ffffff" />
                  </View>
                  <Text style={styles.profileNameText}>{fullName}</Text>
                  <Text style={styles.profileRoleText}>{user ? user.role : 'USER'}</Text>
                  <Text style={styles.profileEmailText}>{user ? user.email : 'masdan@example.com'}</Text>
                </View>
                
                <View style={styles.settingsDivider} />
                
                <TouchableOpacity 
                  style={styles.settingsItem} 
                  activeOpacity={0.7}
                  onPress={() => setSettingsSubView('profile')}
                >
                  <View style={styles.settingsItemLeft}>
                    <Ionicons name="person-outline" size={20} color="#c77dff" style={{ marginRight: 12 }} />
                    <Text style={styles.settingsItemText}>Profil Saya</Text>
                  </View>
                  <Ionicons name="chevron-forward" size={16} color="#4a5568" />
                </TouchableOpacity>

                <TouchableOpacity 
                  style={styles.settingsItem} 
                  activeOpacity={0.7}
                  onPress={() => setSettingsSubView('general')}
                >
                  <View style={styles.settingsItemLeft}>
                    <Ionicons name="options-outline" size={20} color="#c77dff" style={{ marginRight: 12 }} />
                    <Text style={styles.settingsItemText}>Pengaturan Umum</Text>
                  </View>
                  <Ionicons name="chevron-forward" size={16} color="#4a5568" />
                </TouchableOpacity>
                
                <TouchableOpacity 
                  style={styles.settingsItem} 
                  activeOpacity={0.7}
                  onPress={() => setSettingsSubView('security')}
                >
                  <View style={styles.settingsItemLeft}>
                    <Ionicons name="shield-checkmark-outline" size={20} color="#c77dff" style={{ marginRight: 12 }} />
                    <Text style={styles.settingsItemText}>Keamanan Akun</Text>
                  </View>
                  <Ionicons name="chevron-forward" size={16} color="#4a5568" />
                </TouchableOpacity>

                <TouchableOpacity 
                  style={styles.settingsItem} 
                  activeOpacity={0.7}
                  onPress={() => setSettingsSubView('badge')}
                >
                  <View style={styles.settingsItemLeft}>
                    <Ionicons name="ribbon-outline" size={20} color="#c77dff" style={{ marginRight: 12 }} />
                    <Text style={styles.settingsItemText}>Badge & Prestasi</Text>
                  </View>
                  <Ionicons name="chevron-forward" size={16} color="#4a5568" />
                </TouchableOpacity>
                
                <TouchableOpacity 
                  style={styles.settingsItem} 
                  activeOpacity={0.7}
                  onPress={() => setSettingsSubView('notifications')}
                >
                  <View style={styles.settingsItemLeft}>
                    <Ionicons name="notifications-outline" size={20} color="#c77dff" style={{ marginRight: 12 }} />
                    <Text style={styles.settingsItemText}>Notifikasi</Text>
                  </View>
                  <Ionicons name="chevron-forward" size={16} color="#4a5568" />
                </TouchableOpacity>

                <TouchableOpacity 
                  style={styles.settingsItem} 
                  activeOpacity={0.7}
                  onPress={() => setSettingsSubView('others')}
                >
                  <View style={styles.settingsItemLeft}>
                    <Ionicons name="ellipsis-horizontal-circle-outline" size={20} color="#c77dff" style={{ marginRight: 12 }} />
                    <Text style={styles.settingsItemText}>Lainnya</Text>
                  </View>
                  <Ionicons name="chevron-forward" size={16} color="#4a5568" />
                </TouchableOpacity>
              </View>

              <TouchableOpacity style={styles.logoutButton} onPress={onLogout} activeOpacity={0.8}>
                <LinearGradient
                  colors={['#ff4757', '#ff6b81']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.logoutGradient}
                >
                  <Ionicons name="log-out-outline" size={20} color="#ffffff" style={{ marginRight: 8 }} />
                  <Text style={styles.logoutButtonText}>Keluar dari Akun</Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>
          )
        ) : selectedPlant ? (
          <View style={styles.detailContainer}>
            {/* Plant image */}
            {selectedPlant.photoUrl ? (
              <View style={styles.detailImageContainer}>
                <Image
                  source={{ uri: selectedPlant.photoUrl }}
                  style={styles.detailImage}
                  resizeMode="cover"
                />
              </View>
            ) : null}

            {/* Info and content */}
            <View style={styles.detailContent}>
              <View style={styles.detailTitleRow}>
                <Text style={styles.detailTitle}>{selectedPlant.name}</Text>
                <View style={styles.detailCategoryBadge}>
                  <Text style={styles.detailCategoryText}>{selectedPlant.category || 'Umum'}</Text>
                </View>
              </View>

              {/* Creator details */}
              <View style={styles.detailCreatorRow}>
                <View style={styles.detailCreatorAvatar}>
                  <Ionicons name="person" size={14} color="#ffffff" />
                </View>
                <View style={styles.detailCreatorInfo}>
                  <Text style={styles.detailCreatorName}>{selectedPlant.creator?.username || 'Kolaborator'}</Text>
                  <Text style={styles.detailCreatorRole}>
                    Uploader • {selectedPlant.creator?.role === 'SUPERADMIN' ? 'Admin' : 'Kolaborator'}
                  </Text>
                </View>
                <View style={styles.detailTimeBadge}>
                  <Text style={styles.detailTimeText}>
                    {new Date(selectedPlant.createdAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })}
                  </Text>
                </View>
              </View>

              {/* Divider */}
              <View style={styles.detailDivider} />

              {/* Description */}
              <Text style={styles.detailSectionTitle}>Deskripsi Botani</Text>
              <Text style={styles.detailDescription}>{selectedPlant.description}</Text>

              {/* Tips Perawatan */}
              <Text style={styles.detailSectionTitle}>Panduan Perawatan</Text>
              <View style={styles.careTipsContainer}>
                <View style={styles.careTipCard}>
                  <View style={[styles.careTipIconBg, { backgroundColor: 'rgba(255, 183, 3, 0.12)' }]}>
                    <Ionicons name="sunny" size={18} color="#ffb703" />
                  </View>
                  <Text style={styles.careTipLabel}>Cahaya</Text>
                  <Text style={styles.careTipValue}>Sinar Sedang</Text>
                </View>

                <View style={styles.careTipCard}>
                  <View style={[styles.careTipIconBg, { backgroundColor: 'rgba(0, 180, 216, 0.12)' }]}>
                    <Ionicons name="water" size={18} color="#00b4d8" />
                  </View>
                  <Text style={styles.careTipLabel}>Penyiraman</Text>
                  <Text style={styles.careTipValue}>2x Seminggu</Text>
                </View>

                <View style={styles.careTipCard}>
                  <View style={[styles.careTipIconBg, { backgroundColor: 'rgba(155, 93, 229, 0.12)' }]}>
                    <Ionicons name="earth" size={18} color="#9b5de5" />
                  </View>
                  <Text style={styles.careTipLabel}>Media Tanam</Text>
                  <Text style={styles.careTipValue}>Tanah Humus</Text>
                </View>
              </View>

              {/* Action buttons */}
              <View style={styles.detailActionRow}>
                <TouchableOpacity style={styles.detailActionBtn} activeOpacity={0.7}>
                  <Ionicons name="heart-outline" size={20} color="#a0aec0" />
                  <Text style={styles.detailActionBtnText}>Suka</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.detailActionBtn} activeOpacity={0.7}>
                  <Ionicons name="bookmark-outline" size={18} color="#a0aec0" />
                  <Text style={styles.detailActionBtnText}>Simpan</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.detailActionBtn} activeOpacity={0.7}>
                  <Ionicons name="share-social-outline" size={18} color="#a0aec0" />
                  <Text style={styles.detailActionBtnText}>Bagikan</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        ) : activeTab === 'home' ? (
          <>
            {/* Search Bar */}
            <View style={styles.searchBarContainer}>
              <Ionicons name="search-outline" size={20} color="#a0aec0" style={styles.searchIcon} />
              <TextInput
                style={styles.searchInput}
                value={searchQuery}
                onChangeText={setSearchQuery}
                placeholder="Cari tanaman, kategori, atau deskripsi..."
                placeholderTextColor="#4a5568"
                autoCapitalize="none"
              />
              {searchQuery ? (
                <TouchableOpacity onPress={() => setSearchQuery('')}>
                  <Ionicons name="close-circle" size={18} color="#a0aec0" />
                </TouchableOpacity>
              ) : null}
            </View>

            {/* Plant Feed Header */}
            <View style={styles.feedHeader}>
              <Text style={styles.sectionTitle}>Eksplorasi Tanaman</Text>
              {loadingPlants ? (
                <Text style={styles.loadingFeedText}>Memuat...</Text>
              ) : (
                <Text style={styles.feedCountText}>{plants.length} tanaman</Text>
              )}
            </View>

            {/* Plants Feed Cards */}
            <View style={styles.feedContainer}>
              {plants.length === 0 ? (
                <View style={styles.emptyFeed}>
                  <Ionicons name="leaf-outline" size={48} color="#4a5568" />
                  <Text style={styles.emptyFeedText}>
                    {loadingPlants ? 'Sedang mengambil data tanaman...' : 'Tidak ada tanaman yang cocok dengan pencarian Anda.'}
                  </Text>
                </View>
              ) : (
                plants.map((plant) => (
                  <View key={plant.id} style={styles.feedCard}>
                    <TouchableOpacity
                      onPress={() => setSelectedPlant(plant)}
                      activeOpacity={0.9}
                    >
                      {/* User profile row */}
                      <View style={styles.feedCardUserRow}>
                        <View style={styles.feedCardAvatar}>
                          <Ionicons name="person" size={14} color="#ffffff" />
                        </View>
                        <View style={styles.feedCardUserInfo}>
                          <Text style={styles.feedCardUsername}>{plant.creator?.username || 'Kolaborator'}</Text>
                          <Text style={styles.feedCardRole}>{plant.creator?.role === 'SUPERADMIN' ? 'Admin' : 'Kolaborator'}</Text>
                        </View>
                        <View style={styles.feedCardTimeBadge}>
                          <Text style={styles.feedCardTimeText}>
                            {new Date(plant.createdAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })}
                          </Text>
                        </View>
                      </View>

                      {/* Plant Title & Category badge */}
                      <View style={styles.feedCardTitleRow}>
                        <Text style={styles.feedCardTitle}>{plant.name}</Text>
                        <View style={styles.feedCardCategoryBadge}>
                          <Text style={styles.feedCardCategoryText}>{plant.category || 'Umum'}</Text>
                        </View>
                      </View>

                      {/* Plant image */}
                      {plant.photoUrl ? (
                        <View style={styles.feedCardImageContainer}>
                          <Image
                            source={{ uri: plant.photoUrl }}
                            style={styles.feedCardImage}
                            resizeMode="cover"
                          />
                        </View>
                      ) : null}

                      {/* Plant description */}
                      <View style={styles.feedCardDescriptionContainer}>
                        <Text style={styles.feedCardDescription}>
                          {plant.description.length > 90
                            ? `${plant.description.substring(0, 90)}...`
                            : plant.description}
                          {plant.description.length > 90 && (
                            <Text style={styles.readMoreText}> Baca Selengkapnya</Text>
                          )}
                        </Text>
                      </View>
                    </TouchableOpacity>

                    {/* Instagram-like action buttons */}
                    <View style={styles.feedCardActionRow}>
                      <TouchableOpacity style={styles.feedCardActionBtn} activeOpacity={0.7}>
                        <Ionicons name="heart-outline" size={20} color="#a0aec0" />
                        <Text style={styles.feedCardActionText}>Suka</Text>
                      </TouchableOpacity>
                      <TouchableOpacity style={styles.feedCardActionBtn} activeOpacity={0.7}>
                        <Ionicons name="bookmark-outline" size={18} color="#a0aec0" />
                        <Text style={styles.feedCardActionText}>Simpan</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                ))
              )}
            </View>
          </>
        ) : activeTab === 'buat' ? (
          user?.role === 'COLLABORATOR' ? (
            <View style={styles.formContainer}>
              <Text style={styles.sectionTitle}>Unggah Tanaman Baru</Text>
              
              <View style={styles.formCard}>
                {uploadSuccess && (
                  <View style={styles.successAlert}>
                    <Ionicons name="checkmark-circle-outline" size={18} color="#2ed573" />
                    <Text style={styles.successAlertText}>Tanaman berhasil diunggah!</Text>
                  </View>
                )}

                {uploadError ? (
                  <View style={styles.errorContainer}>
                    <Ionicons name="alert-circle-outline" size={18} color="#ff4757" />
                    <Text style={styles.errorText}>{uploadError}</Text>
                  </View>
                ) : null}

                {/* Photo URL Input */}
                <Text style={styles.inputLabel}>URL Foto Tanaman</Text>
                <View style={styles.formInputContainer}>
                  <TextInput
                    style={styles.formInput}
                    value={plantPhotoUrl}
                    onChangeText={setPlantPhotoUrl}
                    placeholder="Contoh: https://images.unsplash.com/..."
                    placeholderTextColor="#4a5568"
                    autoCapitalize="none"
                    autoCorrect={false}
                  />
                </View>

                {/* Name Input */}
                <Text style={styles.inputLabel}>Nama Tanaman</Text>
                <View style={styles.formInputContainer}>
                  <TextInput
                    style={styles.formInput}
                    value={plantName}
                    onChangeText={setPlantName}
                    placeholder="Contoh: Lidah Buaya (Aloe Vera)"
                    placeholderTextColor="#4a5568"
                  />
                </View>

                {/* Category Input */}
                <Text style={styles.inputLabel}>Kategori</Text>
                <View style={styles.formInputContainer}>
                  <TextInput
                    style={styles.formInput}
                    value={plantCategory}
                    onChangeText={setPlantCategory}
                    placeholder="Contoh: Tanaman Obat / Hias"
                    placeholderTextColor="#4a5568"
                  />
                </View>

                {/* Description Input */}
                <Text style={styles.inputLabel}>Deskripsi Lengkap</Text>
                <View style={[styles.formInputContainer, { height: 100, alignItems: 'flex-start', paddingTop: 10 }]}>
                  <TextInput
                    style={[styles.formInput, { textAlignVertical: 'top' }]}
                    value={plantDescription}
                    onChangeText={setPlantDescription}
                    placeholder="Jelaskan manfaat, cara perawatan, dan ciri-ciri tanaman..."
                    placeholderTextColor="#4a5568"
                    multiline
                    numberOfLines={4}
                  />
                </View>

                <TouchableOpacity 
                  style={styles.submitBtn}
                  activeOpacity={0.8}
                  onPress={handleUploadPlant}
                  disabled={uploading}
                >
                  <LinearGradient
                    colors={['#9d4edd', '#7b2cbf']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={styles.submitBtnGradient}
                  >
                    {uploading ? (
                      <ActivityIndicator size="small" color="#ffffff" />
                    ) : (
                      <Text style={styles.submitBtnText}>Unggah Data Tanaman</Text>
                    )}
                  </LinearGradient>
                </TouchableOpacity>
              </View>
            </View>
          ) : (
            <View style={styles.warningContainer}>
              <View style={styles.warningIconBg}>
                <Ionicons name="lock-closed" size={32} color="#ffb703" />
              </View>
              <Text style={styles.warningTitle}>Akses Terbatas</Text>
              <Text style={styles.warningSubtitle}>
                Hanya akun Kolaborator yang disetujui yang dapat mengunggah atau membuat artikel tanaman baru. Akun Anda saat ini terdaftar sebagai Pengguna Biasa ({user?.role || 'USER'}).
              </Text>
              <TouchableOpacity style={styles.requestCollabBtn} activeOpacity={0.7}>
                <Text style={styles.requestCollabBtnText}>Daftar Sebagai Kolaborator</Text>
              </TouchableOpacity>
            </View>
          )
        ) : (
          <View style={styles.placeholderTab}>
            <Ionicons name="chatbubbles-outline" size={64} color="#4a5568" />
            <Text style={styles.placeholderTabText}>
              Halaman Obrolan (Chat) Sedang Dikembangkan
            </Text>
          </View>
        )}
        
        {/* Extra spacing at bottom to avoid overlap with navigation bar */}
        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Floating Bottom Navigation Bar */}
      <View style={styles.navigationBar}>
        <TouchableOpacity
          style={styles.navItem}
          onPress={() => {
            setShowSettings(false);
            setSettingsSubView(null);
            setSelectedPlant(null);
            setActiveTab('home');
          }}
          activeOpacity={0.7}
        >
          <Ionicons
            name={activeTab === 'home' && !showSettings && !selectedPlant ? 'home' : 'home-outline'}
            size={22}
            color={activeTab === 'home' && !showSettings && !selectedPlant ? '#c77dff' : '#a0aec0'}
          />
          <Text style={[styles.navText, { color: activeTab === 'home' && !showSettings && !selectedPlant ? '#c77dff' : '#a0aec0' }]}>Home</Text>
          {activeTab === 'home' && !showSettings && !selectedPlant && <View style={styles.navActiveIndicator} />}
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.navItem}
          onPress={() => {
            setShowSettings(false);
            setSettingsSubView(null);
            setSelectedPlant(null);
            setActiveTab('buat');
          }}
          activeOpacity={0.7}
        >
          <Ionicons
            name={activeTab === 'buat' && !showSettings ? 'add-circle' : 'add-circle-outline'}
            size={22}
            color={activeTab === 'buat' && !showSettings ? '#c77dff' : '#a0aec0'}
          />
          <Text style={[styles.navText, { color: activeTab === 'buat' && !showSettings ? '#c77dff' : '#a0aec0' }]}>Buat</Text>
          {activeTab === 'buat' && !showSettings && <View style={styles.navActiveIndicator} />}
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.navItem}
          onPress={() => {
            setShowSettings(false);
            setSettingsSubView(null);
            setSelectedPlant(null);
            setActiveTab('chat');
          }}
          activeOpacity={0.7}
        >
          <Ionicons
            name={activeTab === 'chat' && !showSettings ? 'chatbubbles' : 'chatbubbles-outline'}
            size={22}
            color={activeTab === 'chat' && !showSettings ? '#c77dff' : '#a0aec0'}
          />
          <Text style={[styles.navText, { color: activeTab === 'chat' && !showSettings ? '#c77dff' : '#a0aec0' }]}>Chat</Text>
          {activeTab === 'chat' && !showSettings && <View style={styles.navActiveIndicator} />}
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0c0914',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 50,
    paddingBottom: 15,
  },
  headerLeft: {
    flexDirection: 'column',
  },
  welcomeText: {
    color: '#a0aec0',
    fontSize: 14,
    fontWeight: '500',
  },
  userName: {
    color: '#ffffff',
    fontSize: 24,
    fontWeight: '800',
    marginTop: 2,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerButton: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.06)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  notificationDot: {
    position: 'absolute',
    top: 12,
    right: 13,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#ff4757',
  },
  profileButton: {
    width: 44,
    height: 44,
    borderRadius: 14,
    overflow: 'hidden',
    padding: 1.5,
    backgroundColor: 'rgba(255,255,255,0.15)',
  },
  profileGradient: {
    flex: 1,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
  banner: {
    width: '100%',
    borderRadius: 24,
    overflow: 'hidden',
    marginTop: 10,
    marginBottom: 25,
    shadowColor: '#7b2cbf',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.25,
    shadowRadius: 15,
    elevation: 8,
  },
  bannerGradient: {
    flexDirection: 'row',
    padding: 22,
    alignItems: 'center',
  },
  bannerInfo: {
    flex: 1,
    paddingRight: 10,
  },
  bannerTitle: {
    color: '#ffffff',
    fontSize: 20,
    fontWeight: '800',
  },
  bannerSubtitle: {
    color: 'rgba(255, 255, 255, 0.7)',
    fontSize: 13,
    marginTop: 6,
    lineHeight: 18,
    fontWeight: '400',
  },
  bannerBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 12,
    marginTop: 15,
    alignSelf: 'flex-start',
  },
  bannerBtnText: {
    color: '#7b2cbf',
    fontSize: 13,
    fontWeight: '700',
    marginRight: 6,
  },
  bannerRight: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  sectionTitle: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 15,
    letterSpacing: 0.5,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  card: {
    width: (width - 50) / 2,
    height: 120,
    borderRadius: 20,
    overflow: 'hidden',
    marginBottom: 12,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 5,
  },
  cardGradient: {
    flex: 1,
    padding: 16,
    justifyContent: 'space-between',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cardIconBg: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.12)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  badge: {
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: 6,
  },
  badgeText: {
    fontSize: 10,
    fontWeight: '700',
  },
  cardValue: {
    color: '#ffffff',
    fontSize: 22,
    fontWeight: '800',
    marginTop: 10,
  },
  cardTitle: {
    color: '#a0aec0',
    fontSize: 12,
    fontWeight: '500',
  },
  chartCard: {
    width: '100%',
    borderRadius: 24,
    backgroundColor: '#161226',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.05)',
    padding: 20,
    marginBottom: 25,
  },
  chartHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  chartTitle: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '700',
  },
  chartSubtitle: {
    color: '#a0aec0',
    fontSize: 12,
    marginTop: 2,
  },
  chartDropdown: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.05)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 10,
  },
  chartDropdownText: {
    color: '#a0aec0',
    fontSize: 12,
    marginRight: 4,
    fontWeight: '500',
  },
  barChartContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    height: 140,
    paddingTop: 10,
  },
  barColumn: {
    alignItems: 'center',
    flex: 1,
  },
  barTrack: {
    width: 8,
    height: 110,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 4,
    justifyContent: 'flex-end',
    overflow: 'hidden',
  },
  barFill: {
    width: '100%',
    borderRadius: 4,
  },
  barDay: {
    color: '#a0aec0',
    fontSize: 11,
    marginTop: 8,
    fontWeight: '500',
  },
  projectsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 5,
  },
  seeAllText: {
    color: '#c77dff',
    fontSize: 13,
    fontWeight: '600',
  },
  projectsList: {
    width: '100%',
  },
  projectItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#161226',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.05)',
    borderRadius: 20,
    padding: 16,
    marginBottom: 12,
  },
  projectIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  projectDetails: {
    flex: 1,
    marginLeft: 14,
    justifyContent: 'center',
  },
  projectName: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '700',
  },
  projectCategory: {
    color: '#a0aec0',
    fontSize: 12,
    marginTop: 2,
    fontWeight: '500',
  },
  progressBarBg: {
    height: 4,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 2,
    marginTop: 8,
    width: '85%',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 2,
  },
  projectMeta: {
    alignItems: 'flex-end',
  },
  projectProgressText: {
    fontSize: 14,
    fontWeight: '700',
  },
  projectTime: {
    color: '#718096',
    fontSize: 10,
    marginTop: 4,
    fontWeight: '500',
  },
  navigationBar: {
    position: 'absolute',
    bottom: 25,
    left: 20,
    right: 20,
    height: 70,
    backgroundColor: 'rgba(22, 18, 38, 0.95)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
    borderRadius: 24,
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.4,
    shadowRadius: 20,
    elevation: 10,
  },
  navItem: {
    justifyContent: 'center',
    alignItems: 'center',
    height: '100%',
    flex: 1,
  },
  navText: {
    fontSize: 11,
    fontWeight: '600',
    marginTop: 4,
  },
  navActiveIndicator: {
    position: 'absolute',
    bottom: 4,
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#c77dff',
  },
  settingsContainer: {
    marginTop: 10,
    width: '100%',
  },
  settingsCard: {
    backgroundColor: '#161226',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.05)',
    borderRadius: 24,
    padding: 20,
    marginBottom: 20,
  },
  profileSection: {
    alignItems: 'center',
    paddingVertical: 15,
  },
  profileAvatarLarge: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#7b2cbf',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
    shadowColor: '#7b2cbf',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 8,
  },
  profileNameText: {
    color: '#ffffff',
    fontSize: 20,
    fontWeight: '800',
  },
  profileEmailText: {
    color: '#a0aec0',
    fontSize: 14,
    marginTop: 4,
  },
  settingsDivider: {
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.06)',
    marginVertical: 20,
  },
  settingsItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
  },
  settingsItemText: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '600',
    flex: 1,
  },
  logoutButton: {
    width: '100%',
    height: 56,
    borderRadius: 28,
    overflow: 'hidden',
    shadowColor: '#ff4757',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.25,
    shadowRadius: 12,
    elevation: 8,
  },
  logoutGradient: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoutButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '700',
  },
  placeholderTab: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 100,
  },
  placeholderTabText: {
    color: '#a0aec0',
    fontSize: 15,
    fontWeight: '600',
    marginTop: 15,
    textAlign: 'center',
    paddingHorizontal: 30,
  },
  formContainer: {
    marginTop: 10,
    width: '100%',
  },
  formCard: {
    backgroundColor: '#161226',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.05)',
    borderRadius: 24,
    padding: 20,
    marginBottom: 20,
  },
  photoUploadArea: {
    height: 120,
    borderRadius: 16,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: '#c77dff',
    backgroundColor: 'rgba(199, 125, 255, 0.05)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  photoUploadText: {
    color: '#c77dff',
    fontSize: 14,
    fontWeight: '600',
    marginTop: 8,
  },
  inputLabel: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
    marginTop: 12,
  },
  formInputContainer: {
    backgroundColor: 'rgba(255,255,255,0.03)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
    borderRadius: 12,
    height: 48,
    paddingHorizontal: 12,
    justifyContent: 'center',
    marginBottom: 10,
  },
  formInput: {
    color: '#ffffff',
    fontSize: 14,
    flex: 1,
  },
  submitBtn: {
    height: 50,
    borderRadius: 25,
    overflow: 'hidden',
    marginTop: 20,
    shadowColor: '#9d4edd',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  submitBtnGradient: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  submitBtnText: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '700',
  },
  warningContainer: {
    alignItems: 'center',
    paddingVertical: 50,
    paddingHorizontal: 20,
  },
  warningIconBg: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: 'rgba(255, 183, 3, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  warningTitle: {
    color: '#ffffff',
    fontSize: 20,
    fontWeight: '800',
    marginBottom: 10,
  },
  warningSubtitle: {
    color: '#a0aec0',
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 24,
  },
  requestCollabBtn: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 20,
    backgroundColor: 'rgba(199, 125, 255, 0.12)',
    borderWidth: 1,
    borderColor: '#c77dff',
  },
  requestCollabBtnText: {
    color: '#c77dff',
    fontSize: 14,
    fontWeight: '700',
  },
  profileRoleText: {
    color: '#c77dff',
    fontSize: 12,
    fontWeight: '700',
    marginTop: 4,
    backgroundColor: 'rgba(199, 125, 255, 0.1)',
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 8,
    overflow: 'hidden',
  },
  settingsItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  subViewHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
    marginTop: 5,
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  subViewTitle: {
    color: '#ffffff',
    fontSize: 20,
    fontWeight: '800',
  },
  avatarEditBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: '#7b2cbf',
    borderWidth: 2,
    borderColor: '#161226',
    justifyContent: 'center',
    alignItems: 'center',
  },
  successAlert: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(46, 213, 115, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(46, 213, 115, 0.2)',
    borderRadius: 12,
    padding: 12,
    marginBottom: 20,
  },
  successAlertText: {
    color: '#2ed573',
    fontSize: 13,
    fontWeight: '600',
    marginLeft: 8,
  },
  langSelector: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255,255,255,0.03)',
    borderRadius: 12,
    padding: 4,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
    marginBottom: 10,
  },
  langBtn: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    borderRadius: 8,
  },
  langBtnActive: {
    backgroundColor: '#7b2cbf',
  },
  langBtnText: {
    color: '#a0aec0',
    fontSize: 13,
    fontWeight: '600',
  },
  langBtnTextActive: {
    color: '#ffffff',
  },
  toggleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.03)',
  },
  toggleRowLabel: {
    flex: 1,
    paddingRight: 10,
  },
  toggleTitle: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '600',
  },
  toggleDesc: {
    color: '#718096',
    fontSize: 11,
    marginTop: 2,
  },
  cardSubtitle: {
    color: '#c77dff',
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 15,
    marginTop: 5,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  secondaryBtn: {
    height: 48,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    backgroundColor: 'rgba(255,255,255,0.02)',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 15,
  },
  secondaryBtnText: {
    color: '#a0aec0',
    fontSize: 14,
    fontWeight: '600',
  },
  badgeSectionIntro: {
    color: '#a0aec0',
    fontSize: 13,
    lineHeight: 18,
    marginBottom: 20,
  },
  badgeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    width: '100%',
  },
  badgeCard: {
    width: (width - 50) / 2,
    backgroundColor: '#161226',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.05)',
    padding: 16,
    alignItems: 'center',
    marginBottom: 12,
  },
  badgeIconContainer: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  badgeUnlocked: {
    backgroundColor: 'rgba(46, 213, 115, 0.1)',
    shadowColor: '#2ed573',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 4,
  },
  badgeUnlockedCollab: {
    backgroundColor: 'rgba(0, 180, 216, 0.1)',
    shadowColor: '#00b4d8',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 4,
  },
  badgeLocked: {
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
  },
  badgeName: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: '700',
    textAlign: 'center',
  },
  badgeDesc: {
    color: '#718096',
    fontSize: 10,
    textAlign: 'center',
    marginTop: 4,
    height: 30,
  },
  badgeStatusActive: {
    backgroundColor: 'rgba(46, 213, 115, 0.12)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    marginTop: 10,
  },
  badgeStatusTextActive: {
    color: '#2ed573',
    fontSize: 9,
    fontWeight: '700',
  },
  badgeStatusActiveCollab: {
    backgroundColor: 'rgba(0, 180, 216, 0.12)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    marginTop: 10,
  },
  badgeStatusTextCollab: {
    color: '#00b4d8',
    fontSize: 9,
    fontWeight: '700',
  },
  badgeStatusLocked: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    marginTop: 10,
  },
  badgeStatusTextLocked: {
    color: '#718096',
    fontSize: 9,
    fontWeight: '700',
  },
  deleteAccBtn: {
    height: 48,
    borderRadius: 24,
    overflow: 'hidden',
    marginTop: 15,
  },
  deleteAccBtnGradient: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  deleteAccBtnText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '700',
  },
  versionText: {
    color: '#4a5568',
    fontSize: 11,
    textAlign: 'center',
    marginTop: 10,
    marginBottom: 20,
  },
  searchBarContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(22, 18, 38, 0.6)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
    borderRadius: 16,
    height: 50,
    paddingHorizontal: 15,
    marginBottom: 20,
  },
  searchIcon: {
    marginRight: 10,
  },
  searchInput: {
    flex: 1,
    color: '#ffffff',
    fontSize: 14,
  },
  feedHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
    marginTop: 10,
  },
  loadingFeedText: {
    color: '#c77dff',
    fontSize: 12,
    fontWeight: '600',
  },
  feedCountText: {
    color: '#a0aec0',
    fontSize: 12,
    fontWeight: '500',
  },
  feedContainer: {
    width: '100%',
  },
  emptyFeed: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 50,
    backgroundColor: '#161226',
    borderRadius: 24,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.05)',
  },
  emptyFeedText: {
    color: '#718096',
    fontSize: 13,
    textAlign: 'center',
    marginTop: 12,
    paddingHorizontal: 30,
    lineHeight: 18,
  },
  feedCard: {
    backgroundColor: '#161226',
    borderRadius: 24,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.05)',
    padding: 16,
    marginBottom: 16,
  },
  feedCardUserRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
  },
  feedCardAvatar: { 
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#7b2cbf',
    justifyContent: 'center',
    alignItems: 'center',
  },
  feedCardUserInfo: {
    flex: 1,
    marginLeft: 10,
  },
  feedCardUsername: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: '700',
  },
  feedCardRole: {
    color: '#c77dff',
    fontSize: 10,
    fontWeight: '600',
    marginTop: 1,
  },
  feedCardTimeBadge: {
    backgroundColor: 'rgba(255,255,255,0.04)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  feedCardTimeText: {
    color: '#a0aec0',
    fontSize: 10,
    fontWeight: '500',
  },
  feedCardTitleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  feedCardTitle: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '800',
    flex: 1,
    paddingRight: 10,
  },
  feedCardCategoryBadge: {
    backgroundColor: 'rgba(199, 125, 255, 0.1)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 0.5,
    borderColor: 'rgba(199, 125, 255, 0.2)',
  },
  feedCardCategoryText: {
    color: '#c77dff',
    fontSize: 10,
    fontWeight: '700',
  },
  feedCardImageContainer: {
    height: 200,
    borderRadius: 16,
    overflow: 'hidden',
    marginBottom: 12,
    backgroundColor: '#0c0914',
  },
  feedCardImage: {
    width: '100%',
    height: '100%',
  },
  feedCardDescriptionContainer: {
    marginBottom: 14,
  },
  feedCardDescription: {
    color: '#e2e8f0',
    fontSize: 13,
    lineHeight: 18,
  },
  feedCardActionRow: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.03)',
    paddingTop: 12,
  },
  feedCardActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 20,
  },
  feedCardActionText: {
    color: '#a0aec0',
    fontSize: 12,
    fontWeight: '600',
    marginLeft: 6,
  },
  errorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 71, 87, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(255, 71, 87, 0.2)',
    borderRadius: 14,
    padding: 12,
    marginBottom: 20,
  },
  errorText: {
    color: '#ff4757',
    fontSize: 13,
    fontWeight: '600',
    marginLeft: 8,
    flex: 1,
  },
  detailHeaderTitle: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: '800',
  },
  detailContainer: {
    marginTop: 5,
    width: '100%',
  },
  detailImageContainer: {
    width: '100%',
    height: 250,
    borderRadius: 24,
    overflow: 'hidden',
    marginBottom: 20,
    backgroundColor: '#0c0914',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  detailImage: {
    width: '100%',
    height: '100%',
  },
  detailContent: {
    backgroundColor: '#161226',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.05)',
    borderRadius: 24,
    padding: 20,
    marginBottom: 20,
  },
  detailTitleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 15,
  },
  detailTitle: {
    color: '#ffffff',
    fontSize: 20,
    fontWeight: '800',
    flex: 1,
    paddingRight: 10,
  },
  detailCategoryBadge: {
    backgroundColor: 'rgba(199, 125, 255, 0.1)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 10,
    borderWidth: 0.5,
    borderColor: 'rgba(199, 125, 255, 0.2)',
  },
  detailCategoryText: {
    color: '#c77dff',
    fontSize: 11,
    fontWeight: '700',
  },
  detailCreatorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
  },
  detailCreatorAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#7b2cbf',
    justifyContent: 'center',
    alignItems: 'center',
  },
  detailCreatorInfo: {
    flex: 1,
    marginLeft: 10,
  },
  detailCreatorName: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: '700',
  },
  detailCreatorRole: {
    color: '#a0aec0',
    fontSize: 11,
    marginTop: 1,
  },
  detailTimeBadge: {
    backgroundColor: 'rgba(255,255,255,0.04)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  detailTimeText: {
    color: '#a0aec0',
    fontSize: 10,
    fontWeight: '500',
  },
  detailDivider: {
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.06)',
    marginVertical: 15,
  },
  detailSectionTitle: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '700',
    marginBottom: 10,
    marginTop: 10,
  },
  detailDescription: {
    color: '#cbd5e1',
    fontSize: 14,
    lineHeight: 22,
    marginBottom: 15,
  },
  careTipsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
    marginTop: 5,
  },
  careTipCard: {
    width: (width - 90) / 3,
    backgroundColor: 'rgba(255, 255, 255, 0.02)',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.04)',
    padding: 10,
    alignItems: 'center',
  },
  careTipIconBg: {
    width: 36,
    height: 36,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  careTipLabel: {
    color: '#718096',
    fontSize: 10,
    fontWeight: '600',
    textAlign: 'center',
  },
  careTipValue: {
    color: '#ffffff',
    fontSize: 11,
    fontWeight: '700',
    textAlign: 'center',
    marginTop: 4,
  },
  detailActionRow: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.03)',
    paddingTop: 15,
    marginTop: 5,
    justifyContent: 'space-around',
  },
  detailActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
  },
  detailActionBtnText: {
    color: '#a0aec0',
    fontSize: 13,
    fontWeight: '600',
    marginLeft: 8,
  },
  readMoreText: {
    color: '#c77dff',
    fontWeight: '700',
  },
});
