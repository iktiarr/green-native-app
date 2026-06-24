import React, { useState } from 'react';
import { Text, View, TouchableOpacity, TextInput, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Separator } from '@/components/ui/separator';
import { Switch } from '@/components/ui/switch';
import { useColorScheme } from 'nativewind';

interface SettingsViewProps {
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

export function SettingsView({ user, token, onLogout, onLoginPress }: SettingsViewProps) {
  const { colorScheme, setColorScheme } = useColorScheme();
  const isDark = colorScheme === 'dark';

  const toggleTheme = () => {
    setColorScheme(isDark ? 'light' : 'dark');
  };

  const [subView, setSubView] = useState<'profile' | 'general' | 'security' | 'badge' | 'notifications' | 'others' | null>(null);

  // Profile fields state
  const [fullName, setFullName] = useState(user?.username || 'Tamu');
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

  const handleProfileSave = () => {
    setProfileSaved(true);
    setTimeout(() => setProfileSaved(false), 3000);
  };

  const handlePasswordSave = () => {
    if (oldPassword && newPassword && confirmPassword) {
      setPasswordSaved(true);
      setOldPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setTimeout(() => setPasswordSaved(false), 3000);
    }
  };

  const primaryGradient: [string, string] = isDark ? ['#16a34a', '#22c55e'] : ['#15803d', '#16a34a'];
  const logoutGradient: [string, string] = token ? ['#ef4444', '#f87171'] : primaryGradient;
  const primaryColor = isDark ? '#22c55e' : '#15803d';
  const textMutedColor = isDark ? '#047857' : '#71717a';
  const textColor = isDark ? '#ffffff' : '#000000';

  if (subView === 'profile') {
    return (
      <View className="px-5 mt-2">
        <View className="flex-row items-center mb-5">
          <TouchableOpacity 
            onPress={() => { setSubView(null); setProfileSaved(false); }} 
            className="w-9 h-9 rounded-full bg-black/5 dark:bg-white/10 justify-center items-center mr-3" 
            activeOpacity={0.7}
          >
            <Ionicons name="arrow-back" size={20} color={textColor} />
          </TouchableOpacity>
          <Text className="text-lg font-extrabold text-zinc-900 dark:text-white">Profil Saya</Text>
        </View>

        <View className="rounded-3xl border border-zinc-150 dark:border-green-950/40 bg-white dark:bg-[#05261e]/40 p-4 shadow-sm shadow-black/5">
          <View className="items-center py-2">
            <View className="w-[72px] h-[72px] rounded-full justify-center items-center mb-3 relative" style={{ backgroundColor: primaryColor }}>
              <Ionicons name="person" size={32} color="#ffffff" />
              <TouchableOpacity className="absolute bottom-0 right-0 w-6 h-6 rounded-full bg-emerald-500 justify-center items-center border-2 border-white dark:border-[#041c16]" activeOpacity={0.8}>
                <Ionicons name="camera" size={14} color="#ffffff" />
              </TouchableOpacity>
            </View>
            <Text className="text-lg font-extrabold text-zinc-900 dark:text-white">{fullName}</Text>
            <Text className="text-[10px] font-bold uppercase tracking-widest mt-1 text-zinc-400 dark:text-zinc-500">{user ? user.role : 'USER'}</Text>
          </View>

          {profileSaved && (
            <View className="flex-row items-center bg-emerald-500/10 border border-emerald-500/20 rounded-xl p-3 mb-4">
              <Ionicons name="checkmark-circle-outline" size={18} color="#2ed573" />
              <Text className="text-emerald-700 dark:text-emerald-400 text-xs font-semibold ml-2 flex-1">Profil berhasil disimpan!</Text>
            </View>
          )}

          <Text className="text-[10px] font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider mb-2 ml-1 mt-2">Nama Lengkap</Text>
          <View className="flex-row items-center border border-zinc-200 dark:border-green-950 bg-zinc-50 dark:bg-[#0b2e25] h-12 px-4 rounded-xl mb-4">
            <TextInput
              className="flex-1 text-zinc-900 dark:text-white text-sm"
              value={fullName}
              onChangeText={setFullName}
              placeholder="Nama Lengkap"
              placeholderTextColor={textMutedColor}
            />
          </View>

          <Text className="text-[10px] font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider mb-2 ml-1">No. Telepon</Text>
          <View className="flex-row items-center border border-zinc-200 dark:border-green-950 bg-zinc-50 dark:bg-[#0b2e25] h-12 px-4 rounded-xl mb-4">
            <TextInput
              className="flex-1 text-zinc-900 dark:text-white text-sm"
              value={phoneNumber}
              onChangeText={setPhoneNumber}
              placeholder="Contoh: +62 812-xxxx-xxxx"
              placeholderTextColor={textMutedColor}
              keyboardType="phone-pad"
            />
          </View>

          <Text className="text-[10px] font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider mb-2 ml-1">Bio Singkat</Text>
          <View className="flex-row items-start border border-zinc-200 dark:border-green-950 bg-zinc-50 dark:bg-[#0b2e25] h-20 p-3 rounded-xl mb-4">
            <TextInput
              className="flex-1 text-zinc-900 dark:text-white text-sm"
              style={{ textAlignVertical: 'top' }}
              value={bio}
              onChangeText={setBio}
              placeholder="Tulis bio singkat tentang Anda..."
              placeholderTextColor={textMutedColor}
              multiline
              numberOfLines={3}
            />
          </View>

          <TouchableOpacity className="h-12 rounded-xl overflow-hidden mt-2" activeOpacity={0.8} onPress={handleProfileSave}>
            <LinearGradient colors={primaryGradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} className="flex-1 justify-center items-center">
              <Text className="text-white text-sm font-bold">Simpan Perubahan</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  if (subView === 'general') {
    return (
      <View className="px-5 mt-2">
        <View className="flex-row items-center mb-5">
          <TouchableOpacity 
            onPress={() => setSubView(null)} 
            className="w-9 h-9 rounded-full bg-black/5 dark:bg-white/10 justify-center items-center mr-3" 
            activeOpacity={0.7}
          >
            <Ionicons name="arrow-back" size={20} color={textColor} />
          </TouchableOpacity>
          <Text className="text-lg font-extrabold text-zinc-900 dark:text-white">Pengaturan Umum</Text>
        </View>

        <View className="rounded-3xl border border-zinc-150 dark:border-green-950/40 bg-white dark:bg-[#05261e]/40 p-4 shadow-sm shadow-black/5">
          <Text className="text-[10px] font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider mb-2 ml-1">Bahasa Aplikasi</Text>
          <View className="flex-row mt-1 mb-2">
            <TouchableOpacity 
              className="flex-1 h-11 rounded-xl border border-zinc-200 dark:border-green-950 justify-center items-center mx-1"
              style={language === 'id' ? { backgroundColor: primaryColor, borderColor: primaryColor } : undefined}
              onPress={() => setLanguage('id')}
              activeOpacity={0.7}
            >
              <Text className={`text-xs font-bold ${language === 'id' ? 'text-white' : 'text-zinc-700 dark:text-zinc-300'}`}>Bahasa Indonesia</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              className="flex-1 h-11 rounded-xl border border-zinc-200 dark:border-green-950 justify-center items-center mx-1"
              style={language === 'en' ? { backgroundColor: primaryColor, borderColor: primaryColor } : undefined}
              onPress={() => setLanguage('en')}
              activeOpacity={0.7}
            >
              <Text className={`text-xs font-bold ${language === 'en' ? 'text-white' : 'text-zinc-700 dark:text-zinc-300'}`}>English</Text>
            </TouchableOpacity>
          </View>

          <Separator style={{ marginVertical: 18 }} />

          <View className="flex-row justify-between items-center py-3">
            <View className="flex-1 mr-2">
              <Text className="text-sm font-semibold text-zinc-800 dark:text-zinc-200">Mode Gelap</Text>
              <Text className="text-xs text-zinc-400 dark:text-zinc-500 mt-0.5">Gunakan tema gelap hijau premium</Text>
            </View>
            <Switch
              checked={isDark}
              onCheckedChange={toggleTheme}
            />
          </View>

          <View className="flex-row justify-between items-center py-3">
            <View className="flex-1 mr-2">
              <Text className="text-sm font-semibold text-zinc-800 dark:text-zinc-200">Efek Suara</Text>
              <Text className="text-xs text-zinc-400 dark:text-zinc-500 mt-0.5">Mainkan suara navigasi aplikasi</Text>
            </View>
            <Switch
              checked={soundEnabled}
              onCheckedChange={setSoundEnabled}
            />
          </View>

          <View className="flex-row justify-between items-center py-3">
            <View className="flex-1 mr-2">
              <Text className="text-sm font-semibold text-zinc-800 dark:text-zinc-200">Haptic Feedback</Text>
              <Text className="text-xs text-zinc-400 dark:text-zinc-500 mt-0.5">Gunakan getaran lembut pada interaksi</Text>
            </View>
            <Switch
              checked={vibrationEnabled}
              onCheckedChange={setVibrationEnabled}
            />
          </View>
        </View>
      </View>
    );
  }

  if (subView === 'security') {
    return (
      <View className="px-5 mt-2">
        <View className="flex-row items-center mb-5">
          <TouchableOpacity 
            onPress={() => { setSubView(null); setOldPassword(''); setNewPassword(''); setConfirmPassword(''); setPasswordSaved(false); }} 
            className="w-9 h-9 rounded-full bg-black/5 dark:bg-white/10 justify-center items-center mr-3" 
            activeOpacity={0.7}
          >
            <Ionicons name="arrow-back" size={20} color={textColor} />
          </TouchableOpacity>
          <Text className="text-lg font-extrabold text-zinc-900 dark:text-white">Keamanan</Text>
        </View>

        <View className="rounded-3xl border border-zinc-150 dark:border-green-950/40 bg-white dark:bg-[#05261e]/40 p-4 shadow-sm shadow-black/5">
          <Text className="text-xs font-extrabold text-zinc-400 dark:text-zinc-500 uppercase tracking-widest mb-4">Ganti Password</Text>
          
          {passwordSaved && (
            <View className="flex-row items-center bg-emerald-500/10 border border-emerald-500/20 rounded-xl p-3 mb-4">
              <Ionicons name="checkmark-circle-outline" size={18} color="#2ed573" />
              <Text className="text-emerald-700 dark:text-emerald-400 text-xs font-semibold ml-2 flex-1">Password berhasil diperbarui!</Text>
            </View>
          )}

          <Text className="text-[10px] font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider mb-2 ml-1">Password Saat Ini</Text>
          <View className="flex-row items-center border border-zinc-200 dark:border-green-950 bg-zinc-50 dark:bg-[#0b2e25] h-12 px-4 rounded-xl mb-4">
            <TextInput
              className="flex-1 text-zinc-900 dark:text-white text-sm"
              value={oldPassword}
              onChangeText={setOldPassword}
              secureTextEntry
              placeholder="••••••••"
              placeholderTextColor={textMutedColor}
            />
          </View>

          <Text className="text-[10px] font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider mb-2 ml-1">Password Baru</Text>
          <View className="flex-row items-center border border-zinc-200 dark:border-green-950 bg-zinc-50 dark:bg-[#0b2e25] h-12 px-4 rounded-xl mb-4">
            <TextInput
              className="flex-1 text-zinc-900 dark:text-white text-sm"
              value={newPassword}
              onChangeText={setNewPassword}
              secureTextEntry
              placeholder="Minimal 6 karakter"
              placeholderTextColor={textMutedColor}
            />
          </View>

          <Text className="text-[10px] font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider mb-2 ml-1">Konfirmasi Password Baru</Text>
          <View className="flex-row items-center border border-zinc-200 dark:border-green-950 bg-zinc-50 dark:bg-[#0b2e25] h-12 px-4 rounded-xl mb-4">
            <TextInput
              className="flex-1 text-zinc-900 dark:text-white text-sm"
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              secureTextEntry
              placeholder="Ulangi password baru"
              placeholderTextColor={textMutedColor}
            />
          </View>

          <TouchableOpacity className="h-12 rounded-xl overflow-hidden mt-2" activeOpacity={0.8} onPress={handlePasswordSave}>
            <LinearGradient colors={primaryGradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} className="flex-1 justify-center items-center">
              <Text className="text-white text-sm font-bold">Perbarui Password</Text>
            </LinearGradient>
          </TouchableOpacity>

          <Separator style={{ marginVertical: 18 }} />

          <Text className="text-xs font-extrabold text-zinc-400 dark:text-zinc-500 uppercase tracking-widest mb-4">Otentikasi Login</Text>

          <View className="flex-row justify-between items-center py-3">
            <View className="flex-1 mr-2">
              <Text className="text-sm font-semibold text-zinc-800 dark:text-zinc-200">Sidik Jari / Face ID</Text>
              <Text className="text-xs text-zinc-400 dark:text-zinc-500 mt-0.5">Masuk lebih cepat dengan biometrik</Text>
            </View>
            <Switch
              checked={biometricsEnabled}
              onCheckedChange={setBiometricsEnabled}
            />
          </View>
        </View>
      </View>
    );
  }

  if (subView === 'badge') {
    return (
      <View className="px-5 mt-2">
        <View className="flex-row items-center mb-5">
          <TouchableOpacity 
            onPress={() => setSubView(null)} 
            className="w-9 h-9 rounded-full bg-black/5 dark:bg-white/10 justify-center items-center mr-3" 
            activeOpacity={0.7}
          >
            <Ionicons name="arrow-back" size={20} color={textColor} />
          </TouchableOpacity>
          <Text className="text-lg font-extrabold text-zinc-900 dark:text-white">Badge & Prestasi</Text>
        </View>

        <Text className="text-xs text-zinc-500 dark:text-zinc-400 text-center px-2 mb-5 leading-normal">
          Dapatkan lencana prestisius dengan aktif berkontribusi dan mempelajari dunia botani.
        </Text>

        <View className="flex-row flex-wrap justify-between">
          <View className="w-[48%] rounded-2xl border border-zinc-200 dark:border-green-950 bg-white dark:bg-[#0b2e25]/20 p-4 items-center mb-3">
            <View className="w-14 h-14 rounded-full justify-center items-center mb-3 bg-emerald-500/10">
              <Ionicons name="leaf" size={28} color="#2ed573" />
            </View>
            <Text className="text-xs font-extrabold text-zinc-950 dark:text-white text-center mb-1">Pecinta Daun</Text>
            <Text className="text-[10px] text-zinc-400 dark:text-zinc-500 text-center mb-3 leading-normal h-7">Akun pertama terdaftar</Text>
            <View className="bg-emerald-500 px-2 py-1 rounded-md">
              <Text className="text-white text-[9px] font-bold">Tersedia</Text>
            </View>
          </View>

          <View className="w-[48%] rounded-2xl border border-zinc-200 dark:border-green-950 bg-white dark:bg-[#0b2e25]/20 p-4 items-center mb-3">
            <View className={`w-14 h-14 rounded-full justify-center items-center mb-3 ${user?.role === 'COLLABORATOR' ? 'bg-sky-500/10' : 'bg-zinc-100 dark:bg-white/5'}`}>
              <Ionicons name="checkmark-circle" size={28} color={user?.role === 'COLLABORATOR' ? "#00b4d8" : "#4a5568"} />
            </View>
            <Text className="text-xs font-extrabold text-zinc-950 dark:text-white text-center mb-1">Kolaborator Ahli</Text>
            <Text className="text-[10px] text-zinc-400 dark:text-zinc-500 text-center mb-3 leading-normal h-7">Akun kontributor terverifikasi</Text>
            {user?.role === 'COLLABORATOR' ? (
              <View className="bg-sky-500 px-2 py-1 rounded-md">
                <Text className="text-white text-[9px] font-bold">Aktif</Text>
              </View>
            ) : (
              <View className="flex-row items-center bg-zinc-100 dark:bg-white/5 px-2 py-1 rounded-md">
                <Ionicons name="lock-closed" size={10} color="#718096" className="mr-1" />
                <Text className="text-zinc-400 dark:text-zinc-500 text-[9px] font-bold">Terkunci</Text>
              </View>
            )}
          </View>
        </View>
      </View>
    );
  }

  if (subView === 'notifications') {
    return (
      <View className="px-5 mt-2">
        <View className="flex-row items-center mb-5">
          <TouchableOpacity 
            onPress={() => setSubView(null)} 
            className="w-9 h-9 rounded-full bg-black/5 dark:bg-white/10 justify-center items-center mr-3" 
            activeOpacity={0.7}
          >
            <Ionicons name="arrow-back" size={20} color={textColor} />
          </TouchableOpacity>
          <Text className="text-lg font-extrabold text-zinc-900 dark:text-white">Notifikasi</Text>
        </View>

        <View className="rounded-3xl border border-zinc-150 dark:border-green-950/40 bg-white dark:bg-[#05261e]/40 p-4 shadow-sm shadow-black/5">
          <View className="flex-row justify-between items-center py-3">
            <View className="flex-1 mr-2">
              <Text className="text-sm font-semibold text-zinc-800 dark:text-zinc-200">Notifikasi Push</Text>
              <Text className="text-xs text-zinc-400 dark:text-zinc-500 mt-0.5">Aktifkan push alert ke handphone</Text>
            </View>
            <Switch
              checked={pushNotif}
              onCheckedChange={setPushNotif}
            />
          </View>

          <View className="flex-row justify-between items-center py-3">
            <View className="flex-1 mr-2">
              <Text className="text-sm font-semibold text-zinc-800 dark:text-zinc-200">Email Mingguan</Text>
              <Text className="text-xs text-zinc-400 dark:text-zinc-500 mt-0.5">Terima newsletter mingguan tanaman</Text>
            </View>
            <Switch
              checked={emailNotif}
              onCheckedChange={setEmailNotif}
            />
          </View>

          <View className="flex-row justify-between items-center py-3">
            <View className="flex-1 mr-2">
              <Text className="text-sm font-semibold text-zinc-800 dark:text-zinc-200">Obrolan Baru</Text>
              <Text className="text-xs text-zinc-400 dark:text-zinc-500 mt-0.5">Terima pemberitahuan pesan masuk</Text>
            </View>
            <Switch
              checked={chatNotif}
              onCheckedChange={setChatNotif}
            />
          </View>

          <View className="flex-row justify-between items-center py-3">
            <View className="flex-1 mr-2">
              <Text className="text-sm font-semibold text-zinc-800 dark:text-zinc-200">Update Tanaman Baru</Text>
              <Text className="text-xs text-zinc-400 dark:text-zinc-500 mt-0.5">Beri tahu ketika ada tanaman baru rilis</Text>
            </View>
            <Switch
              checked={plantUpdateNotif}
              onCheckedChange={setPlantUpdateNotif}
            />
          </View>
        </View>
      </View>
    );
  }

  if (subView === 'others') {
    return (
      <View className="px-5 mt-2">
        <View className="flex-row items-center mb-5">
          <TouchableOpacity 
            onPress={() => setSubView(null)} 
            className="w-9 h-9 rounded-full bg-black/5 dark:bg-white/10 justify-center items-center mr-3" 
            activeOpacity={0.7}
          >
            <Ionicons name="arrow-back" size={20} color={textColor} />
          </TouchableOpacity>
          <Text className="text-lg font-extrabold text-zinc-900 dark:text-white">Lainnya</Text>
        </View>

        <View className="rounded-3xl border border-zinc-150 dark:border-green-950/40 bg-white dark:bg-[#05261e]/40 p-4 shadow-sm shadow-black/5">
          <TouchableOpacity className="flex-row justify-between items-center py-3.5" activeOpacity={0.7}>
            <View className="flex-row items-center">
              <Ionicons name="help-circle-outline" size={20} color={primaryColor} className="mr-3" />
              <Text className="text-sm font-semibold text-zinc-800 dark:text-zinc-200">Pusat Bantuan & FAQ</Text>
            </View>
            <Ionicons name="chevron-forward" size={16} color={textMutedColor} />
          </TouchableOpacity>

          <TouchableOpacity className="flex-row justify-between items-center py-3.5" activeOpacity={0.7}>
            <View className="flex-row items-center">
              <Ionicons name="shield-outline" size={20} color={primaryColor} className="mr-3" />
              <Text className="text-sm font-semibold text-zinc-800 dark:text-zinc-200">Kebijakan Privasi</Text>
            </View>
            <Ionicons name="chevron-forward" size={16} color={textMutedColor} />
          </TouchableOpacity>

          <TouchableOpacity className="flex-row justify-between items-center py-3.5" activeOpacity={0.7}>
            <View className="flex-row items-center">
              <Ionicons name="document-text-outline" size={20} color={primaryColor} className="mr-3" />
              <Text className="text-sm font-semibold text-zinc-800 dark:text-zinc-200">Syarat & Ketentuan</Text>
            </View>
            <Ionicons name="chevron-forward" size={16} color={textMutedColor} />
          </TouchableOpacity>
        </View>

        <Text className="text-[10px] text-zinc-400 dark:text-zinc-500 text-center mt-6 mb-4">Aplikasi Dunia Belajar Tanaman v1.2.0 (Build 34)</Text>
      </View>
    );
  }

  return (
    <View className="px-5 mt-2">
      <Text className="text-lg font-black tracking-wide mb-4 text-zinc-900 dark:text-white">Pengaturan Akun</Text>
      
      <View className="rounded-3xl border border-zinc-150 dark:border-green-950/40 bg-white dark:bg-[#05261e]/40 p-4 shadow-sm shadow-black/5">
        <View className="items-center py-2">
          <View className="w-[72px] h-[72px] rounded-full justify-center items-center mb-3 bg-emerald-700 dark:bg-emerald-600">
            <Ionicons name="person" size={32} color="#ffffff" />
          </View>
          <Text className="text-lg font-extrabold text-zinc-900 dark:text-white">{fullName}</Text>
          <Text className="text-[10px] font-bold uppercase tracking-widest mt-1 text-zinc-400 dark:text-zinc-500">{user ? user.role : 'TAMU'}</Text>
          <Text className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">{user ? user.email : 'Belum login'}</Text>
        </View>
        
        <Separator style={{ marginVertical: 18 }} />
        
        <TouchableOpacity className="flex-row justify-between items-center py-3.5" activeOpacity={0.7} onPress={() => setSubView('profile')}>
          <View className="flex-row items-center">
            <Ionicons name="person-outline" size={20} color={primaryColor} className="mr-3" />
            <Text className="text-sm font-semibold text-zinc-800 dark:text-zinc-200">Profil Saya</Text>
          </View>
          <Ionicons name="chevron-forward" size={16} color={textMutedColor} />
        </TouchableOpacity>

        <TouchableOpacity className="flex-row justify-between items-center py-3.5" activeOpacity={0.7} onPress={() => setSubView('general')}>
          <View className="flex-row items-center">
            <Ionicons name="options-outline" size={20} color={primaryColor} className="mr-3" />
            <Text className="text-sm font-semibold text-zinc-800 dark:text-zinc-200">Pengaturan Umum (Tema)</Text>
          </View>
          <Ionicons name="chevron-forward" size={16} color={textMutedColor} />
        </TouchableOpacity>
        
        <TouchableOpacity className="flex-row justify-between items-center py-3.5" activeOpacity={0.7} onPress={() => setSubView('security')}>
          <View className="flex-row items-center">
            <Ionicons name="shield-checkmark-outline" size={20} color={primaryColor} className="mr-3" />
            <Text className="text-sm font-semibold text-zinc-800 dark:text-zinc-200">Keamanan Akun</Text>
          </View>
          <Ionicons name="chevron-forward" size={16} color={textMutedColor} />
        </TouchableOpacity>

        <TouchableOpacity className="flex-row justify-between items-center py-3.5" activeOpacity={0.7} onPress={() => setSubView('badge')}>
          <View className="flex-row items-center">
            <Ionicons name="ribbon-outline" size={20} color={primaryColor} className="mr-3" />
            <Text className="text-sm font-semibold text-zinc-800 dark:text-zinc-200">Badge & Prestasi</Text>
          </View>
          <Ionicons name="chevron-forward" size={16} color={textMutedColor} />
        </TouchableOpacity>
        
        <TouchableOpacity className="flex-row justify-between items-center py-3.5" activeOpacity={0.7} onPress={() => setSubView('notifications')}>
          <View className="flex-row items-center">
            <Ionicons name="notifications-outline" size={20} color={primaryColor} className="mr-3" />
            <Text className="text-sm font-semibold text-zinc-800 dark:text-zinc-200">Notifikasi</Text>
          </View>
          <Ionicons name="chevron-forward" size={16} color={textMutedColor} />
        </TouchableOpacity>

        <TouchableOpacity className="flex-row justify-between items-center py-3.5" activeOpacity={0.7} onPress={() => setSubView('others')}>
          <View className="flex-row items-center">
            <Ionicons name="ellipsis-horizontal-circle-outline" size={20} color={primaryColor} className="mr-3" />
            <Text className="text-sm font-semibold text-zinc-800 dark:text-zinc-200">Lainnya</Text>
          </View>
          <Ionicons name="chevron-forward" size={16} color={textMutedColor} />
        </TouchableOpacity>
      </View>

      <TouchableOpacity className="mt-6 h-13 rounded-full overflow-hidden shadow-md shadow-black/5 mb-5" onPress={token ? onLogout : onLoginPress} activeOpacity={0.8}>
        <LinearGradient
          colors={logoutGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          className="flex-1 flex-row justify-center items-center"
        >
          <Ionicons name={token ? "log-out-outline" : "log-in-outline"} size={20} color="#ffffff" className="mr-2" />
          <Text className="text-white text-sm font-bold">{token ? 'Keluar dari Akun' : 'Masuk / Daftar Akun'}</Text>
        </LinearGradient>
      </TouchableOpacity>
    </View>
  );
}
