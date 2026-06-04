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
import { Feather, FontAwesome } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { GoogleSignin, statusCodes } from "@react-native-google-signin/google-signin";
import axios from "axios";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { useState } from "react";
import styles from "./styles";

GoogleSignin.configure({
  webClientId: "1013184129677-u89k76n85u1er38sea2vekkka0pita9m.apps.googleusercontent.com",
  iosClientId: "1013184129677-ae9hhlrrstls0a0et3ebj5nbe1r3n9j9.apps.googleusercontent.com",
});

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

    const userData = { email: email.trim().toLowerCase(), password };
    console.log("Attempting login to:", `${API_URL}/login-user`);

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
        Alert.alert(
          "Login failed",
          res.data?.error || "Wrong email or password."
        );
      }
    } catch (err) {
      console.error("Login Error:", err);
      if (axios.isAxiosError(err) && err.response) {
        const data = err.response.data as { error?: string; errors?: { msg: string }[] };
        const message =
          data?.error ||
          data?.errors?.[0]?.msg ||
          "Could not log in. Please try again.";
        console.error("Server Response:", data);
        Alert.alert("Login failed", message);
      } else if (axios.isAxiosError(err) && err.request) {
        Alert.alert(
          "Connection error",
          "Cannot reach the server. Check that the backend is running and EXPO_PUBLIC_API_URL is correct."
        );
      } else {
        Alert.alert("Login failed", "Something went wrong. Please try again.");
      }
    }
  }

  async function handleGoogleLogin() {
    try {
      await GoogleSignin.hasPlayServices();
      const userInfo = await GoogleSignin.signIn();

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
            <Feather name="arrow-left" size={24} color="#0F766E" />
            <Text style={{ color: "#0F766E", fontWeight: "bold", marginLeft: 8, fontSize: 16 }}>Back</Text>
          </TouchableOpacity>
          <View style={styles.logoContainer}>
            <Image />
          </View>

            <View style={styles.loginContainer}>
              <Text style={styles.text_header}>Welcome Back</Text>
              <Text style={styles.text_subtitle}>Sign in to continue your fitness journey</Text>

              <View style={styles.action}>
                <Feather
                  name="mail"
                  style={styles.smallIcon}
                />
              <TextInput
                placeholder="Email"
                placeholderTextColor="#4B5563"
                style={styles.textInput}
                value={email}
                onChangeText={setEmail}
                autoCapitalize="none"
              />
            </View>

            <View style={styles.action}>
                <Feather
                  name="lock"
                  style={styles.smallIcon}
                />
              <TextInput
                placeholder="Password"
                placeholderTextColor="#4B5563"
                secureTextEntry={!showPassword}
                style={styles.textInput}
                value={password}
                onChangeText={setPassword}
              />
              <TouchableOpacity
                onPress={() => setShowPassword(!showPassword)}
                style={{ padding: 5 }}
              >
                <Feather
                    name={showPassword ? "eye" : "eye-off"}
                    color="#010102"
                    size={20}
                  />
                </TouchableOpacity>
              </View>
              <TouchableOpacity onPress={() => router.push("/Auth/forgot-password")} style={{ alignItems: "flex-end", marginTop: 5, marginRight: 5 }}>
                <Text style={styles.forgotText}>Forgot Password?</Text>
              </TouchableOpacity>
            </View>

          <View style={styles.button}>
            <TouchableOpacity style={styles.inBut} onPress={handleSubmit}>
              <LinearGradient colors={['#14B8A6', '#0F766E']} style={styles.inButGradient}>
                <Text style={styles.textSign}>Log In</Text>
              </LinearGradient>
            </TouchableOpacity>

            <TouchableOpacity style={styles.googleButton} onPress={handleGoogleLogin}>
              <FontAwesome name="google" size={20} color="#DB4437" />
              <Text style={styles.googleButtonText}>Continue with Google</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

export default LoginPage;
