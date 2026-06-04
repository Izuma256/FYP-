import { API_URL } from "@/constants/config";
import { Feather } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";
import { useRouter, Link } from "expo-router";
import { Dumbbell, Heart, Leaf, MessageCircle } from "lucide-react-native";
import React, { useEffect, useState } from "react";
import {
  Dimensions,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

const { width } = Dimensions.get("window");

export default function HomePage() {
  const router = useRouter();
  const [userName, setUserName] = useState("User");

  useEffect(() => {
    const fetchName = async () => {
      try {
        const token = await AsyncStorage.getItem("token");
        if (token) {
          const res = await axios.get(`${API_URL}/userdata`, {
            headers: { Authorization: token }
          });

          if (res.data.status === "ok" && res.data.data?.name) {
            setUserName(res.data.data.name);
          }
        }
      } catch (error) {
        console.error("Failed to fetch userdata:", error);
      }
    };
    fetchName();
  }, []);

  
  const goToWorkout = () => {
    router.push("/Main/Workout");
  };

  return (
    <View style={{ flex: 1 }}>
      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Hero Section */}
      <View style={styles.hero}>
        {/* Top Header Row for Profile */}
        <View style={{ width: '100%', alignItems: 'flex-end', paddingHorizontal: 10, marginTop: 10 }}>
          <TouchableOpacity 
             style={{ 
              flexDirection: 'row', 
              alignItems: "center", 
              backgroundColor: "rgba(255, 255, 255, 0.25)", 
              paddingVertical: 8, 
              paddingHorizontal: 16, 
              borderRadius: 30, 
              borderWidth: 1,
              borderColor: "rgba(255, 255, 255, 0.5)",
              shadowColor: "#000",
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: 0.1,
              shadowRadius: 4,
              elevation: 3
            }}
            onPress={() => router.push("/Main/Profile" as any)}
          >
            <Feather name="user" size={18} color="#fff" />
            <Text style={{ color: "#fff", fontSize: 14, fontWeight: "700", marginLeft: 6 }}>Profile</Text>
          </TouchableOpacity>
        </View>

        {/* Welcome Text Section */}
        <View style={{ marginTop: 10, alignItems: 'center' }}>
          <Text style={styles.heroTitle}>Welcome, {userName}!</Text>
        </View>
        <Text style={styles.heroSubtitle}>
          Your personal fitness & wellbeing guide
        </Text>
        <Image
          source={{ uri: "https://images.unsplash.com/photo-1518611012118-696072aa579a?q=80&w=1000&auto=format&fit=crop" }}
          style={styles.heroImage}
          resizeMode="contain"
        />
      </View>

      {/* Sections */}
      <View style={styles.sectionsContainer}>
        {/* Workouts Section */}
        <View style={styles.section}>
          <Dumbbell size={50} color="#0F766E" />
          <Text style={styles.sectionTitle}>Personalized Workouts</Text>
          <Text style={styles.sectionDesc}>
            Tailored exercises based on your height, weight, and age for maximum
            results.
          </Text>
          <TouchableOpacity
            style={styles.sectionButton}
            onPress={goToWorkout}
          >
            <Text style={styles.buttonText}>Preview Workout</Text>
          </TouchableOpacity>
        </View>

        {/* Nutrition Section */}
        <View style={styles.section}>
          <Leaf size={50} color="#0F766E" />
          <Text style={styles.sectionTitle}>Smart Nutrition Plans</Text>
          <Text style={styles.sectionDesc}>
            AI-powered diet suggestions to match your fitness goals.
          </Text>
          <TouchableOpacity
            style={styles.sectionButton}
            onPress={() => (router.push as any)("/Main/Nutrition")}
          >
            <Text style={styles.buttonText}>View Nutrition</Text>
          </TouchableOpacity>
        </View>

        {/* Mindfulness Section */}
        <View style={styles.section}>
          <Heart size={50} color="#0F766E" />
          <Text style={styles.sectionTitle}>Mindfulness & Stretching</Text>
          <Text style={styles.sectionDesc}>
            Reduce stress, relieve pain, and improve flexibility with guided
            routines.
          </Text>
          <TouchableOpacity
            style={styles.sectionButton}
            onPress={() => router.push("/Main/Mindfulness")}
          >
            <Text style={styles.buttonText}>Start Mindfulness</Text>
          </TouchableOpacity>
        </View>
      </View>

    </ScrollView>

      {/* Floating Chatbot Button */}
      <TouchableOpacity style={[styles.chatbotFab, { zIndex: 100 }]} onPress={() => (router.push as any)("/Main/Chatbot")}>
        <MessageCircle size={28} color="#fff" />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8FAFC",
  },
  hero: {
    alignItems: "center",
    paddingVertical: 40,
    paddingHorizontal: 20,
    backgroundColor: "#0F766E",
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
  },
  heroTitle: {
    color: "#fff",
    fontSize: 28,
    fontWeight: "bold",
    textAlign: "center",
  },
  heroSubtitle: {
    color: "#fff",
    fontSize: 16,
    marginTop: 8,
    textAlign: "center",
  },
  heroImage: {
    width: width * 0.8,
    height: 200,
    marginTop: 20,
  },
  sectionsContainer: {
    marginTop: 30,
    alignItems: "center",
  },
  section: {
    backgroundColor: "#fff",
    width: width * 0.85,
    borderRadius: 20,
    padding: 20,
    marginBottom: 25,
    alignItems: "center",
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 5 },
    shadowRadius: 10,
    elevation: 5,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "bold",
    marginTop: 15,
    color: "#333",
    textAlign: "center",
  },
  sectionDesc: {
    fontSize: 14,
    color: "#666",
    marginTop: 10,
    textAlign: "center",
  },
  sectionButton: {
    backgroundColor: "#0F766E",
    paddingVertical: 12,
    paddingHorizontal: 25,
    borderRadius: 15,
    marginTop: 15,
  },
  buttonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
  ctaContainer: {
    marginBottom: 40,
    alignItems: "center",
  },
  ctaButton: {
    backgroundColor: "#115E59",
    paddingVertical: 15,
    paddingHorizontal: 60,
    borderRadius: 25,
    shadowColor: "#000",
    shadowOpacity: 0.2,
    shadowOffset: { width: 0, height: 5 },
    shadowRadius: 10,
    elevation: 5,
  },
  ctaText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
  },
  chatbotFab: {
    position: "absolute",
    bottom: 25,
    right: 25,
    backgroundColor: "#0F766E",
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOpacity: 0.3,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 5,
    elevation: 8,
  },
});
