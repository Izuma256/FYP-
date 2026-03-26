import { useRouter } from "expo-router";
import { Dumbbell, Heart, Leaf } from "lucide-react-native";
import React from "react";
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

  // 🔁 Reusable navigation function (Expo Router)
  const goToWorkout = () => {
    router.push("/Main/Workout");
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Hero Section */}
      <View style={styles.hero}>
        <Text style={styles.heroTitle}>Welcome to HealthyMind</Text>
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
          <Dumbbell size={50} color="#0fe53a" />
          <Text style={styles.sectionTitle}>Personalized Workouts</Text>
          <Text style={styles.sectionDesc}>
            Tailored exercises based on your height, weight, and age for maximum
            results.
          </Text>
          <TouchableOpacity
            style={styles.sectionButton}
            onPress={goToWorkout}
          >
            <Text style={styles.buttonText}>Start Workout</Text>
          </TouchableOpacity>
        </View>

        {/* Nutrition Section */}
        <View style={styles.section}>
          <Leaf size={50} color="#0fe53a" />
          <Text style={styles.sectionTitle}>Smart Nutrition Plans</Text>
          <Text style={styles.sectionDesc}>
            AI-powered diet suggestions to match your fitness goals.
          </Text>
          <TouchableOpacity
            style={styles.sectionButton}
            onPress={() => router.push("/Main/Nutrition")}
          >
            <Text style={styles.buttonText}>View Nutrition</Text>
          </TouchableOpacity>
        </View>

        {/* Mindfulness Section */}
        <View style={styles.section}>
          <Heart size={50} color="#0fe53a" />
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

      {/* CTA Button */}
      <View style={styles.ctaContainer}>
        <TouchableOpacity style={styles.ctaButton} onPress={goToWorkout}>
          <Text style={styles.ctaText}>Get Started</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  hero: {
    alignItems: "center",
    paddingVertical: 40,
    paddingHorizontal: 20,
    backgroundColor: "#0fe53a",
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
    backgroundColor: "#0fe53a",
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
    backgroundColor: "#07c230",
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
});
