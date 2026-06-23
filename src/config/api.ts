import Constants from 'expo-constants';
import { Platform } from 'react-native';

const getBackendUrl = () => {
  // hostUri is available in Expo development (e.g. "192.168.1.15:8081")
  const hostUri = Constants.expoConfig?.hostUri;
  
  if (hostUri) {
    // Extract computer's local IP address from Metro hostUri
    const ip = hostUri.split(':')[0];
    return `http://${ip}:5000`;
  }
  
  // Fallbacks for local emulators or production
  return Platform.select({
    android: 'http://10.0.2.2:5000', // Android emulator loopback
    ios: 'http://localhost:5000',     // iOS simulator
    web: 'http://localhost:5000',     // Web browser
    default: 'http://localhost:5000',
  });
};

export const API_URL = getBackendUrl();
console.log('Masdan Auth: API_URL set to', API_URL);
