import React, { useState } from 'react';
import { Text, View, TextInput, TouchableOpacity, ActivityIndicator } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { API_URL, fetchWithTimeout } from '../config/api';
import { useColorScheme } from 'nativewind';

interface RegisterScreenProps {
  onRegisterSuccess: () => void;
  onNavigateToLogin: () => void;
  onBack: () => void;
}

export default function RegisterScreen({ onRegisterSuccess, onNavigateToLogin, onBack }: RegisterScreenProps) {
  const { colorScheme } = useColorScheme();
  const isDark = colorScheme === 'dark';
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const handleRegister = async () => {
    if (!username.trim() || !email.trim() || !password || !confirmPassword) {
      setErrorMessage('Semua field wajib diisi');
      return;
    }

    if (password !== confirmPassword) {
      setErrorMessage('Konfirmasi password tidak cocok');
      return;
    }

    if (password.length < 6) {
      setErrorMessage('Password minimal harus 6 karakter');
      return;
    }

    setLoading(true);
    setErrorMessage('');
    setSuccessMessage('');

    try {
      console.log('Attempting register to:', `${API_URL}/api/auth/register`);
      const response = await fetchWithTimeout(`${API_URL}/api/auth/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          username: username.trim(),
          email: email.trim().toLowerCase(),
          password: password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setErrorMessage(data.message || 'Registrasi gagal, silakan coba lagi');
      } else {
        // Success
        setSuccessMessage('Registrasi berhasil! Mengalihkan ke halaman masuk...');
        setTimeout(() => {
          onRegisterSuccess();
        }, 2000);
      }
    } catch (error) {
      console.error('Register request error:', error);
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

        <View className="items-center mb-6">
          <View className="w-16 h-16 rounded-[20px] overflow-hidden mb-[15px] shadow-lg shadow-emerald-500/30 elevation-8">
            <LinearGradient
              colors={primaryGradient}
              className="flex-1 justify-center items-center"
            >
              <Ionicons name="person-add" size={24} color="#ffffff" />
            </LinearGradient>
          </View>
          <Text className="text-3xl font-extrabold text-zinc-950 dark:text-white">Daftar Akun</Text>
          <Text className="text-sm mt-2 text-center text-zinc-500 dark:text-zinc-400">Mulai petualangan Anda dengan Belajar Tanaman</Text>
        </View>

        <View className="w-full">
          {errorMessage ? (
            <View className="flex-row items-center bg-red-500/10 border border-red-500/20 rounded-2xl p-3 mb-4">
              <Ionicons name="alert-circle-outline" size={18} color="#ff4757" />
              <Text className="text-red-500 text-[13px] font-semibold ml-2 flex-1">{errorMessage}</Text>
            </View>
          ) : null}

          {successMessage ? (
            <View className="flex-row items-center bg-emerald-500/10 border border-emerald-500/20 rounded-2xl p-3 mb-4">
              <Ionicons name="checkmark-circle-outline" size={18} color="#2ed573" />
              <Text className="text-emerald-500 text-[13px] font-semibold ml-2 flex-1">{successMessage}</Text>
            </View>
          ) : null}

          {/* Username Input */}
          <View className="flex-row items-center bg-zinc-100 dark:bg-[#0b2e25] border border-zinc-200/60 dark:border-emerald-800/15 rounded-2xl h-14 px-4 mb-3.5">
            <Ionicons name="person-outline" size={20} className="text-zinc-400 dark:text-emerald-500/60 mr-3" />
            <TextInput
              className="flex-1 text-zinc-900 dark:text-white text-[15px]"
              placeholder="Username"
              placeholderTextColor={isDark ? '#047857' : '#a1a1aa'}
              value={username}
              onChangeText={(text) => {
                setUsername(text);
                if (errorMessage) setErrorMessage('');
              }}
              autoCapitalize="none"
              autoCorrect={false}
            />
          </View>

          {/* Email Input */}
          <View className="flex-row items-center bg-zinc-100 dark:bg-[#0b2e25] border border-zinc-200/60 dark:border-emerald-800/15 rounded-2xl h-14 px-4 mb-3.5">
            <Ionicons name="mail-outline" size={20} className="text-zinc-400 dark:text-emerald-500/60 mr-3" />
            <TextInput
              className="flex-1 text-zinc-900 dark:text-white text-[15px]"
              placeholder="Email"
              placeholderTextColor={isDark ? '#047857' : '#a1a1aa'}
              value={email}
              onChangeText={(text) => {
                setEmail(text);
                if (errorMessage) setErrorMessage('');
              }}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
            />
          </View>

          {/* Password Input */}
          <View className="flex-row items-center bg-zinc-100 dark:bg-[#0b2e25] border border-zinc-200/60 dark:border-emerald-800/15 rounded-2xl h-14 px-4 mb-3.5">
            <Ionicons name="key-outline" size={20} className="text-zinc-400 dark:text-emerald-500/60 mr-3" />
            <TextInput
              className="flex-1 text-zinc-900 dark:text-white text-[15px]"
              placeholder="Password (Min. 6 Karakter)"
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

          {/* Confirm Password Input */}
          <View className="flex-row items-center bg-zinc-100 dark:bg-[#0b2e25] border border-zinc-200/60 dark:border-emerald-800/15 rounded-2xl h-14 px-4 mb-5">
            <Ionicons name="lock-closed-outline" size={20} className="text-zinc-400 dark:text-emerald-500/60 mr-3" />
            <TextInput
              className="flex-1 text-zinc-900 dark:text-white text-[15px]"
              placeholder="Konfirmasi Password"
              placeholderTextColor={isDark ? '#047857' : '#a1a1aa'}
              value={confirmPassword}
              onChangeText={(text) => {
                setConfirmPassword(text);
                if (errorMessage) setErrorMessage('');
              }}
              secureTextEntry={!showConfirmPassword}
              autoCapitalize="none"
              autoCorrect={false}
            />
            <TouchableOpacity 
              className="p-1" 
              onPress={() => setShowConfirmPassword(!showConfirmPassword)}
            >
              <Ionicons 
                name={showConfirmPassword ? "eye-off-outline" : "eye-outline"} 
                size={20} 
                className="text-zinc-400 dark:text-emerald-500/60" 
              />
            </TouchableOpacity>
          </View>

          {/* Register Button */}
          <TouchableOpacity 
            className="h-14 rounded-full overflow-hidden shadow-md shadow-emerald-500/30 elevation-8 mt-2" 
            onPress={handleRegister} 
            disabled={loading || !!successMessage}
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
                <Text className="text-white text-base font-bold tracking-wider">Daftar Sekarang</Text>
              )}
            </LinearGradient>
          </TouchableOpacity>

          {/* Navigate to Login */}
          <View className="flex-row justify-center items-center mt-6">
            <Text className="text-zinc-500 dark:text-zinc-400 text-sm">Sudah punya akun? </Text>
            <TouchableOpacity onPress={onNavigateToLogin} disabled={loading || !!successMessage}>
              <Text className="text-emerald-700 dark:text-emerald-400 text-sm font-bold">Masuk</Text>
            </TouchableOpacity>
          </View>
        </View>
      </LinearGradient>
    </View>
  );
}
