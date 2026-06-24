import React, { useState } from 'react';
import { View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useColorScheme } from 'nativewind';
import LoginScreen from './src/screens/LoginScreen';
import RegisterScreen from './src/screens/RegisterScreen';
import DashboardScreen from './src/screens/DashboardScreen';

type Screen = 'login' | 'register' | 'dashboard';

interface UserProfile {
  id: number;
  username: string;
  email: string;
  role: 'USER' | 'COLLABORATOR' | 'SUPERADMIN';
  isApproved: boolean;
}

export default function App() {
  const [currentScreen, setCurrentScreen] = useState<Screen>('dashboard');
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<UserProfile | null>(null);
  const { colorScheme } = useColorScheme();
  const isDark = colorScheme === 'dark';

  const handleLoginSuccess = (userToken: string, userProfile: UserProfile) => {
    setToken(userToken);
    setUser(userProfile);
    setCurrentScreen('dashboard');
  };

  const handleLogout = () => {
    setToken(null);
    setUser(null);
  };

  return (
    <View className="flex-1 bg-white dark:bg-[#041c16]">
      <StatusBar style={isDark ? "light" : "dark"} />
      
      {currentScreen === 'login' && (
        <LoginScreen 
          onLoginSuccess={handleLoginSuccess} 
          onNavigateToRegister={() => setCurrentScreen('register')} 
          onBack={() => setCurrentScreen('dashboard')}
        />
      )}
      
      {currentScreen === 'register' && (
        <RegisterScreen 
          onRegisterSuccess={() => setCurrentScreen('login')} 
          onNavigateToLogin={() => setCurrentScreen('login')} 
          onBack={() => setCurrentScreen('dashboard')}
        />
      )}
      
      {currentScreen === 'dashboard' && (
        <DashboardScreen 
          user={user} 
          token={token}
          onLogout={handleLogout} 
          onLoginPress={() => setCurrentScreen('login')}
        />
      )}
    </View>
  );
}
