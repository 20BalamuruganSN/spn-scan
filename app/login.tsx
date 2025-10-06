import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  useColorScheme,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { router } from 'expo-router';
import { User, Lock, Eye, EyeOff } from 'lucide-react-native';
import * as SecureStore from 'expo-secure-store';
import { useTranslation } from '@/hooks/useTranslation';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';
import { BASE_URL } from '../api/api';
import { LinearGradient } from 'expo-linear-gradient'; 

export default function LoginScreen() {
  const colorScheme = useColorScheme();
  const { t } = useTranslation();
  const [username, setUsername] = useState(''); // here we treat username as mobile number
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const isDark = colorScheme === 'dark';

  // only digits allowed, limit to 10
  const handleMobileChange = (text) => {
    const digitsOnly = text.replace(/[^0-9]/g, '');
    setUsername(digitsOnly.slice(0, 10));
  };

  const handleLogin = async () => {
    console.log(username, password);
    
    // Validate mobile number: must be exactly 10 digits
    if (!/^\d{10}$/.test(username)) {
      Alert.alert(
        t('error') || 'Error',
        t('invalidMobile') || 'Please enter a valid 10-digit mobile number.'
      );
      return;
    }

    if (!password) {
      Alert.alert(t('error') || 'Error', t('passwordRequired') || 'Password is required.');
      return;
    }

    setIsLoading(true);

    try {
      const response = await fetch(`${BASE_URL}/device/login/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          username: username,
          password: password,
        }),
      });

      const data = await response.json();
      console.log('Login response:', data);

      if (response.ok) {
        // Save the mobile number (username) and token in secure store
        await SecureStore.setItemAsync('mobileNumber', String(username));
        await SecureStore.setItemAsync('userToken', data.token || 'authenticated');
        console.log('Saved mobileNumber:', username);

        Alert.alert(t('success') || 'Success', t('loginSuccessful') || 'Login successful', [
          {
            text: 'OK',
            onPress: () => router.replace('/(tabs)/scanner'),
          },
        ]);
      } else {
        Alert.alert(t('error') || 'Error', data.message || t('loginError') || 'Login failed');
      }
    } catch (error) {
      console.error('Login error:', error);
      Alert.alert(t('error') || 'Error', t('networkError') || 'Network error');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: isDark ? '#000' : '#fff' }]}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <Animated.View entering={FadeInUp.delay(200).duration(1000)} style={styles.headerContainer}>
        <Text style={[styles.title, { color: isDark ? '#fff' : '#000' }]}>{t('login')}</Text>
        <Text style={[styles.subtitle, { color: isDark ? '#ccc' : '#666' }]}>
          {t('loginSubtitle')}
        </Text>
      </Animated.View>

      <Animated.View entering={FadeInDown.delay(400).duration(1000)} style={styles.formContainer}>
        {/* Mobile number input (username) */}
        <View style={styles.inputContainer}>
          <Text>மொபைல் எண்</Text>
          <View
            style={[
              styles.inputWrapper,
              {
                backgroundColor: isDark ? '#1C1C1E' : '#F2F2F7',
                borderColor: isDark ? '#38383A' : '#E5E5EA',
              },
            ]}
          >
            <User size={20} color={isDark ? '#8E8E93' : '#8E8E93'} />
            <TextInput
              style={[styles.input, { color: isDark ? '#fff' : '#000' }]}
              placeholder={t('mobileNumber') || 'Mobile number'}
              placeholderTextColor={isDark ? '#8E8E93' : '#8E8E93'}
              value={username}
              onChangeText={handleMobileChange}
              // keyboardType="phone-pad"
              maxLength={10}
              autoCapitalize="none"
            />
          </View>
          <Text style={[styles.helperText, { color: isDark ? '#9A9A9A' : '#666' }]}>
            {t('Enter 10-digit mobile number') || 'Enter 10-digit mobile number'}
          </Text>
        </View>
        
        <Text>கடவுச்சொல்</Text>
        {/* Password Input */}
        <View style={styles.inputContainer}>
          <View
            style={[
              styles.inputWrapper,
              {
                backgroundColor: isDark ? '#1C1C1E' : '#F2F2F7',
                borderColor: isDark ? '#38383A' : '#E5E5EA',
              },
            ]}
          >
            <Lock size={20} color={isDark ? '#8E8E93' : '#8E8E93'} />
            <TextInput
              style={[styles.input, { color: isDark ? '#fff' : '#000' }]}
              placeholder={t('password') || 'Password'}
              placeholderTextColor={isDark ? '#8E8E93' : '#8E8E93'}
              value={password}
              onChangeText={setPassword}
              secureTextEntry={!showPassword}
              autoCapitalize="none"
            />
            <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
              {showPassword ? (
                <EyeOff size={20} color={isDark ? '#8E8E93' : '#8E8E93'} />
              ) : (
                <Eye size={20} color={isDark ? '#8E8E93' : '#8E8E93'} />
              )}
            </TouchableOpacity>
          </View>
        </View>

        {/* Login Button */}
        <TouchableOpacity
          style={[styles.loginButton, { opacity: isLoading ? 0.7 : 1 }]}
          onPress={handleLogin}
          disabled={isLoading}
          activeOpacity={0.8}
        >
          <LinearGradient
            colors={['#4D4D4D', '#F2C200', '#E4572E']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.gradientBackground}
          >
            {isLoading ? (
              <View style={styles.loadingContainer}>
                <ActivityIndicator color="#fff" size="small" />
                <Text style={styles.loadingText}>SPN Loading...</Text>
              </View>
            ) : (
              <Text style={styles.buttonText}>{t('login') || 'Login'}</Text>
            )}
          </LinearGradient>
        </TouchableOpacity>
      </Animated.View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', paddingHorizontal: 24 },
  headerContainer: { alignItems: 'center', marginBottom: 40 },
  title: { fontSize: 32, fontWeight: 'bold', marginBottom: 8, textAlign: 'center' },
  subtitle: { fontSize: 16, textAlign: 'center', lineHeight: 22 },
  formContainer: { width: '100%' },
  inputContainer: { marginBottom: 24 },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginTop: 8,
  },
  input: { flex: 1, fontSize: 16, marginLeft: 12, paddingVertical: 4 },
  helperText: { fontSize: 12, marginTop: 4, marginLeft: 4 },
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
  loadingContainer: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  loadingText: { color: '#fff', fontSize: 16, fontWeight: '600', marginLeft: 8 },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: '600' },
});