import { Feather } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useNavigation } from "@react-navigation/native";
import axios from "axios";
import { Clock, Info } from "lucide-react-native";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Dimensions,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

const { width } = Dimensions.get("window");

export default function WorkoutPage() {
  const navigation = useNavigation();
  const [exercises, setExercises] = useState<any[]>([]);
  const [userProfile, setUserProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPersonalizedWorkout();
  }, []);

  const fetchPersonalizedWorkout = async () => {
    try {
      const token = await AsyncStorage.getItem("token");

      // Fetch the workout assigned to the user based on their onboarding outcomes
      // NOTE: Make sure your backend exposes this /user/workouts endpoint!
      const response = await axios.get(`$mongodb+srv://Izuma:admin@healthymind.y0u6smr.mongodb.net//user/workouts`, {
        headers: { Authorization: token ?? "" }
      });

      if (response.data?.workouts) {
        setExercises(response.data.workouts);
      }
      if (response.data?.user) {
        setUserProfile(response.data.user);
      }
    } catch (error) {
      console.error("Error fetching personalized workouts:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <View style={[styles.container, styles.centerItems]}>
        <ActivityIndicator size="large" color="#0fe53a" />
        <Text style={{ marginTop: 10, color: "#666" }}>Loading your personalized workout...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={{ position: "absolute", top: 60, left: 20, zIndex: 10 }}>
          <Feather name="arrow-left" size={28} color="white" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>
          {userProfile?.goal ? `${userProfile.goal.charAt(0).toUpperCase() + userProfile.goal.slice(1)} Circuit` : 'Full Body Circuit'}
        </Text>
        <Text style={styles.headerSubtitle}>
          {userProfile?.activityLevel ? `Day 1 • ${userProfile.activityLevel.charAt(0).toUpperCase() + userProfile.activityLevel.slice(1)} Intensity` : 'Day 1 • Beginner Intensity'}
        </Text>
      </View>


      {/* Exercises List */}
      <View style={styles.listContainer}>
        {exercises.length === 0 ? (
          <View style={styles.centerItems}>
            <Text style={{ marginTop: 20, color: "#666", fontSize: 16 }}>No workouts found for your profile.</Text>
          </View>
        ) : (
          exercises.map((item) => (
            <View key={item.id} style={styles.card}>
              {/* Image */}
              <Image source={{ uri: item.image }} style={styles.image} />

              {/* Content */}
              <View style={styles.cardContent}>
                <Text style={styles.exerciseName}>{item.name}</Text>

                <View style={styles.metaContainer}>
                  <View style={styles.badge}>
                    <Text style={styles.badgeText}>{item.sets} • {item.reps}</Text>
                  </View>
                  <View style={[styles.badge, styles.restBadge]}>
                    <Clock size={14} color="#555" style={{ marginRight: 4 }} />
                    <Text style={styles.badgeText}>{item.rest}</Text>
                  </View>
                </View>

                <View style={styles.instructionContainer}>
                  <Info size={16} color="#0fe53a" style={{ marginTop: 2, marginRight: 6 }} />
                  <Text style={styles.instructions}>{item.instructions}</Text>
                </View>
              </View>
            </View>
          ))
        )}
      </View>

      {/* Back Button */}
      <TouchableOpacity
        style={styles.backButton}
        onPress={() => navigation.goBack()}
      >
        <Text style={styles.backText}>Complete Workout</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8f9fa",
  },
  centerItems: {
    justifyContent: "center",
    alignItems: "center",
  },
  header: {
    backgroundColor: "#0fe53a",
    paddingTop: 60,
    paddingBottom: 30,
    paddingHorizontal: 20,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
    alignItems: "center",
  },
  headerTitle: {
    color: "#fff",
    fontSize: 28,
    fontWeight: "800",
  },
  headerSubtitle: {
    color: "#e6ffea",
    fontSize: 16,
    marginTop: 5,
    fontWeight: "600",
  },
  listContainer: {
    padding: 20,
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: 20,
    marginBottom: 25,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 10,
    elevation: 5,
  },
  image: {
    width: "100%",
    height: 200,
    resizeMode: "cover",
  },
  cardContent: {
    padding: 20,
  },
  exerciseName: {
    fontSize: 22,
    fontWeight: "700",
    color: "#333",
    marginBottom: 10,
  },
  metaContainer: {
    flexDirection: "row",
    marginBottom: 15,
  },
  badge: {
    backgroundColor: "#f0f0f0",
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 8,
    marginRight: 10,
    flexDirection: "row",
    alignItems: "center",
  },
  restBadge: {
    backgroundColor: "#fff0f0",
  },
  badgeText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#444",
  },
  instructionContainer: {
    flexDirection: "row",
    backgroundColor: "#f9f9f9",
    padding: 12,
    borderRadius: 12,
  },
  instructions: {
    flex: 1,
    fontSize: 14,
    lineHeight: 22,
    color: "#666",
  },
  backButton: {
    backgroundColor: "#0fe53a",
    marginHorizontal: 40,
    marginBottom: 40,
    paddingVertical: 18,
    borderRadius: 30,
    alignItems: "center",
    shadowColor: "#420475",
    shadowOpacity: 0.3,
    shadowOffset: { width: 0, height: 5 },
    shadowRadius: 10,
  },
  backText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
  },
});
