import { Select } from "@/components/ui/Select";
import { Feather } from "@expo/vector-icons";
import { API_URL } from "@/constants/config";
import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";
import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  ScrollView
} from "react-native";

type Step3Params = {
  age: string;
  gender: string;
  height: string;
  weight: string;
};

export default function Step3() {
  const params = useLocalSearchParams<Step3Params>();
  const [goal, setGoal] = useState<string>("");
  const [activityLevel, setActivityLevel] = useState<string>("");

  const calculateCalories = (): number | null => {
    if (!params.age || !params.height || !params.weight || !activityLevel) return null;
    const a = Number(params.age);
    const h = Number(params.height);
    const w = Number(params.weight);

    let bmr = 10 * w + 6.25 * h - 5 * a + 5;

    let multiplier = 1.2;
    if (activityLevel === "intermediate") multiplier = 1.55;
    if (activityLevel === "advanced") multiplier = 1.725;

    return Math.round(bmr * multiplier);
  };

  const submitOnboarding = async () => {
    if (!goal || !activityLevel) {
      alert("Please select a goal and activity level.");
      return;
    }

    console.log("Finish Setup button pressed");
    try {
      const token = await AsyncStorage.getItem("token");
      console.log("Token retrieved:", token ? "Yes" : "No");

      const payload = {
        age: params.age,
        gender: params.gender,
        height: params.height,
        weight: params.weight,
        goal,
        activityLevel
      };

      console.log("Sending payload:", payload);

      await axios.post(
        `${API_URL}/user/onboarding`,
        payload,
        { headers: { Authorization: token ?? "" } }
      );

      console.log("API call successful, redirecting...");
      router.replace("/Main/home");
    } catch (error) {
      console.error("Onboarding Error:", error);
      alert("Failed to save details, but redirecting to home anyway.");
      router.replace("/Main/home");
    }
  };

  return (
    <ScrollView
      contentContainerStyle={styles.scrollContainer}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.container}>
        <TouchableOpacity onPress={() => router.back()} style={{ flexDirection: "row", alignItems: "center", marginBottom: 20 }}>
          <Feather name="arrow-left" size={24} color="#0F766E" />
          <Text style={{ color: "#0F766E", fontWeight: "bold", marginLeft: 8, fontSize: 16 }}>Back</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Fitness Preferences</Text>

        <Select
          options={[
            { label: "Lose Weight", value: "lose weight" },
            { label: "Gain Muscle", value: "gain muscle" },
            { label: "Stay Fit", value: "stay fit" },
          ]}
          value={goal}
          onSelect={setGoal}
          placeholder="Select your goal"
        />

        <Select
          options={[
            { label: "Beginner", value: "beginner" },
            { label: "Intermediate", value: "intermediate" },
            { label: "Advanced", value: "advanced" },
          ]}
          value={activityLevel}
          onSelect={setActivityLevel}
          placeholder="Select your activity level"
        />

        {activityLevel !== "" && (
          <Text style={styles.calories}>
            Daily Calories Needed: {calculateCalories()} kcal
          </Text>
        )}

        <TouchableOpacity
          style={styles.button}
          onPress={submitOnboarding}
        >
          <Text style={styles.buttonText}>Finish Setup</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, justifyContent: "center" },
  scrollContainer: { flexGrow: 1, justifyContent: "center", backgroundColor: "white" },
  title: { fontSize: 26, fontWeight: "bold", marginBottom: 20, color: "#111827" },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 10,
    padding: 12,
    marginBottom: 15,
  },
  button: {
    backgroundColor: "#0F766E",
    padding: 15,
    borderRadius: 10,
    marginTop: 10,
  },
  buttonText: { color: "#fff", fontWeight: "bold", textAlign: "center" },
  calories: {
    marginTop: 10,
    marginBottom: 10,
    fontSize: 18,
    fontWeight: "bold",
    color: "#0F766E",
    textAlign: "center",
  },
});
