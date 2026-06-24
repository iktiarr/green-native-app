import Constants from 'expo-constants';
import { Platform } from 'react-native';

const getBackendUrl = () => {
  // Allow manual override via environment variable
  if (process.env.EXPO_PUBLIC_API_URL) {
    return process.env.EXPO_PUBLIC_API_URL;
  }

  // 1. Check hostUri (traditional Expo Go way)
  const hostUri = Constants.expoConfig?.hostUri;
  if (hostUri) {
    const ip = hostUri.split(':')[0];
    return `http://${ip}:5000`;
  }

  // 2. Check linkingUri fallback (very robust for Expo Go on physical devices)
  const linkingUri = Constants.linkingUri;
  if (linkingUri && linkingUri.includes('://')) {
    const address = linkingUri.split('://')[1]?.split('/')[0]?.split('?')[0];
    if (address && address.includes('.')) {
      const ip = address.split(':')[0];
      return `http://${ip}:5000`;
    }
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
console.log('Belajar Tanaman: API_URL set to', API_URL);

/**
 * Fetch helper with a timeout to avoid infinite loading states.
 * Defaults to 5 seconds timeout.
 */
export const fetchWithTimeout = async (
  url: string,
  options: RequestInit = {},
  timeoutMs: number = 5000
): Promise<Response> => {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(url, {
      ...options,
      signal: controller.signal,
    });
    clearTimeout(timeoutId);
    return response;
  } catch (error: any) {
    clearTimeout(timeoutId);
    if (error.name === 'AbortError') {
      throw new Error('Koneksi ke server timeout. Silakan periksa jaringan Anda.');
    }
    throw error;
  }
};
