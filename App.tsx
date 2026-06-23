import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import IntroScreen from './src/screens/IntroScreen';
import LoginScreen from './src/screens/LoginScreen';
import RegisterScreen from './src/screens/RegisterScreen';
import DashboardScreen from './src/screens/DashboardScreen';

type Screen = 'intro' | 'login' | 'register' | 'dashboard';

interface UserProfile {
  id: number;
  username: string;
  email: string;
  role: 'USER' | 'COLLABORATOR' | 'SUPERADMIN';
  isApproved: boolean;
}

export default function App() {
  const [currentScreen, setCurrentScreen] = useState<Screen>('intro');
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<UserProfile | null>(null);

  const handleLoginSuccess = (userToken: string, userProfile: UserProfile) => {
    setToken(userToken);
    setUser(userProfile);
    setCurrentScreen('dashboard');
  };

  const handleLogout = () => {
    setToken(null);
    setUser(null);
    setCurrentScreen('login');
  };

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      
      {currentScreen === 'intro' && (
        <IntroScreen onFinish={() => setCurrentScreen('login')} />
      )}
      
      {currentScreen === 'login' && (
        <LoginScreen 
          onLoginSuccess={handleLoginSuccess} 
          onNavigateToRegister={() => setCurrentScreen('register')} 
        />
      )}
      
      {currentScreen === 'register' && (
        <RegisterScreen 
          onRegisterSuccess={() => setCurrentScreen('login')} 
          onNavigateToLogin={() => setCurrentScreen('login')} 
        />
      )}
      
      {currentScreen === 'dashboard' && (
        <DashboardScreen 
          user={user} 
          token={token}
          onLogout={handleLogout} 
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0c0914',
  },
});
