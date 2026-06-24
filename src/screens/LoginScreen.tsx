import React, { useState } from 'react';
import { Text, View, TextInput, TouchableOpacity, ActivityIndicator } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { API_URL, fetchWithTimeout } from '../config/api';
import { useColorScheme } from 'nativewind';

interface LoginScreenProps {
  onLoginSuccess: (
    token: string,
    user: {
      id: number;
      username: string;
      email: string;
      role: 'USER' | 'COLLABORATOR' | 'SUPERADMIN';
      isApproved: boolean;
    }
  ) => void;
  onNavigateToRegister: () => void;
  onBack: () => void;
}

export default function LoginScreen({ onLoginSuccess, onNavigateToRegister, onBack }: LoginScreenProps) {
  const { colorScheme } = useColorScheme();
  const isDark = colorScheme === 'dark';
  const [identity, setIdentity] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const handleLogin = async () => {
    if (!identity.trim() || !password.trim()) {
      setErrorMessage('Username/Email dan password wajib diisi');
      return;
    }

    setLoading(true);
    setErrorMessage('');

    try {
      console.log('Attempting login to:', `${API_URL}/api/auth/login`);
      const response = await fetchWithTimeout(`${API_URL}/api/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          identity: identity.trim(),
          password: password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setErrorMessage(data.message || 'Login gagal, silakan coba lagi');
      } else {
        // Success
        onLoginSuccess(data.token, data.user);
      }
    } catch (error) {
      console.error('Login request error:', error);
      setErrorMessage('Tidak dapat terhubung ke server. Pastikan server backend menyala.');
    } finally {
      setLoading(false);
    }
  };

  const bgGradient: [string, string] = isDark ? ['#041c16', '#020f0b'] : ['#ffffff', '#f4fbf7'];
  const primaryGradient: [string, string] = isDark ? ['#16a34a', '#22c55e'] : ['#15803d', '#16a34a'];

  return (
    <View className="flex-1 bg-white dark:bg-[#041c16]">
      <LinearGradient
        colors={bgGradient}
        className="flex-1 justify-center px-[30px]"
      >
        <TouchableOpacity 
          onPress={onBack} 
          className="absolute top-12 left-5 w-11 h-11 rounded-full bg-black/5 dark:bg-white/10 border border-zinc-200/50 dark:border-green-800/20 justify-center items-center z-10"
          activeOpacity={0.7}
        >
          <Ionicons name="arrow-back" size={24} className="text-zinc-950 dark:text-white" />
        </TouchableOpacity>

        <View className="items-center mb-10">
          <View className="w-16 h-16 rounded-[20px] overflow-hidden mb-[15px] shadow-lg shadow-emerald-500/30 elevation-8">
            <LinearGradient
              colors={primaryGradient}
              className="flex-1 justify-center items-center"
            >
              <Ionicons name="lock-closed" size={24} color="#ffffff" />
            </LinearGradient>
          </View>
          <Text className="text-3xl font-extrabold text-zinc-950 dark:text-white">Masuk</Text>
          <Text className="text-sm mt-2 text-center text-zinc-500 dark:text-zinc-400">Akses kembali dashboard Belajar Tanaman Anda</Text>
        </View>

        <View className="w-full">
          {errorMessage ? (
            <View className="flex-row items-center bg-red-500/10 border border-red-500/20 rounded-2xl p-3 mb-5">
              <Ionicons name="alert-circle-outline" size={18} color="#ff4757" />
              <Text className="text-red-500 text-[13px] font-semibold ml-2 flex-1">{errorMessage}</Text>
            </View>
          ) : null}

          {/* Email/Username Input */}
          <View className="flex-row items-center bg-zinc-100 dark:bg-[#0b2e25] border border-zinc-200/60 dark:border-emerald-800/15 rounded-2xl h-14 px-4 mb-4">
            <Ionicons name="person-outline" size={20} className="text-zinc-400 dark:text-emerald-500/60 mr-3" />
            <TextInput
              className="flex-1 text-zinc-900 dark:text-white text-[15px]"
              placeholder="Username atau Email"
              placeholderTextColor={isDark ? '#047857' : '#a1a1aa'}
              value={identity}
              onChangeText={(text) => {
                setIdentity(text);
                if (errorMessage) setErrorMessage('');
              }}
              autoCapitalize="none"
              autoCorrect={false}
            />
          </View>

          {/* Password Input */}
          <View className="flex-row items-center bg-zinc-100 dark:bg-[#0b2e25] border border-zinc-200/60 dark:border-emerald-800/15 rounded-2xl h-14 px-4 mb-4">
            <Ionicons name="key-outline" size={20} className="text-zinc-400 dark:text-emerald-500/60 mr-3" />
            <TextInput
              className="flex-1 text-zinc-900 dark:text-white text-[15px]"
              placeholder="Password"
              placeholderTextColor={isDark ? '#047857' : '#a1a1aa'}
              value={password}
              onChangeText={(text) => {
                setPassword(text);
                if (errorMessage) setErrorMessage('');
              }}
              secureTextEntry={!showPassword}
              autoCapitalize="none"
              autoCorrect={false}
            />
            <TouchableOpacity 
              className="p-1" 
              onPress={() => setShowPassword(!showPassword)}
            >
              <Ionicons 
                name={showPassword ? "eye-off-outline" : "eye-outline"} 
                size={20} 
                className="text-zinc-400 dark:text-emerald-500/60" 
              />
            </TouchableOpacity>
          </View>

          <TouchableOpacity className="self-end mb-6" activeOpacity={0.7}>
            <Text className="text-emerald-700 dark:text-emerald-400 text-[13px] font-semibold">Lupa Password?</Text>
          </TouchableOpacity>

          {/* Login Button */}
          <TouchableOpacity 
            className="h-14 rounded-full overflow-hidden shadow-md shadow-emerald-500/30 elevation-8" 
            onPress={handleLogin} 
            disabled={loading}
            activeOpacity={0.8}
          >
            <LinearGradient
              colors={primaryGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              className="flex-1 justify-center items-center"
            >
              {loading ? (
                <ActivityIndicator color="#ffffff" size="small" />
              ) : (
                <Text className="text-white text-base font-bold tracking-wider">Masuk Ke Akun</Text>
              )}
            </LinearGradient>
          </TouchableOpacity>

          {/* Navigate to Register */}
          <View className="flex-row justify-center items-center mt-6">
            <Text className="text-zinc-500 dark:text-zinc-400 text-sm">Belum punya akun? </Text>
            <TouchableOpacity onPress={onNavigateToRegister}>
              <Text className="text-emerald-700 dark:text-emerald-400 text-sm font-bold">Daftar Sekarang</Text>
            </TouchableOpacity>
          </View>
        </View>
      </LinearGradient>
    </View>
  );
}
