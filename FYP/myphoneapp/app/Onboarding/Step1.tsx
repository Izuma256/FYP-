import { Select } from "@/components/ui/Select";
import { Feather } from "@expo/vector-icons";
import { router } from "expo-router";
import { useState } from "react";
import {
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from "react-native";

export default function Step1() {
  const [age, setAge] = useState<string>("");
  const [gender, setGender] = useState<string>("");
  const [height, setHeight] = useState<string>("");
  const [weight, setWeight] = useState<string>("");

  return (
    <View style={styles.container}>
      <TouchableOpacity onPress={() => router.back()} style={{ flexDirection: "row", alignItems: "center", marginBottom: 20 }}>
        <Feather name="arrow-left" size={24} color="#0fe53a" />
        <Text style={{ color: "#0fe53a", fontWeight: "bold", marginLeft: 8, fontSize: 16 }}>Back</Text>
      </TouchableOpacity>
      <Text style={styles.title}>Basic Information</Text>

      <TextInput
        style={styles.input}
        placeholder="Enter your age"
        value={age}
        onChangeText={(text) => setAge(text.replace(/[^0-9]/g, ""))}
        keyboardType="number-pad"
        maxLength={3}
      />

      <Select
        options={[
          { label: "Male", value: "male" },
          { label: "Female", value: "female" },
          { label: "Other", value: "other" },
        ]}
        value={gender}
        onSelect={setGender}
        placeholder="Select your gender"
      />

      <TextInput
        style={styles.input}
        placeholder="Height (in cm)"
        value={height}
        onChangeText={(text) => setHeight(text.replace(/[^0-9]/g, ""))}
        keyboardType="number-pad"
        maxLength={3}
      />

      <TextInput
        style={styles.input}
        placeholder="Weight (in kg)"
        value={weight}
        onChangeText={(text) => setWeight(text.replace(/[^0-9]/g, ""))}
        keyboardType="number-pad"
        maxLength={3}
      />

      <TouchableOpacity
        style={styles.button}
        onPress={() =>
          router.push({
            pathname: "/Onboarding/Step3",
            params: { age, gender, height, weight },
          })
        }
      >
        <Text style={styles.buttonText}>Next</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, justifyContent: "center" },
  title: { fontSize: 26, fontWeight: "bold", marginBottom: 20 },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 10,
    padding: 12,
    marginBottom: 15,
  },
  button: {
    backgroundColor: "#0fe53a",
    padding: 15,
    borderRadius: 10,
  },
  buttonText: { color: "#fff", fontWeight: "bold", textAlign: "center" },
});
