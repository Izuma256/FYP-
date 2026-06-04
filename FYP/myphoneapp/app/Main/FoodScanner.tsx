import { Feather } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { CameraView, useCameraPermissions } from "expo-camera";
import * as ImagePicker from "expo-image-picker";
import { useRouter } from "expo-router";
import React, { useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Dimensions,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { API_URL } from "@/constants/config";

const { width } = Dimensions.get("window");

export default function FoodScanner() {
  const router = useRouter();
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [loggingMeal, setLoggingMeal] = useState(false);
  const [mealLogged, setMealLogged] = useState(false);
  const [isCameraActive, setIsCameraActive] = useState(false);

  const [permission, requestPermission] = useCameraPermissions();
  const cameraRef = useRef<any>(null);

  const pickImage = async () => {
    let response = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 0.8,
    });

    if (!response.canceled && response.assets && response.assets.length > 0) {
      setImageUri(response.assets[0].uri);
      setResult(null);
      setMealLogged(false);
    }
  };

  const takePhoto = async () => {
    // Check if camera permission is granted, request if not
    if (!permission?.granted) {
      const resp = await requestPermission();
      if (!resp.granted) {
        Alert.alert("Permission Required", "Camera access is needed.");
        return;
      }
    }
    setIsCameraActive(true);
  };

  const capturePhoto = async () => {
    if (cameraRef.current) {
      try {
        const photo = await cameraRef.current.takePictureAsync({
          quality: 0.8,
        });
        setImageUri(photo.uri);
        setIsCameraActive(false);
        setResult(null);
        setMealLogged(false);
      } catch (err) {
        Alert.alert("Error", "Failed to take photo.");
      }
    }
  };

  const analyzeFood = async () => {
    // Prevent execution if no image is selected
    if (!imageUri) return;
    setLoading(true);
    try {
      // Retrieve authentication token to securely make the request
      const token = await AsyncStorage.getItem("token");

      // Prepare the image file for upload using FormData
      const formData = new FormData();
      formData.append("image", {
        uri: imageUri,
        name: "food.jpg",
        type: "image/jpeg",
      } as any);

      const response = await fetch(`${API_URL}/scan-food`, {
        method: "POST",
        headers: {
          "Content-Type": "multipart/form-data",
          ...(token ? { Authorization: token } : {}),
        },
        body: formData,
      });

      const data = await response.json();
      if (data.status === "ok") {
        setResult(data.data);
        setMealLogged(false);
      } else {
        Alert.alert("Scan Failed", data.error || "Could not analyze the image.");
      }
    } catch (error) {
      console.error("Food scan request error:", error);
      Alert.alert("Error", "Something went wrong while scanning the food.");
    } finally {
      setLoading(false);
    }
  };

  const logMealToDailyIntake = async () => {
    if (!result) return;

    const token = await AsyncStorage.getItem("token");
    if (!token) {
      Alert.alert("Sign in required", "Please log in to add this meal to your daily intake.");
      return;
    }

    setLoggingMeal(true);
    try {
      const response = await fetch(`${API_URL}/nutrition/log-meal`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: token,
        },
        body: JSON.stringify({
          foodName: result.foodName,
          calories: result.estimatedCalories,
          protein: result.macros?.protein,
          carbs: result.macros?.carbs,
          fats: result.macros?.fats,
        }),
      });

      const text = await response.text();
      let data: { status?: string; error?: string; data?: unknown };
      try {
        data = JSON.parse(text);
      } catch {
        console.error("Log meal non-JSON response:", text.slice(0, 120));
        Alert.alert(
          "Server error",
          response.status === 404
            ? "The log-meal API was not found. Restart the backend server (cd Backend && npm start), then try again."
            : "The server returned an unexpected response. Check that the backend is running."
        );
        return;
      }

      if (response.ok && data.status === "ok") {
        setMealLogged(true);
        router.replace("/Main/Nutrition" as any);
        return;
      }

      Alert.alert(
        "Could not log meal",
        data.error || `Request failed (${response.status}). Please try again.`
      );
    } catch (error) {
      console.error("Log meal error:", error);
      Alert.alert("Error", "Could not connect to the server. Check your network and API URL.");
    } finally {
      setLoggingMeal(false);
    }
  };

  if (isCameraActive) {
    return (
      <View style={styles.cameraContainer}>
        <CameraView style={styles.camera} facing="back" ref={cameraRef}>
          <View style={styles.cameraOverlay}>
            <TouchableOpacity
              style={styles.closeCameraButton}
              onPress={() => setIsCameraActive(false)}
            >
              <Feather name="x" size={30} color="#fff" />
            </TouchableOpacity>
            <TouchableOpacity style={styles.captureButton} onPress={capturePhoto}>
              <View style={styles.captureButtonInner} />
            </TouchableOpacity>
          </View>
        </CameraView>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Feather name="arrow-left" size={28} color="white" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>AI Food Scanner</Text>
        <Text style={styles.headerSubtitle}>Discover nutritional value instantly</Text>
      </View>

      <View style={styles.content}>
        {imageUri ? (
          <View style={styles.imagePreviewContainer}>
            <Image source={{ uri: imageUri }} style={styles.imagePreview} />
            <TouchableOpacity
              style={styles.retakeButton}
              onPress={() => {
                setImageUri(null);
                setResult(null);
                setMealLogged(false);
              }}
            >
              <Text style={styles.retakeText}>Retake / Choose New</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.actionsContainer}>
            <TouchableOpacity style={styles.actionButton} onPress={takePhoto}>
              <Feather name="camera" size={40} color="#0F766E" />
              <Text style={styles.actionText}>Take Photo</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.actionButton} onPress={pickImage}>
              <Feather name="image" size={40} color="#0F766E" />
              <Text style={styles.actionText}>Upload from Gallery</Text>
            </TouchableOpacity>
          </View>
        )}

        {imageUri && !result && !loading && (
          <TouchableOpacity style={styles.analyzeButton} onPress={analyzeFood}>
            <Text style={styles.analyzeText}>Analyze Food</Text>
          </TouchableOpacity>
        )}

        {loading && (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#0F766E" />
            <Text style={styles.loadingText}>Analyzing nutritional content...</Text>
          </View>
        )}

        {result && (
          <View style={styles.resultContainer}>
            <View style={styles.resultHeader}>
              <Text style={styles.foodName}>{result.foodName}</Text>
              <View style={[styles.confidenceBadge, result.confidence === "low" ? styles.lowConfidence : result.confidence === "high" ? styles.highConfidence : styles.medConfidence]}>
                <Text style={styles.confidenceText}>{result.confidence || "Unknown"} confidence</Text>
              </View>
            </View>

            <View style={styles.caloriesBox}>
              <Text style={styles.caloriesValue}>{result.estimatedCalories}</Text>
              <Text style={styles.caloriesLabel}>Kcal</Text>
            </View>

            <View style={styles.macrosContainer}>
              <View style={styles.macroBox}>
                <Text style={styles.macroValue}>{result.macros?.protein || "N/A"}</Text>
                <Text style={styles.macroLabel}>Protein</Text>
              </View>
              <View style={styles.macroBox}>
                <Text style={styles.macroValue}>{result.macros?.carbs || "N/A"}</Text>
                <Text style={styles.macroLabel}>Carbs</Text>
              </View>
              <View style={styles.macroBox}>
                <Text style={styles.macroValue}>{result.macros?.fats || "N/A"}</Text>
                <Text style={styles.macroLabel}>Fats</Text>
              </View>
            </View>

            <View style={styles.recommendationBox}>
              <Text style={styles.recommendationTitle}>Recommendation</Text>
              <Text style={styles.recommendationText}>{result.recommendation}</Text>
            </View>
            
            <Text style={styles.disclaimerText}>
              *Calories and macros are estimated and may not be fully accurate.
            </Text>

            <TouchableOpacity
              style={[styles.logMealButton, mealLogged && styles.logMealButtonDone]}
              onPress={logMealToDailyIntake}
              disabled={loggingMeal || mealLogged}
            >
              {loggingMeal ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.logMealText}>
                  {mealLogged ? "Added — opening nutrition…" : "Add to daily intake"}
                </Text>
              )}
            </TouchableOpacity>
          </View>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F8FAFC" },
  header: {
    backgroundColor: "#0F766E",
    paddingTop: 60,
    paddingBottom: 30,
    paddingHorizontal: 20,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
    alignItems: "center",
  },
  backButton: { position: "absolute", top: 60, left: 20, zIndex: 10 },
  headerTitle: { color: "#fff", fontSize: 28, fontWeight: "800" },
  headerSubtitle: { color: "#fff", fontSize: 16, marginTop: 5, fontWeight: "600", opacity: 0.9 },
  content: { padding: 20, alignItems: "center" },
  actionsContainer: { flexDirection: "row", justifyContent: "space-between", width: "100%", marginTop: 20 },
  actionButton: {
    backgroundColor: "#fff",
    width: "48%",
    padding: 30,
    borderRadius: 20,
    alignItems: "center",
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 10,
    elevation: 5,
  },
  actionText: { marginTop: 15, fontSize: 16, fontWeight: "600", color: "#333", textAlign: "center" },
  imagePreviewContainer: { width: "100%", alignItems: "center", marginBottom: 20 },
  imagePreview: { width: width * 0.9, height: 300, borderRadius: 20, resizeMode: "cover" },
  retakeButton: { marginTop: 15 },
  retakeText: { color: "#0F766E", fontSize: 16, fontWeight: "bold" },
  analyzeButton: {
    backgroundColor: "#0F766E",
    width: "100%",
    paddingVertical: 18,
    borderRadius: 30,
    alignItems: "center",
    marginTop: 10,
    shadowColor: "#0F766E",
    shadowOpacity: 0.4,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 10,
    elevation: 4,
  },
  analyzeText: { color: "#fff", fontSize: 18, fontWeight: "bold" },
  loadingContainer: { alignItems: "center", marginTop: 40 },
  loadingText: { marginTop: 15, fontSize: 16, color: "#666" },
  resultContainer: {
    backgroundColor: "#fff",
    width: "100%",
    borderRadius: 20,
    padding: 20,
    marginTop: 20,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 10,
    elevation: 5,
  },
  resultHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 20 },
  foodName: { fontSize: 24, fontWeight: "bold", color: "#333", flex: 1 },
  confidenceBadge: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 10 },
  highConfidence: { backgroundColor: "#d4edda" },
  medConfidence: { backgroundColor: "#fff3cd" },
  lowConfidence: { backgroundColor: "#f8d7da" },
  confidenceText: { fontSize: 12, fontWeight: "bold", color: "#333", textTransform: "capitalize" },
  caloriesBox: { alignItems: "center", marginBottom: 20 },
  caloriesValue: { fontSize: 48, fontWeight: "800", color: "#0F766E" },
  caloriesLabel: { fontSize: 16, color: "#777", marginTop: -5 },
  macrosContainer: { flexDirection: "row", justifyContent: "space-between", marginBottom: 25 },
  macroBox: { alignItems: "center", backgroundColor: "#f8f9fa", padding: 15, borderRadius: 15, flex: 1, marginHorizontal: 5 },
  macroValue: { fontSize: 18, fontWeight: "bold", color: "#333" },
  macroLabel: { fontSize: 12, color: "#777", marginTop: 5 },
  recommendationBox: { backgroundColor: "#e0f2fe", padding: 15, borderRadius: 15, marginBottom: 15 },
  recommendationTitle: { fontSize: 16, fontWeight: "bold", color: "#0369a1", marginBottom: 5 },
  recommendationText: { fontSize: 14, color: "#333", lineHeight: 20 },
  disclaimerText: { fontSize: 11, color: "#999", textAlign: "center", fontStyle: "italic", marginTop: 5 },
  logMealButton: {
    backgroundColor: "#14B8A6",
    width: "100%",
    paddingVertical: 16,
    borderRadius: 30,
    alignItems: "center",
    marginTop: 20,
    shadowColor: "#14B8A6",
    shadowOpacity: 0.35,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 10,
    elevation: 4,
  },
  logMealButtonDone: {
    backgroundColor: "#0D9488",
    shadowColor: "#0D9488",
  },
  logMealText: { color: "#fff", fontSize: 17, fontWeight: "bold" },
  cameraContainer: { flex: 1, backgroundColor: "#000" },
  camera: { flex: 1 },
  cameraOverlay: { flex: 1, justifyContent: "flex-end", alignItems: "center", paddingBottom: 40 },
  closeCameraButton: { position: "absolute", top: 60, right: 30 },
  captureButton: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: "rgba(255,255,255,0.3)",
    justifyContent: "center",
    alignItems: "center",
  },
  captureButtonInner: { width: 60, height: 60, borderRadius: 30, backgroundColor: "#fff" },
});
