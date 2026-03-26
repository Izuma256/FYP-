import {
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

import { API_URL } from "@/constants/config";
import { FontAwesome, Feather } from "@expo/vector-icons";
import { GoogleSignin, statusCodes } from "@react-native-google-signin/google-signin";

GoogleSignin.configure({
  webClientId: "1013184129677-u89k76n85u1er38sea2vekkka0pita9m.apps.googleusercontent.com",
  iosClientId: "1013184129677-ae9hhlrrstls0a0et3ebj5nbe1r3n9j9.apps.googleusercontent.com",
});
import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";
import { useRouter } from "expo-router";
import { useState } from "react";
import styles from "./styles";

function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  async function handleSubmit() {
    if (!email || !password) {
      Alert.alert("Please enter email and password");
      return;
    }

    const userData = { email, password };
    console.log("Attempting login to:", `${API_URL}/login-user`);
    console.log("With data:", userData);

    try {
      const res = await axios.post(
        `${API_URL}/login-user`,
        userData
      );

      console.log("Login response:", res.data);

      if (res.data.status === "ok") {
        await AsyncStorage.setItem("token", res.data.data);
        await AsyncStorage.setItem("isLoggedIn", "true");

        router.replace("/Main/home");
      } else {
        Alert.alert("Sorry, you have entered the wrong email or the password");
      }
    } catch (err) {
      console.error("Login Error:", err);
      if (axios.isAxiosError(err)) {
        console.error("Axios Error Details:", err.toJSON());
        if (err.response) {
          console.error("Server Response:", err.response.data);
          console.error("Status Code:", err.response.status);
        } else if (err.request) {
          console.error("No response received from server");
        } else {
          console.error("Error setting up request:", err.message);
        }
      }
      Alert.alert("Server Error", "Check console for details");
    }
  }

  async function handleGoogleLogin() {
    try {
      await GoogleSignin.hasPlayServices();
      const userInfo = await GoogleSignin.signIn();

      // In newer versions (v16+), userInfo is structured as { type: 'success', data: { idToken, ... } }
      // In older versions, it returns the user directly
      // @ts-ignore
      const idToken = userInfo?.data?.idToken || userInfo?.idToken;

      if (idToken) {
        console.log("Got idToken, sending to backend...");
        const res = await axios.post(`${API_URL}/google-login`, { idToken });

        if (res.data.status === "ok") {
          await AsyncStorage.setItem("token", res.data.data);
          await AsyncStorage.setItem("isLoggedIn", "true");
          router.replace("/Main/home");
        } else {
          Alert.alert("Google Login Failed", res.data.data);
        }
      }
    } catch (error: any) {
      console.error("Google Auth Error:", error);
      if (error.code === statusCodes.SIGN_IN_CANCELLED) {
        // User cancelled the login flow
      } else if (error.code === statusCodes.IN_PROGRESS) {
        // Operation already in progress
      } else if (error.code === statusCodes.PLAY_SERVICES_NOT_AVAILABLE) {
        Alert.alert("Error", "Play services are not available");
      } else {
        Alert.alert("Google Login Error", error.message || "An unexpected error occurred");
      }
    }
  }

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: "white" }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        keyboardShouldPersistTaps="handled"
      >
        <View style={{ flex: 1, justifyContent: "center" }}>
          <TouchableOpacity onPress={() => router.back()} style={{ flexDirection: "row", alignItems: "center", marginTop: 50, marginLeft: 20 }}>
            <Feather name="arrow-left" size={24} color="#420475" />
            <Text style={{ color: "#420475", fontWeight: "bold", marginLeft: 8, fontSize: 16 }}>Back</Text>
          </TouchableOpacity>
          <View style={styles.logoContainer}>
            <Image />
          </View>

          <View style={styles.loginContainer}>
            <Text style={styles.text_header}>Login</Text>

            <View style={styles.action}>
              <FontAwesome
                name="user-o"
                color="#11de18ff"
                style={styles.smallIcon}
              />
              <TextInput
                placeholder="Email"
                style={styles.textInput}
                value={email}
                onChangeText={setEmail}
                autoCapitalize="none"
              />
            </View>

            <View style={styles.action}>
              <FontAwesome
                name="lock"
                color="#0fe53aff"
                style={styles.smallIcon}
              />
              <TextInput
                placeholder="Password"
                secureTextEntry={!showPassword}
                style={styles.textInput}
                value={password}
                onChangeText={setPassword}
              />
              <TouchableOpacity
                onPress={() => setShowPassword(!showPassword)}
                style={{ padding: 5 }}
              >
                <FontAwesome
                  name={showPassword ? "eye" : "eye-slash"}
                  color="#0fe53aff"
                  size={20}
                />
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.button}>
            <TouchableOpacity style={styles.inBut} onPress={handleSubmit}>
              <Text style={styles.textSign}>Log In</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.googleButton} onPress={handleGoogleLogin}>
              <FontAwesome name="google" size={20} color="white" />
              <Text style={styles.googleButtonText}>Log In with Google</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

export default LoginPage;
