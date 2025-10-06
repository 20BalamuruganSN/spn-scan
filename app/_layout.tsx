import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { useFonts } from 'expo-font';
import { SplashScreen, Stack, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import 'react-native-reanimated';
import { useEffect, useState } from 'react';
import { Text, TouchableOpacity, useColorScheme } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as SecureStore from 'expo-secure-store';

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const [loaded] = useFonts({
    SpaceMono: require('../assets/fonts/SpaceMono-Regular.ttf'),
  });
  const [appReady, setAppReady] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const router = useRouter();
  
  useEffect(() => {
    const checkAuthStatus = async () => {
      if (loaded) {
        try {
          // Check if we have a token stored
          const token = await SecureStore.getItemAsync('userToken');
          setIsAuthenticated(!!token);
        } catch (error) {
          console.error('Error checking auth status:', error);
        } finally {
          SplashScreen.hideAsync().then(() => setAppReady(true));
        }
      }
    };
    
    checkAuthStatus();
  }, [loaded]);

  useEffect(() => {
    if (appReady) {
      if (isAuthenticated) {
        router.replace("/(tabs)/scanner");
      } else {
        router.replace("/");
      }
    }
  }, [appReady, isAuthenticated]);

  if (!loaded) return null;

  return (
    <>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="+not-found" />
      </Stack>
      <StatusBar style="auto" />
    </>
  );
}