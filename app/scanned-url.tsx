import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  useColorScheme,
  Linking,
  AppState,
  AppStateStatus,
  Modal,
  BackHandler,
  Alert,
  Platform,
} from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import Animated, { FadeInUp, FadeInDown } from "react-native-reanimated";
import { Link as LinkIcon, ArrowLeft, CheckCircle } from "lucide-react-native";
import * as Device from "expo-device";
import * as Location from "expo-location";
import { BASE_URL } from "../api/api";

export default function ScannedUrlScreen() {
  const colorScheme = useColorScheme();
  const { scannedData, scanType } = useLocalSearchParams();
  const [hasOpenedUrl, setHasOpenedUrl] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [orderId, setOrderId] = useState<string | null>(null);
  const [location, setLocation] = useState<string>("");
  const [deviceInfo, setDeviceInfo] = useState<any>(null);

  const isDark = colorScheme === "dark";

  // Extract orderId from URL when component mounts
  useEffect(() => {
    const extractOrderId = () => {
      try {
        if (!scannedData) return null;

        const urlString = String(scannedData);
        const url = new URL(urlString);

        // Try different possible query parameter names
        const orderId =
          url.searchParams.get("orderId") ||
          url.searchParams.get("order_id") ||
          url.searchParams.get("id") ||
          url.searchParams.get("order");

        if (orderId) {
          return orderId;
        }

        // If not found in query params, try to extract from path
        const pathParts = url.pathname.split("/");
        for (const part of pathParts) {
          if (part && !isNaN(Number(part)) && part.length > 3) {
            return part;
          }
        }

        // Last resort: try to find any number in the URL
        const match = urlString.match(/(\d+)/);
        return match ? match[0] : null;
      } catch (err) {
        console.log("URL parse error:", err);

        // Fallback: try to extract any number from the scanned data
        try {
          const match = String(scannedData).match(/(\d+)/);
          return match ? match[0] : null;
        } catch (e) {
          return null;
        }
      }
    };

    const id = extractOrderId();
    setOrderId(id);

    // Get device info and location
    getLocationAndDeviceInfo();
  }, [scannedData]);

  const getLocationAndDeviceInfo = async () => {
    try {
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status === "granted") {
        let loc = await Location.getCurrentPositionAsync({});
        setLocation(`${loc.coords.latitude}, ${loc.coords.longitude}`);
      }
      setDeviceInfo({ modelName: Device.modelName });
    } catch (error) {
      console.log("Error getting location/device info:", error);
    }
  };

  // Handle app state changes to detect when user returns from browser
  useEffect(() => {
    const subscription = AppState.addEventListener(
      "change",
      handleAppStateChange
    );
    return () => {
      subscription.remove();
    };
  }, [hasOpenedUrl]);

  const handleAppStateChange = (nextAppState: AppStateStatus) => {
    if (nextAppState === "active" && hasOpenedUrl) {
      setShowSuccessModal(true);
      setHasOpenedUrl(false);
    }
  };

  // const handleUrlPress = async () => {
  //   console.log('clicked-device');

  //   if (typeof scannedData === 'string' && scannedData.startsWith('http')) {
  //     setHasOpenedUrl(true);

  //     // Make API call before opening the URL
  //     const apiSuccess = await makeApiCall();

  //     if (apiSuccess) {
  //       // Open the URL only if API call was successful
  //       await Linking.openURL(scannedData);
  //     } else {
  //       setHasOpenedUrl(false);
  //       Alert.alert('Error', 'Failed to log the action. Please try again.');
  //     }
  //   }
  // };

  // const makeApiCall = async () => {
  //   try {
  //     // Convert orderId to number if possible, otherwise keep as string
  //     let orderIdValue = null;
  //     if (orderId) {
  //       orderIdValue = isNaN(Number(orderId)) ? orderId : Number(orderId);
  //     }

  //     const payload = {
  //       device_id: Device.modelName || 'Unknown Device',
  //       order: orderIdValue,
  //       timestamp: new Date().toISOString(),
  //       location: location || 'Unknown',
  //       platform: Platform.OS,
  //     };

  //     console.log('Making API call with payload:', payload);

  //     const response = await fetch(`${BASE_URL}/scanlogs/`, {
  //       method: 'POST',
  //       headers: {
  //         'Content-Type': 'application/json',
  //       },
  //       body: JSON.stringify(payload),
  //     });

  //     if (response.ok) {
  //       console.log('API call successful');
  //       return true;
  //     } else {
  //       const errorData = await response.json().catch(() => ({}));
  //       console.log('API call failed with status:', response.status, 'data:', errorData);
  //       return false;
  //     }
  //   } catch (error) {
  //     console.log('API call error:', error);
  //     return false;
  //   }
  // };

  // const handleUrlPress = async () => {
  //   console.log("🔗 handleUrlPress called");
  //   console.log("📱 scannedData:", scannedData);
  //   console.log("📱 scannedData type:", typeof scannedData);
  //   console.log("📊 hasOpenedUrl (before):", hasOpenedUrl);

  //   try {
  //     const mobResponse = await fetch(
  //       "https://reiosglobal.com/spn_v1/devices/"
  //     );
  //     const data = await mobResponse.json();
  //     console.log("----------------------", data.device_id);
  //   } catch (error) {
  //     console.error("Error fetching data:", error);
  //   }

  //   if (
  //     scannedData &&
  //     typeof scannedData === "string" &&
  //     scannedData.trim().length > 0
  //   ) {
  //     const trimmedData = scannedData.trim();

  //     // Check if it's a valid URL
  //     const isUrl =
  //       trimmedData.startsWith("http://") || trimmedData.startsWith("https://");

  //     console.log("📱 Trimmed data:", trimmedData);
  //     console.log("🌐 Is valid URL:", isUrl);

  //     if (isUrl) {
  //       console.log("✅ Valid URL detected, proceeding with API call");
  //       setHasOpenedUrl(true);

  //       // Make API call before opening the URL
  //       console.log("📡 Making API call...");
  //       const apiSuccess = await makeApiCall();
  //       console.log("📡 API call result:", apiSuccess ? "SUCCESS" : "FAILED");

  //       if (apiSuccess) {
  //         // Open the URL only if API call was successful
  //         console.log("🌐 Opening URL:", trimmedData);
  //         try {
  //           const canOpen = await Linking.canOpenURL(trimmedData);
  //           console.log("🔗 Can open URL:", canOpen);

  //           if (canOpen) {
  //             await Linking.openURL(trimmedData);
  //             console.log("✅ URL opened successfully");
  //           } else {
  //             console.log("❌ Cannot open URL - no app available");
  //             Alert.alert(
  //               "Error",
  //               "Cannot open this URL. No app available to handle it."
  //             );
  //             setHasOpenedUrl(false);
  //           }
  //         } catch (urlError) {
  //           console.log("❌ Failed to open URL:", urlError);
  //           setHasOpenedUrl(false);
  //           Alert.alert("Error", "Failed to open the URL. Please try again.");
  //         }
  //       } else {
  //         console.log("❌ API call failed, not opening URL");
  //         setHasOpenedUrl(false);
  //         Alert.alert("Error", "Failed to log the action. Please try again.");
  //       }
  //     } else {
  //       // If it's not a URL but contains order information, handle it differently
  //       console.log(
  //         "📄 Text data detected (not URL), checking for order information"
  //       );

  //       // Extract order number from text like "Order: 30"
  //       const orderMatch =
  //         trimmedData.match(/Order:\s*(\d+)/i) || trimmedData.match(/(\d+)/);
  //       const orderNumber = orderMatch ? orderMatch[1] : null;

  //       console.log("🔍 Extracted order number:", orderNumber);

  //       if (orderNumber) {
  //         // Construct a proper URL based on your application
  //         const constructedUrl = `${BASE_URL}/orders/${orderNumber}/details/`;
  //         console.log("🔗 Constructed URL:", constructedUrl);

  //         setHasOpenedUrl(true);

  //         // Make API call
  //         console.log("📡 Making API call...");
  //         const apiSuccess = await makeApiCall();
  //         console.log("📡 API call result:", apiSuccess ? "SUCCESS" : "FAILED");

  //         if (apiSuccess) {
  //           // Show success message instead of trying to open a non-URL
  //           console.log("✅ Order scanned successfully");
  //           Alert.alert(
  //             "Scan Successful",
  //             `Order #${orderNumber} has been logged successfully!`,
  //             [{ text: "OK", onPress: () => console.log("OK pressed") }]
  //           );
  //         } else {
  //           console.log("❌ API call failed");
  //           setHasOpenedUrl(false);
  //           Alert.alert("Error", "Failed to log the order. Please try again.");
  //         }
  //       } else {
  //         console.log("❌ No order number found in scanned data");
  //         Alert.alert(
  //           "Invalid Data",
  //           `Scanned: "${trimmedData}"\n\nThis doesn't contain a valid order number. Please scan a valid order QR code.`
  //         );
  //       }
  //     }
  //   } else {
  //     console.log("❌ Invalid scannedData");
  //     Alert.alert("Error", "No valid data found. Please scan a valid QR code.");
  //   }

  //   console.log("🔚 handleUrlPress completed");
  // };

  const makeApiCall = async () => {
    console.log("🛜 makeApiCall started");

    try {
      // Convert orderId to number if possible, otherwise keep as string
      let orderIdValue = null;
      console.log("📦 orderId (raw):", orderId);
      console.log("📦 orderId (type):", typeof orderId);

      if (orderId) {
        const orderIdNumber = Number(orderId);
        orderIdValue = isNaN(orderIdNumber) ? orderId : orderIdNumber;
        console.log("📦 orderId (processed):", orderIdValue);
        console.log("📦 orderId (processed type):", typeof orderIdValue);
      } else {
        console.log("📦 orderId is null/undefined");
      }

      const payload = {
        device_id: Device.modelName || "Unknown Device",
        order: orderIdValue,
        timestamp: new Date().toISOString(),
        location: location || "Unknown",
        platform: Platform.OS,
      };

      console.log("📤 API Payload:", JSON.stringify(payload, null, 2));
      console.log("🌐 BASE_URL:", BASE_URL);
      console.log("🔗 Full URL:", `${BASE_URL}/scanlogs/`);

      const response = await fetch(`${BASE_URL}/scanlogs/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      console.log("📥 API Response Status:", response.status);
      console.log("📥 API Response OK:", response.ok);

      if (response.ok) {
        const responseData = await response
          .json()
          .catch(() => ({ message: "No response body" }));
        console.log("✅ API call successful - Response data:", responseData);
        return true;
      } else {
        const errorData = await response.json().catch(() => ({
          error: "Failed to parse error response",
          status: response.status,
          statusText: response.statusText,
        }));
        console.log("❌ API call failed with status:", response.status);
        console.log("❌ Error response data:", errorData);
        return false;
      }
    } catch (error) {
      console.log("💥 API call error:", error);
      return false;
    }
  };

  const handleUrlPress = async () => {
    console.log("🔗 handleUrlPress called");
    console.log("📱 scannedData:", scannedData);
    console.log("📱 scannedData type:", typeof scannedData);
    console.log("📊 hasOpenedUrl (before):", hasOpenedUrl);

    try {
      // Fetch device info from the API
      const mobResponse = await fetch(
        "https://reiosglobal.com/spn_v1/devices/"
      );
      const data = await mobResponse.json();

      // Assuming the response is an array, check each device in the array
      let isAuthenticated = false;

      // Assuming you have the device_id stored in your app, like this:
      const storedDeviceId = Device.modelName; // Replace with your actual device ID variable
      console.log("📱 Stored Device ID:", storedDeviceId);

      // Loop through the array of devices and check if any match the criteria
      for (let device of data) {
        console.log("Checking device:", device.device_id, device.device_state);

        // If device_id matches and device_state is 'enable'
        if (
          device.device_id === storedDeviceId &&
          device.device_state === "enable"
        ) {
          console.log("✅ Device is authenticated");
          isAuthenticated = true;
          break; // Exit the loop if we find a match
        }
      }

      // If no authenticated device is found, show an error
      if (!isAuthenticated) {
        console.log(
          "❌ No authenticated device found. User is not authenticated."
        );
        Alert.alert(
          "Authentication Failed",
          "The scan failed. You are not an authenticated user."
        );
        return; // Exit early, no further processing
      }
    } catch (error) {
      console.error("Error fetching device data:", error);
      Alert.alert("Error", "Failed to fetch device data. Please try again.");
      return; // Exit early if there's an error fetching device data
    }

    if (
      scannedData &&
      typeof scannedData === "string" &&
      scannedData.trim().length > 0
    ) {
      const trimmedData = scannedData.trim();

      // Check if it's a valid URL
      const isUrl =
        trimmedData.startsWith("http://") || trimmedData.startsWith("https://");

      console.log("📱 Trimmed data:", trimmedData);
      console.log("🌐 Is valid URL:", isUrl);

      if (isUrl) {
        console.log("✅ Valid URL detected, proceeding with API call");
        setHasOpenedUrl(true);

        // Make API call before opening the URL
        console.log("📡 Making API call...");
        const apiSuccess = await makeApiCall();
        console.log("📡 API call result:", apiSuccess ? "SUCCESS" : "FAILED");

        if (apiSuccess) {
          // Open the URL only if API call was successful
          console.log("🌐 Opening URL:", trimmedData);
          try {
            const canOpen = await Linking.canOpenURL(trimmedData);
            console.log("🔗 Can open URL:", canOpen);

            if (canOpen) {
              await Linking.openURL(trimmedData);
              console.log("✅ URL opened successfully");
            } else {
              console.log("❌ Cannot open URL - no app available");
              Alert.alert(
                "Error",
                "Cannot open this URL. No app available to handle it."
              );
              setHasOpenedUrl(false);
            }
          } catch (urlError) {
            console.log("❌ Failed to open URL:", urlError);
            setHasOpenedUrl(false);
            Alert.alert("Error", "Failed to open the URL. Please try again.");
          }
        } else {
          console.log("❌ API call failed, not opening URL");
          setHasOpenedUrl(false);
          Alert.alert("Error", "Failed to log the action. Please try again.");
        }
      } else {
        // If it's not a URL but contains order information, handle it differently
        console.log(
          "📄 Text data detected (not URL), checking for order information"
        );

        // Extract order number from text like "Order: 30"
        const orderMatch =
          trimmedData.match(/Order:\s*(\d+)/i) || trimmedData.match(/(\d+)/);
        const orderNumber = orderMatch ? orderMatch[1] : null;

        console.log("🔍 Extracted order number:", orderNumber);

        if (orderNumber) {
          // Construct a proper URL based on your application
          const constructedUrl = `${BASE_URL}/orders/${orderNumber}/details/`;
          console.log("🔗 Constructed URL:", constructedUrl);

          setHasOpenedUrl(true);

          // Make API call
          console.log("📡 Making API call...");
          const apiSuccess = await makeApiCall();
          console.log("📡 API call result:", apiSuccess ? "SUCCESS" : "FAILED");

          if (apiSuccess) {
            // Show success message instead of trying to open a non-URL
            console.log("✅ Order scanned successfully");
            Alert.alert(
              "Scan Successful",
              `Order #${orderNumber} has been logged successfully!`,
              // `${order}`,
              [{ text: "OK", onPress: () => console.log("OK pressed") }]
            );
          } else {
            console.log("❌ API call failed");
            setHasOpenedUrl(false);
            Alert.alert(
              "Error",
              "Failed to log the order. You already got the Order."
            );
          }
        } else {
          console.log("❌ No order number found in scanned data");
          Alert.alert(
            "Invalid Data",
            `Scanned: "${trimmedData}"\n\nThis doesn't contain a valid order number. Please scan a valid order QR code.`
          );
        }
      }
    } else {
      console.log("❌ Invalid scannedData");
      Alert.alert("Error", "No valid data found. Please scan a valid QR code.");
    }

    console.log("🔚 handleUrlPress completed");
  };

  // Alternative: If you want to handle both URL and order number scanning separately
  const handleOrderScan = async (scannedText: string) => {
    console.log("🔍 Handling order scan:", scannedText);

    // Extract order number from various formats
    const orderNumber = extractOrderNumber(scannedText);

    if (orderNumber) {
      console.log("✅ Order number extracted:", orderNumber);

      // Update orderId state if needed
      // setOrderId(orderNumber.toString());

      // Make API call
      const apiSuccess = await makeApiCall();

      if (apiSuccess) {
        Alert.alert("Success", `Order #${orderNumber} scanned successfully!`);
        return true;
      } else {
        Alert.alert(
          "Error",
          "Failed to log the scan. You Already Placed the Order."
        );
        return false;
      }
    } else {
      Alert.alert(
        "Invalid Scan",
        "No valid order number found in the scanned data."
      );
      return false;
    }
  };

  const extractOrderNumber = (text: string): string | null => {
    // Try different patterns to extract order number
    const patterns = [
      /Order:\s*(\d+)/i, // "Order: 30"
      /Order\s*#?\s*(\d+)/i, // "Order #30" or "Order 30"
      /(\d+)/, // Just a number "30"
    ];

    for (const pattern of patterns) {
      const match = text.match(pattern);
      if (match && match[1]) {
        return match[1];
      }
    }

    return null;
  };

  // Updated main function that handles both cases
  const handleUrlPressImproved = async () => {
    console.log("🔗 handleUrlPressImproved called");
    console.log("📱 scannedData:", scannedData);

    if (!scannedData || typeof scannedData !== "string") {
      Alert.alert("Error", "Invalid scan data");
      return;
    }

    const trimmedData = scannedData.trim();

    if (
      trimmedData.startsWith("http://") ||
      trimmedData.startsWith("https://")
    ) {
      // Handle URL case
      await handleUrlPress();
    } else {
      // Handle order number case
      await handleOrderScan(trimmedData);
    }
  };

  // Additional debug function to check initial state
  const debugInitialState = () => {
    console.log("🔍 DEBUG INITIAL STATE:");
    console.log("🔍 scannedData:", scannedData);
    console.log("🔍 orderId:", orderId);
    console.log("🔍 location:", location);
    console.log("🔍 hasOpenedUrl:", hasOpenedUrl);
    console.log("🔍 BASE_URL:", BASE_URL);
    console.log("🔍 Device.modelName:", Device.modelName);
    console.log("🔍 Platform.OS:", Platform.OS);
  };

  // Call this when component mounts or when you need to debug initial state
  // debugInitialState();

  const handleModalClose = () => {
    setShowSuccessModal(false);
    BackHandler.exitApp();
  };

  const goBack = () => {
    router.back();
  };

  return (
    <>
      <ScrollView
        style={[
          styles.container,
          { backgroundColor: isDark ? "#000" : "#fff" },
        ]}
      >
        <Animated.View
          entering={FadeInUp.delay(200).duration(800)}
          style={styles.header}
        >
          <TouchableOpacity onPress={goBack} style={styles.backButton}>
            <ArrowLeft size={24} color={isDark ? "#fff" : "#000"} />
          </TouchableOpacity>
        </Animated.View>

        <Animated.View
          entering={FadeInDown.delay(400).duration(800)}
          style={styles.contentContainer}
        >
          <View style={styles.fieldContainer}>
            <View style={styles.labelContainer}>
              <LinkIcon size={20} color="#007AFF" />
              <Text style={[styles.label, { color: isDark ? "#fff" : "#000" }]}>
                CLICK HERE 👇
              </Text>
            </View>

            <TouchableOpacity
              style={[
                styles.urlContainer,
                {
                  backgroundColor: isDark ? "#1C1C1E" : "#F2F2F7",
                  borderColor: isDark ? "#38383A" : "#E5E5EA",
                },
              ]}
              onPress={handleUrlPress}
            >
              <Text
                style={[
                  styles.urlText,
                  { color: "#007AFF", textAlign: "center" },
                ]}
              >
                Click Me
              </Text>
            </TouchableOpacity>

            {orderId && (
              <Text
                style={[styles.infoText, { color: isDark ? "#BBB" : "#666" }]}
              >
                Order ID: {orderId}
              </Text>
            )}
          </View>
        </Animated.View>
      </ScrollView>

      {/* Success Modal */}
      <Modal
        animationType="fade"
        transparent={true}
        visible={showSuccessModal}
        onRequestClose={handleModalClose}
      >
        <View style={styles.modalContainer}>
          <View
            style={[
              styles.modalContent,
              { backgroundColor: isDark ? "#1C1C1E" : "#FFF" },
            ]}
          >
            <CheckCircle size={64} color="#34C759" style={styles.successIcon} />
            <Text
              style={[styles.modalTitle, { color: isDark ? "#FFF" : "#000" }]}
            >
              Order Delivered Successfully!
            </Text>
            <Text
              style={[styles.modalText, { color: isDark ? "#BBB" : "#666" }]}
            >
              Your order has been processed and delivered successfully.
            </Text>
            {orderId && (
              <Text
                style={[
                  styles.orderIdText,
                  { color: isDark ? "#BBB" : "#666" },
                ]}
              >
                Order ID: {orderId}
              </Text>
            )}
            <TouchableOpacity
              style={styles.modalButton}
              onPress={handleModalClose}
            >
              <Text style={styles.modalButtonText}>OK</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingHorizontal: 20 },
  header: {
    paddingTop: 60,
    paddingBottom: 20,
    flexDirection: "row",
    alignItems: "center",
  },
  backButton: { marginRight: 16 },
  title: { fontSize: 24, fontWeight: "bold" },
  contentContainer: { paddingBottom: 40 },
  fieldContainer: { marginBottom: 30 },
  labelContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
  label: { fontSize: 16, fontWeight: "600", marginLeft: 8 },
  urlContainer: {
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 10,
  },
  urlText: { fontSize: 16, fontWeight: "600" },
  infoText: { fontSize: 14, textAlign: "center" },
  // Modal styles
  modalContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    padding: 20,
  },
  modalContent: {
    borderRadius: 20,
    padding: 24,
    alignItems: "center",
    width: "100%",
    maxWidth: 340,
  },
  successIcon: {
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 12,
  },
  modalText: {
    fontSize: 16,
    textAlign: "center",
    marginBottom: 8,
  },
  orderIdText: {
    fontSize: 14,
    textAlign: "center",
    marginBottom: 20,
    fontWeight: "500",
  },
  modalButton: {
    backgroundColor: "#007AFF",
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 12,
    width: "100%",
    alignItems: "center",
  },
  modalButtonText: {
    color: "white",
    fontSize: 16,
    fontWeight: "600",
  },
});
