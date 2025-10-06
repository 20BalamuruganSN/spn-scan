import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  useColorScheme,
  Alert,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import * as Location from 'expo-location';
import * as Device from 'expo-device';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';
import { MapPin, Smartphone, ArrowLeft } from 'lucide-react-native';
import { BASE_URL } from '../api/api';

export default function DeliveryFormScreen() {
  const colorScheme = useColorScheme();
  const { scannedData, scanType } = useLocalSearchParams();

  console.log("scannedData:",scannedData)

  const extractOrderId = (url: string) => {
    if (!url) return 'N/A';
    try {
      const urlObj = new URL(url);
      const orderId = urlObj.searchParams.get('order_id');
      if (orderId) return orderId;

      const pathParts = urlObj.pathname.split('/');
      const orderIdFromPath = pathParts.find(
        (part) => part.includes('order_id') || !isNaN(Number(part))
      );
      if (orderIdFromPath) {
        const match = orderIdFromPath.match(/(\d+)/);
        return match ? match[0] : orderIdFromPath;
      }
      return 'N/A';
    } catch (error) {
      const match = url.match(/(\d+)/);
      return match ? match[0] : 'N/A';
    }
  };

  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [location, setLocation] = useState('');
  const [deviceInfo, setDeviceInfo] = useState<any>({});
  const [isLoading, setIsLoading] = useState(false);
  const [orderId, setOrderId] = useState('N/A');

  const isDark = colorScheme === 'dark';

  useEffect(() => {
    if (scannedData) {
      const extractedOrderId = extractOrderId(scannedData as string);
      setOrderId(extractedOrderId);
    }
    getLocationAndDeviceInfo();
  }, [scannedData]);

  const getLocationAndDeviceInfo = async () => {
    try {
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status === 'granted') {
        let loc = await Location.getCurrentPositionAsync({});
        setLocation(`${loc.coords.latitude}, ${loc.coords.longitude}`);
      }
      setDeviceInfo({ modelName: Device.modelName });
    } catch (error) {
      console.log('Error getting location/device info:', error);
    }
  };

  // 🔹 Save + POST to Django backend
  const handleSave = async () => {
    if (!deliveryAddress.trim()) {
      Alert.alert('Error', 'Delivery address is required');
      return;
    }

    if (!orderId || orderId === 'N/A') {
      Alert.alert('Error', 'Order ID not found in scanned data');
      return;
    }

    setIsLoading(true);

    // ✅ Django-compatible payload
    const apiPayload = {
      order: orderId, // must be a valid Order primary key
      device_id: Device.modelName || 'Unknown Device',
      location: location || 'Unknown',
      delivery_address: deliveryAddress.trim(),
    };

    try {
      // 🔹 Store locally
      const existingReports = await AsyncStorage.getItem('reports');
      const reports = existingReports ? JSON.parse(existingReports) : [];
      reports.unshift(apiPayload);
      await AsyncStorage.setItem('reports', JSON.stringify(reports));

      // 🔹 Post to API
      console.log('📡 Sending data to API:', apiPayload);

      const response = await fetch(`${BASE_URL}/scanlogs/`, {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(apiPayload),
      });

      const text = await response.text();
      console.log('📡 API Raw Response:', text);

      if (!response.ok) {
        throw new Error(`API Error: ${response.status} - ${text}`);
      }

      const result = JSON.parse(text);
      console.log('✅ API Parsed JSON:', result);

      Alert.alert('Success', 'Form saved & posted successfully', [
        { text: 'OK', onPress: () => router.back() },
      ]);
    } catch (error: any) {
      console.log('❌ Save Error:', error.message || error);
      Alert.alert('Error', `Failed to save form\n${error.message || error}`);
    } finally {
      setIsLoading(false);
    }
  };

  // 🔹 Just store locally for now (you can extend like Save)
  const handleSubmit = async () => {
    if (!deliveryAddress.trim()) {
      Alert.alert('Error', 'Delivery address is required');
      return;
    }

    setIsLoading(true);

    const formData = {
      order: orderId,
      device_id: Device.modelName || 'Unknown Device',
      location,
      delivery_address: deliveryAddress.trim(),
    };

    try {
      const existingReports = await AsyncStorage.getItem('reports');
      const reports = existingReports ? JSON.parse(existingReports) : [];
      reports.unshift(formData);
      await AsyncStorage.setItem('reports', JSON.stringify(reports));

      console.log('✅ Form Submitted JSON:', JSON.stringify(formData, null, 2));

      Alert.alert('Submitted', 'Form submitted successfully', [
        { text: 'OK', onPress: () => router.replace('/') },
      ]);
    } catch (error) {
      Alert.alert('Error', 'Failed to submit form');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <ScrollView style={[styles.container, { backgroundColor: isDark ? '#000' : '#fff' }]}>
      <Animated.View entering={FadeInUp.delay(200).duration(800)} style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <ArrowLeft size={24} color={isDark ? '#fff' : '#000'} />
        </TouchableOpacity>
        <Text style={[styles.title, { color: isDark ? '#fff' : '#000' }]}>
          Delivery Form
        </Text>
      </Animated.View>

      <Animated.View entering={FadeInDown.delay(400).duration(800)} style={styles.formContainer}>
        {/* Scanned URL */}
        <View style={styles.fieldContainer}>
          <Text style={[styles.label, { color: isDark ? '#fff' : '#000' }]}>
            Scanned URL: {scannedData}
          </Text>
        </View>

        {/* Order ID */}
        <View style={styles.fieldContainer}>
          <Text style={[styles.label, { color: isDark ? '#fff' : '#000' }]}>
            Order ID: {orderId}
          </Text>
        </View>

        {/* Delivery Address */}
        <View style={styles.fieldContainer}>
          <View style={styles.labelContainer}>
            <MapPin size={20} color="#007AFF" />
            <Text style={[styles.label, { color: isDark ? '#fff' : '#000' }]}>
              Delivery Address
            </Text>
          </View>
          <TextInput
            style={[
              styles.input,
              {
                backgroundColor: isDark ? '#1C1C1E' : '#F2F2F7',
                borderColor: isDark ? '#38383A' : '#E5E5EA',
                color: isDark ? '#fff' : '#000',
              },
            ]}
            placeholder="Enter delivery address"
            placeholderTextColor="#8E8E93"
            value={deliveryAddress}
            onChangeText={setDeliveryAddress}
            multiline
            numberOfLines={3}
          />
        </View>

        {/* Location */}
        <View style={styles.fieldContainer}>
          <View style={styles.labelContainer}>
            <MapPin size={20} color="#007AFF" />
            <Text style={[styles.label, { color: isDark ? '#fff' : '#000' }]}>Location</Text>
          </View>
          <View
            style={[
              styles.infoContainer,
              {
                backgroundColor: isDark ? '#1C1C1E' : '#F2F2F7',
                borderColor: isDark ? '#38383A' : '#E5E5EA',
              },
            ]}
          >
            <Text style={[styles.infoText, { color: isDark ? '#ccc' : '#666' }]}>
              {location || 'Getting location...'}
            </Text>
          </View>
        </View>

        {/* Device Info */}
        <View style={styles.fieldContainer}>
          <View style={styles.labelContainer}>
            <Smartphone size={20} color="#007AFF" />
            <Text style={[styles.label, { color: isDark ? '#fff' : '#000' }]}>
              Device Info
            </Text>
          </View>
          <View
            style={[
              styles.infoContainer,
              {
                backgroundColor: isDark ? '#1C1C1E' : '#F2F2F7',
                borderColor: isDark ? '#38383A' : '#E5E5EA',
              },
            ]}
          >
            <Text style={[styles.infoText, { color: isDark ? '#ccc' : '#666' }]}>
              modelName: {deviceInfo.modelName || 'N/A'}
            </Text>
          </View>
        </View>

        {/* Buttons */}
        <View style={styles.buttonContainer}>
          <TouchableOpacity
            style={[styles.saveButton, { opacity: isLoading ? 0.7 : 1 }]}
            onPress={handleSave}
            disabled={isLoading}
          >
            <Text style={styles.saveButtonText}>Submit</Text>
          </TouchableOpacity>

          {/* <TouchableOpacity
            style={[styles.submitButton, { opacity: isLoading ? 0.7 : 1 }]}
            onPress={handleSubmit}
            disabled={isLoading}
          >
            <Text style={styles.submitButtonText}>Submit</Text>
          </TouchableOpacity> */}
        </View>
      </Animated.View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingHorizontal: 20 },
  header: { paddingTop: 60, paddingBottom: 20, flexDirection: 'row', alignItems: 'center' },
  backButton: { marginRight: 16 },
  title: { fontSize: 24, fontWeight: 'bold' },
  formContainer: { paddingBottom: 40 },
  fieldContainer: { marginBottom: 20 },
  labelContainer: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  label: { fontSize: 16, fontWeight: '600', marginLeft: 8 },
  input: { padding: 16, borderRadius: 12, borderWidth: 1, fontSize: 16, textAlignVertical: 'top' },
  infoContainer: { padding: 12, borderRadius: 12, borderWidth: 1 },
  infoText: { fontSize: 14, marginBottom: 4 },
  buttonContainer: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 30 },
  saveButton: {
    flex: 1,
    backgroundColor: '#34C759',
    paddingVertical: 16,
    borderRadius: 12,
    marginRight: 10,
    alignItems: 'center',
  },
  saveButtonText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  submitButton: {
    flex: 1,
    backgroundColor: '#007AFF',
    paddingVertical: 16,
    borderRadius: 12,
    marginLeft: 10,
    alignItems: 'center',
  },
  submitButtonText: { color: '#fff', fontSize: 16, fontWeight: '600' },
});
