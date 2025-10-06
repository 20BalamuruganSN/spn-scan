import { useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const translations = {
  en: {
    // Welcome Screen
    welcome: 'Welcome to SPN Scanner',
    welcomeSubtitle: 'Scan QR codes and manage your deliveries efficiently',
    getStarted: 'Get Started',
    
    // Login Screen
    login: 'Login',
    loginSubtitle: 'Enter your credentials to continue',
    phoneNumber: 'Phone Number',
    password: 'Password',
    demoCredentials: 'Demo Credentials',
    phone: 'Phone',
    loginSuccessful: 'Login Successful',
    
    // Scanner Screen
    cameraPermission: 'We need your permission to show the camera',
    grantPermission: 'Grant Permission',
    scanInstruction: 'Point your camera at a QR code to scan',
    flipCamera: 'Flip Camera',
    
    // Form Screen
    scannedDataForm: 'Scanned Data Form',
    scannedUrl: 'Scanned URL',
    scannedData: 'Scanned Data',
    deliveryAddress: 'Delivery Address',
    enterDeliveryAddress: 'Enter delivery address',
    location: 'Location',
    deviceInfo: 'Device Information',
    gettingLocation: 'Getting location...',
    gettingDeviceInfo: 'Getting device info...',
    save: 'Save',
    submit: 'Submit',
    formSaved: 'Form saved successfully!',
    submitted: 'Form Submitted Successfully!',
    deliveryAddressRequired: 'Delivery address is required',
    
    // Reports Screen
    reports: 'Reports',
    totalReports: 'total reports',
    report: 'Report',
    noReports: 'No reports yet',
    scanQrToCreateReport: 'Scan a QR code to create your first report',
    
    // Menu Screen
    menu: 'Menu',
    language: 'Language',
    theme: 'Theme',
    darkMode: 'Dark Mode',
    lightMode: 'Light Mode',
    logout: 'Logout',
    logoutConfirmation: 'Are you sure you want to logout?',
    cancel: 'Cancel',
    
    // Common
    error: 'Error',
    success: 'Success',
    phoneValidation: 'Phone number must be exactly 10 digits',
    passwordRequired: 'Password is required',
    invalidCredentials: 'Invalid phone number or password',
    loginError: 'Login failed. Please try again.',
    saveError: 'Failed to save form. Please try again.',
    submitError: 'Failed to submit form. Please try again.',
  },
  ta: {
    // Welcome Screen
    welcome: 'SPN ஸ்கேனருக்கு வரவேற்கிறோம்',
    welcomeSubtitle: 'QR குறியீடுகளை ஸ்கேன் செய்து உங்கள் டெலிவரிகளை திறமையாக நிர்வகிக்கவும்',
    getStarted: 'தொடங்குங்கள்',
    
    // Login Screen
    login: 'உள்நுழைவு',
    loginSubtitle: 'தொடர உங்கள் விவரங்களை உள்ளிடவும்',
    phoneNumber: 'தொலைபேசி எண்',
    password: 'கடவுச்சொல்',
    demoCredentials: 'டெமோ விவரங்கள்',
    phone: 'தொலைபேசி',
    loginSuccessful: 'உள்நுழைவு வெற்றிகரமாக',
    
    // Scanner Screen
    cameraPermission: 'கேமராவைக் காட்ட உங்கள் அனுமதி தேவை',
    grantPermission: 'அனுமதி வழங்கவும்',
    scanInstruction: 'ஸ்கேன் செய்ய QR குறியீட்டில் உங்கள் கேமராவை சுட்டிக்காட்டவும்',
    flipCamera: 'கேமராவை மாற்றவும்',
    
    // Form Screen
    scannedDataForm: 'ஸ்கேன் செய்யப்பட்ட தரவு படிவம்',
    scannedUrl: 'ஸ்கேன் செய்யப்பட்ட URL',
    scannedData: 'ஸ்கேன் செய்யப்பட்ட தரவு',
    deliveryAddress: 'டெலிவரி முகவரி',
    enterDeliveryAddress: 'டெலிவரி முகவரியை உள்ளிடவும்',
    location: 'இடம்',
    deviceInfo: 'சாதன தகவல்',
    gettingLocation: 'இடத்தைப் பெறுகிறது...',
    gettingDeviceInfo: 'சாதன தகவலைப் பெறுகிறது...',
    save: 'சேமிக்கவும்',
    submit: 'சமர்ப்பிக்கவும்',
    formSaved: 'படிவம் வெற்றிகரமாக சேமிக்கப்பட்டது!',
    submitted: 'படிவம் வெற்றிகரமாக சமர்ப்பிக்கப்பட்டது!',
    deliveryAddressRequired: 'டெலிவரி முகவரி தேவை',
    
    // Reports Screen
    reports: 'அறிக்கைகள்',
    totalReports: 'மொத்த அறிக்கைகள்',
    report: 'அறிக்கை',
    noReports: 'இன்னும் அறிக்கைகள் இல்லை',
    scanQrToCreateReport: 'உங்கள் முதல் அறிக்கையை உருவாக்க QR குறியீட்டை ஸ்கேன் செய்யவும்',
    
    // Menu Screen
    menu: 'மெனு',
    language: 'மொழி',
    theme: 'தீம்',
    darkMode: 'இருண்ட பயன்முறை',
    lightMode: 'ஒளி பயன்முறை',
    logout: 'வெளியேறு',
    logoutConfirmation: 'நீங்கள் நிச்சயமாக வெளியேற விரும்புகிறீர்களா?',
    cancel: 'ரத்து செய்',
    
    // Common
    error: 'பிழை',
    success: 'வெற்றி',
    phoneValidation: 'தொலைபேசி எண் சரியாக 10 இலக்கங்களாக இருக்க வேண்டும்',
    passwordRequired: 'கடவுச்சொல் தேவை',
    invalidCredentials: 'தவறான தொலைபேசி எண் அல்லது கடவுச்சொல்',
    loginError: 'உள்நுழைவு தோல்வியடைந்தது. மீண்டும் முயற்சிக்கவும்.',
    saveError: 'படிவத்தை சேமிக்க முடியவில்லை. மீண்டும் முயற்சிக்கவும்.',
    submitError: 'படிவத்தை சமர்ப்பிக்க முடியவில்லை. மீண்டும் முயற்சிக்கவும்.',
  },
};

export function useTranslation() {
  const [currentLanguage, setCurrentLanguage] = useState<'en' | 'ta'>('en');

  useEffect(() => {
    loadLanguage();
  }, []);

  const loadLanguage = async () => {
    try {
      const savedLanguage = await AsyncStorage.getItem('language');
      if (savedLanguage && (savedLanguage === 'en' || savedLanguage === 'ta')) {
        setCurrentLanguage(savedLanguage);
      }
    } catch (error) {
      console.log('Error loading language:', error);
    }
  };

  const changeLanguage = async (language: 'en' | 'ta') => {
    try {
      await AsyncStorage.setItem('language', language);
      setCurrentLanguage(language);
    } catch (error) {
      console.log('Error saving language:', error);
    }
  };

  const t = (key: string): string => {
    return translations[currentLanguage][key as keyof typeof translations['en']] || key;
  };

  return {
    t,
    currentLanguage,
    changeLanguage,
  };
}