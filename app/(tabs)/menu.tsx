import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  useColorScheme,
  Alert,
} from 'react-native';
import { router } from 'expo-router';
import * as SecureStore from 'expo-secure-store';
import { useTranslation } from '@/hooks/useTranslation';
import { User, LogOut, Globe, Moon, Sun } from 'lucide-react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';

export default function MenuScreen() {
  const colorScheme = useColorScheme();
  const { t, currentLanguage, changeLanguage } = useTranslation();

  const [username, setUsername] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const isDark = colorScheme === 'dark';

  useEffect(() => {
    loadUserInfo();
  }, []);

  const loadUserInfo = async () => {
    try {
      // ✅ Get username from SecureStore (mobile number stored as username)
      const name = await SecureStore.getItemAsync('mobileNumber');
      console.log("Loaded mobile number:", name);
      if (name) {
        setUsername(name); // Example → "9042796303"
      }
    } catch (error) {
      console.log('Error loading user info:', error);
    }
  };

  const handleLogout = () => {
    Alert.alert(
      t('logout') || 'Logout',
      t('logoutConfirmation') || 'Are you sure you want to logout?',
      [
        { text: t('cancel') || 'Cancel', style: 'cancel' },
        {
          text: t('logout') || 'Logout',
          style: 'destructive',
          onPress: async () => {
            try {
              setIsLoading(true);
              await SecureStore.deleteItemAsync('userToken');
              await SecureStore.deleteItemAsync('mobileNumber');
              router.replace('/');
            } catch (error) {
              console.log('Logout error:', error);
            } finally {
              setIsLoading(false);
            }
          },
        },
      ]
    );
  };

  const toggleLanguage = () => {
    const newLanguage = currentLanguage === 'en' ? 'ta' : 'en';
    changeLanguage(newLanguage);
  };

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: isDark ? '#000' : '#fff' },
      ]}
    >
      <View style={styles.header}>
        <Text style={[styles.title, { color: isDark ? '#fff' : '#000' }]}>
          {t('menu')}
        </Text>
      </View>

      <View style={styles.content}>
        {/* User Info */}
        <Animated.View
          entering={FadeInDown.delay(200).duration(800)}
          style={[
            styles.userCard,
            {
              backgroundColor: isDark ? '#1C1C1E' : '#F2F2F7',
              borderColor: isDark ? '#38383A' : '#E5E5EA',
            },
          ]}
        >
          <View style={styles.userInfo}>
            <User size={24} color="#007AFF" />
            <View style={styles.userDetails}>
              {/* ✅ Label */}
              <Text
                style={[
                  styles.userLabel,
                  { color: isDark ? '#8E8E93' : '#8E8E93' },
                ]}
              >
                Mobile No
              </Text>
              {/* ✅ Show username (mobile number) */}
              <Text
                style={[
                  styles.userPhone,
                  { color: isDark ? '#fff' : '#000' },
                ]}
              >
                {username || 'N/A'}
              </Text>
            </View>
          </View>
        </Animated.View>

        {/* Menu Options */}
        <View style={styles.menuSection}>
          <Animated.View entering={FadeInDown.delay(400).duration(800)}>
            <TouchableOpacity
              style={[
                styles.menuItem,
                {
                  backgroundColor: isDark ? '#1C1C1E' : '#F2F2F7',
                  borderColor: isDark ? '#38383A' : '#E5E5EA',
                },
              ]}
              onPress={toggleLanguage}
            >
              <View style={styles.menuItemContent}>
                <Globe size={24} color="#007AFF" />
                <View style={styles.menuItemText}>
                  <Text
                    style={[
                      styles.menuItemTitle,
                      { color: isDark ? '#fff' : '#000' },
                    ]}
                  >
                    {t('language')}
                  </Text>
                  <Text
                    style={[
                      styles.menuItemSubtitle,
                      { color: isDark ? '#8E8E93' : '#8E8E93' },
                    ]}
                  >
                    {currentLanguage === 'en' ? 'English' : 'தமிழ்'}
                  </Text>
                </View>
              </View>
            </TouchableOpacity>
          </Animated.View>

          <Animated.View entering={FadeInDown.delay(600).duration(800)}>
            <View
              style={[
                styles.menuItem,
                {
                  backgroundColor: isDark ? '#1C1C1E' : '#F2F2F7',
                  borderColor: isDark ? '#38383A' : '#E5E5EA',
                },
              ]}
            >
              <View style={styles.menuItemContent}>
                {isDark ? (
                  <Moon size={24} color="#007AFF" />
                ) : (
                  <Sun size={24} color="#007AFF" />
                )}
                <View style={styles.menuItemText}>
                  <Text
                    style={[
                      styles.menuItemTitle,
                      { color: isDark ? '#fff' : '#000' },
                    ]}
                  >
                    {t('theme')}
                  </Text>
                  <Text
                    style={[
                      styles.menuItemSubtitle,
                      { color: isDark ? '#8E8E93' : '#8E8E93' },
                    ]}
                  >
                    {isDark ? t('darkMode') : t('lightMode')}
                  </Text>
                </View>
              </View>
            </View>
          </Animated.View>
        </View>

        {/* Logout Button */}
        <Animated.View
          entering={FadeInDown.delay(800).duration(800)}
          style={styles.logoutSection}
        >
          <TouchableOpacity
            style={[styles.loginButton, { opacity: isLoading ? 0.7 : 1 }]}
            onPress={handleLogout}
            activeOpacity={0.8}
            disabled={isLoading}
          >
            <LinearGradient
              colors={['#E4572E', '#F2C200', '#4D4D4D']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.gradientBackground}
            >
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <LogOut size={24} color="#fff" />
                <Text style={styles.buttonText}>
                  {isLoading ? t('loading') || 'Loading...' : t('logout') || 'Logout'}
                </Text>
              </View>
            </LinearGradient>
          </TouchableOpacity>
        </Animated.View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingTop: 60, paddingHorizontal: 20, paddingBottom: 20 },
  title: { fontSize: 32, fontWeight: 'bold' },
  content: { flex: 1, paddingHorizontal: 20 },
  userCard: {
    borderRadius: 16,
    padding: 20,
    marginBottom: 30,
    borderWidth: 1,
  },
  userInfo: { flexDirection: 'row', alignItems: 'center' },
  userDetails: { marginLeft: 16, flex: 1 },
  userLabel: { fontSize: 14, marginBottom: 4 },
  userPhone: { fontSize: 18, fontWeight: '600' },
  menuSection: { gap: 12, marginBottom: 40 },
  menuItem: { borderRadius: 16, padding: 16, borderWidth: 1 },
  menuItemContent: { flexDirection: 'row', alignItems: 'center' },
  menuItemText: { marginLeft: 16, flex: 1 },
  menuItemTitle: { fontSize: 16, fontWeight: '600', marginBottom: 2 },
  menuItemSubtitle: { fontSize: 14 },
  logoutSection: { marginTop: 'auto', paddingBottom: 40 },
  loginButton: {
    borderRadius: 12,
    marginTop: 16,
    overflow: 'hidden',
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  gradientBackground: {
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
  },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: '600', marginLeft: 8 },
});