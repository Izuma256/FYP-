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
import { useRouter, useLocalSearchParams } from "expo-router";
import { Feather, FontAwesome } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import axios from "axios";
import { API_URL } from "@/constants/config";
import styles from "./styles";

export default function ResetPassword() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const defaultEmail = params.email as string || "";

  const [email, setEmail] = useState(defaultEmail);
  const [code, setCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleReset = async () => {
    if (!email || !code || !newPassword) {
      Alert.alert("Error", "Please fill in all fields.");
      return;
    }

    setLoading(true);
    try {
      const res = await axios.post(`${API_URL}/reset-password`, {
        email,
        code,
        newPassword,
      });

      if (res.data.status === "ok") {
        Alert.alert("Success", "Your password has been successfully reset!", [
          { text: "OK", onPress: () => router.push("/Auth/login") }
        ]);
      } else {
        Alert.alert("Error", res.data.error || "Failed to reset password.");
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
          <Text style={[styles.text_header, { fontSize: 28 }]}>New Password</Text>
          <Text style={{ color: "#666", marginBottom: 20, marginTop: 10 }}>
            Enter the 6-digit code sent to your email and your new password.
          </Text>

          <View style={styles.action}>
            <FontAwesome name="envelope-o" color="#0F766E" style={styles.smallIcon} />
            <TextInput
              placeholder="Email"
              placeholderTextColor="#4B5563"
              style={styles.textInput}
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              keyboardType="email-address"
            />
          </View>

          <View style={styles.action}>
            <FontAwesome name="hashtag" color="#0F766E" style={styles.smallIcon} />
            <TextInput
              placeholder="6-Digit Code"
              placeholderTextColor="#4B5563"
              style={styles.textInput}
              value={code}
              onChangeText={setCode}
              keyboardType="number-pad"
              maxLength={6}
            />
          </View>

          <View style={styles.action}>
            <FontAwesome name="lock" color="#0F766E" style={styles.smallIcon} />
            <TextInput
              placeholder="New Password"
              placeholderTextColor="#4B5563"
              secureTextEntry={!showPassword}
              style={styles.textInput}
              value={newPassword}
              onChangeText={setNewPassword}
            />
            <TouchableOpacity
              onPress={() => setShowPassword(!showPassword)}
              style={{ padding: 5 }}
            >
              <FontAwesome
                name={showPassword ? "eye" : "eye-slash"}
                color="#0F766E"
                size={20}
              />
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.button}>
          <TouchableOpacity style={styles.inBut} onPress={handleReset} disabled={loading}>
            <LinearGradient colors={['#14B8A6', '#0F766E']} style={styles.inButGradient}>
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.textSign}>Reset Password</Text>
              )}
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}
