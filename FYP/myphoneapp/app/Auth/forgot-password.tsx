import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  Alert,
  ActivityIndicator,
} from "react-native";
import { useRouter } from "expo-router";
import { Feather, FontAwesome } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import axios from "axios";
import { API_URL } from "@/constants/config";
import styles from "./styles";

export default function ForgotPassword() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSendCode = async () => {
    if (!email) {
      Alert.alert("Error", "Please enter your email address.");
      return;
    }

    setLoading(true);
    try {
      const res = await axios.post(`${API_URL}/forgot-password`, { email });
      if (res.data.status === "ok") {
        Alert.alert("Success", "A 6-digit reset code has been sent to your email.");
        // Pass the email to the reset page so user doesn't have to retype it
        router.push({ pathname: "/Auth/reset-password", params: { email } });
      } else {
        Alert.alert("Error", res.data.error || "Failed to send reset code.");
      }
    } catch (err) {
      console.error(err);
      Alert.alert("Error", "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: "white" }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <View style={{ flex: 1, justifyContent: "center" }}>
        <TouchableOpacity
          onPress={() => router.back()}
          style={{ position: "absolute", top: 60, left: 20, flexDirection: "row", alignItems: "center", zIndex: 10 }}
        >
          <Feather name="arrow-left" size={24} color="#0F766E" />
          <Text style={{ color: "#0F766E", fontWeight: "bold", marginLeft: 8, fontSize: 16 }}>Back</Text>
        </TouchableOpacity>

        <View style={styles.loginContainer}>
          <Text style={[styles.text_header, { fontSize: 28 }]}>Reset Password</Text>
          <Text style={{ color: "#666", marginBottom: 20, marginTop: 10 }}>
            Enter your email address and we'll send you a 6-digit code to reset your password.
          </Text>

          <View style={styles.action}>
            <FontAwesome name="envelope-o" color="#0F766E" style={styles.smallIcon} />
            <TextInput
              placeholder="Enter your email"
              placeholderTextColor="#4B5563"
              style={styles.textInput}
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              keyboardType="email-address"
            />
          </View>
        </View>

        <View style={styles.button}>
          <TouchableOpacity style={styles.inBut} onPress={handleSendCode} disabled={loading}>
            <LinearGradient colors={['#14B8A6', '#0F766E']} style={styles.inButGradient}>
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.textSign}>Send Code</Text>
              )}
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}
