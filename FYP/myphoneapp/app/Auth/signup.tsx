import {
  Feather,
  FontAwesome,
  Fontisto,
  MaterialIcons,
} from "@expo/vector-icons";
import axios from "axios";
import { router } from "expo-router";
import { useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

import { API_URL } from "@/constants/config";

export default function Signup() {
  const [name, setName] = useState("");
  const [nameVerify, setNameVerify] = useState(false);

  const [email, setEmail] = useState("");
  const [emailVerify, setEmailVerify] = useState(false);

  const [mobile, setMobile] = useState("");
  const [mobileVerify, setMobileVerify] = useState(false);

  const [password, setPassword] = useState("");
  const [passwordVerify, setPasswordVerify] = useState(false);

  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async () => {
    if (!nameVerify || !emailVerify || !mobileVerify || !passwordVerify) {
      Alert.alert("Validation Error", "Please enter valid details");
      return;
    }

    try {
      const userData = { name, email, mobile, password };
      const res = await axios.post(`${API_URL}/signup`, userData);

      if (res.data.status === "ok") {
        Alert.alert("Thank You");
        router.replace("/Onboarding/Step1");
      } else {
        Alert.alert("Error", res.data.data);
      }
    } catch (error) {
      Alert.alert("Server Error", "Unable to connect to server");
    }
  };

  const handleGoogleSignup = async () => {
    Alert.alert("Google Signup", "This feature is coming soon!");
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: "white" }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContainer}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.container}>
          <TouchableOpacity onPress={() => router.back()} style={{ flexDirection: "row", alignItems: "center", marginBottom: 20 }}>
            <Feather name="arrow-left" size={24} color="#420475" />
            <Text style={{ color: "#420475", fontWeight: "bold", marginLeft: 8, fontSize: 16 }}>Back</Text>
          </TouchableOpacity>
          <Text style={styles.title}>Register</Text>

          {/* NAME */}
          <View style={styles.inputRow}>
            <FontAwesome name="user-o" size={20} color="#420475" />
            <TextInput
              placeholder="Name"
              style={styles.input}
              onChangeText={(value) => {
                setName(value);
                setNameVerify(value.trim().length > 1);
              }}
            />
            {name.length > 0 &&
              (nameVerify ? (
                <Feather name="check-circle" size={20} color="green" />
              ) : (
                <MaterialIcons name="error" size={20} color="red" />
              ))}
          </View>

          {/* EMAIL */}
          <View style={styles.inputRow}>
            <Fontisto name="email" size={20} color="#420475" />
            <TextInput
              placeholder="Email"
              style={styles.input}
              keyboardType="email-address"
              autoCapitalize="none"
              onChangeText={(value) => {
                setEmail(value);
                setEmailVerify(
                  /^[\w.%+-]+@[\w.-]+\.[A-Za-z]{2,}$/.test(value)
                );
              }}
            />
            {email.length > 0 &&
              (emailVerify ? (
                <Feather name="check-circle" size={20} color="green" />
              ) : (
                <MaterialIcons name="error" size={20} color="red" />
              ))}
          </View>

          {/* MOBILE */}
          <View style={styles.inputRow}>
            <FontAwesome name="mobile" size={30} color="#420475" />
            <TextInput
              placeholder="Mobile"
              style={styles.input}
              keyboardType="numeric"
              maxLength={10}
              onChangeText={(value) => {
                setMobile(value);
                setMobileVerify(/^[6-9]{1}[0-9]{9}$/.test(value));
              }}
            />
            {mobile.length > 0 &&
              (mobileVerify ? (
                <Feather name="check-circle" size={20} color="green" />
              ) : (
                <MaterialIcons name="error" size={20} color="red" />
              ))}
          </View>

          {/* PASSWORD */}
          <View style={styles.inputRow}>
            <FontAwesome name="lock" size={20} color="#420475" />
            <TextInput
              placeholder="Password"
              style={styles.input}
              secureTextEntry={!showPassword}
              onChangeText={(value) => {
                setPassword(value);
                setPasswordVerify(
                  /(?=.*\d)(?=.*[a-z])(?=.*[A-Z]).{6,}/.test(value)
                );
              }}
            />
            <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
              <Feather
                name={showPassword ? "eye" : "eye-off"}
                size={22}
                color="#420475"
              />
            </TouchableOpacity>
          </View>
          {password.length > 0 && (
            <View style={{ marginTop: 5, marginLeft: 10 }}>
              <Text style={{ color: /(?=.*[A-Z])/.test(password) ? "green" : "red" }}>
                {/(?=.*[A-Z])/.test(password) ? "✔" : "✘"} At least one Uppercase (A-Z)
              </Text>
              <Text style={{ color: /(?=.*[a-z])/.test(password) ? "green" : "red" }}>
                {/(?=.*[a-z])/.test(password) ? "✔" : "✘"} At least one Lowercase (a-z)
              </Text>
              <Text style={{ color: /(?=.*\d)/.test(password) ? "green" : "red" }}>
                {/(?=.*\d)/.test(password) ? "✔" : "✘"} At least one Number (0-9)
              </Text>
              <Text style={{ color: password.length >= 6 ? "green" : "red" }}>
                {password.length >= 6 ? "✔" : "✘"} At least 6 characters
              </Text>
            </View>
          )}

          {/* SUBMIT */}
          <TouchableOpacity style={styles.submitButton} onPress={handleSubmit}>
            <Text style={styles.submitText}>Register</Text>
          </TouchableOpacity>

          {/* GOOGLE SIGNUP */}
          <TouchableOpacity style={styles.googleButton} onPress={handleGoogleSignup}>
            <FontAwesome name="google" size={20} color="white" />
            <Text style={styles.googleText}>Sign Up with Google</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  scrollContainer: {
    flexGrow: 1,
    justifyContent: "center", // ✅ CENTER VERTICALLY
  },
  container: {
    padding: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    textAlign: "center",
    color: "#420475",
    marginBottom: 20,
  },
  inputRow: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#ccc",
    padding: 10,
    borderRadius: 10,
    marginTop: 15,
  },
  input: {
    flex: 1,
    marginLeft: 10,
  },
  submitButton: {
    marginTop: 30,
    backgroundColor: "#420475",
    padding: 15,
    alignItems: "center",
    borderRadius: 10,
  },
  submitText: {
    color: "white",
    fontSize: 18,
    fontWeight: "bold",
  },
  googleButton: {
    marginTop: 15,
    backgroundColor: "#DB4437",
    padding: 15,
    alignItems: "center",
    borderRadius: 10,
    flexDirection: "row",
    justifyContent: "center",
  },
  googleText: {
    color: "white",
    fontSize: 18,
    fontWeight: "bold",
    marginLeft: 10,
  },
});
