import { API_URL } from "@/constants/config";
import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";
import { useRouter } from "expo-router";
import { Feather } from "@expo/vector-icons";
import React, { useEffect, useState, useRef } from "react";
import {
  ActivityIndicator,
  Alert,
  Dimensions,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  Modal,
  TextInput,
} from "react-native";

const { width } = Dimensions.get("window");

export default function ProfilePage() {
  const router = useRouter();
  const [userData, setUserData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [completedMap, setCompletedMap] = useState<any>({});

  // Calendar State
  const [currentDate] = useState(new Date());
  const [selectedDay, setSelectedDay] = useState(currentDate.getDate());
  
  const scrollViewRef = useRef<ScrollView>(null);

  // Edit Weight Modal State
  const [isWeightModalVisible, setIsWeightModalVisible] = useState(false);
  const [weightInput, setWeightInput] = useState("");

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const token = await AsyncStorage.getItem("token");
        if (token) {
          const res = await axios.get(`${API_URL}/userdata`, {
            headers: { Authorization: token },
          });
          if (res.data.status === "ok") {
            setUserData(res.data.data);
          }
        }
      } catch (error) {
        console.error("Failed to fetch userdata:", error);
        Alert.alert("Error", "Failed to load profile data.");
      } finally {
        setLoading(false);
      }
    };
    const fetchHistory = async () => {
      try {
        const token = await AsyncStorage.getItem("token");
        if (token) {
           const res = await axios.get(`${API_URL}/workout/history`, { headers: { Authorization: token } });
           if (res.data.status === "ok") {
              setCompletedMap(res.data.data);
           }
        }
      } catch (e) {
          console.error("Failed to fetch history", e);
      }
    };
    fetchUserData();
    fetchHistory();
  }, []);

  // Generate days for the current month
  const daysInMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0).getDate();
  const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  
  const calendarDays = Array.from({ length: daysInMonth }, (_, i) => {
    const d = new Date(currentDate.getFullYear(), currentDate.getMonth(), i + 1);
    const dateString = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    return {
      day: i + 1,
      dayName: dayNames[d.getDay()],
      dateString: dateString,
      isWeekend: d.getDay() === 5 || d.getDay() === 6
    };
  });

  const todayString = `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, '0')}-${String(currentDate.getDate()).padStart(2, '0')}`;

  // Auto scroll to today
  useEffect(() => {
    if (scrollViewRef.current && selectedDay) {
      setTimeout(() => {
        const itemWidth = 70; 
        scrollViewRef.current?.scrollTo({ x: (selectedDay - 1) * itemWidth - (width / 2) + (itemWidth / 2), animated: true });
      }, 500);
    }
  }, [selectedDay]);

  // Update Fitness Goal
  const updateFitnessGoal = async (newGoal: string) => {
    try {
      const token = await AsyncStorage.getItem("token");
      if (!token) return;

      const payload = {
        age: userData.Age,
        gender: userData.gender,
        height: userData.height,
        weight: userData.Weight,
        goal: newGoal,
        activityLevel: userData.activityLevel,
      };

      const res = await axios.post(`${API_URL}/user/onboarding`, payload, {
        headers: { Authorization: token },
      });

      if (res.data.status === "ok") {
        setUserData({ ...userData, goal: newGoal });
        Alert.alert("Success", `Fitness goal updated to ${newGoal}!`);
      }
    } catch (err) {
      console.error("Failed to update goal:", err);
      Alert.alert("Error", "Could not update goal.");
    }
  };

  const handleChangeGoal = () => {
    Alert.alert(
      "Change Fitness Goal",
      "Select your training goal:",
      [
        { text: "Lose Weight", onPress: () => updateFitnessGoal("lose weight") },
        { text: "Gain Muscle", onPress: () => updateFitnessGoal("gain muscle") },
        { text: "Stay Fit", onPress: () => updateFitnessGoal("stay fit") },
        { text: "Cancel", style: "cancel" }
      ]
    );
  };

  // Update Weight
  const updateWeight = async () => {
    const numWeight = parseFloat(weightInput);
    if (isNaN(numWeight) || numWeight <= 0) {
      Alert.alert("Invalid Input", "Please enter a valid weight in kg.");
      return;
    }

    try {
      const token = await AsyncStorage.getItem("token");
      if (!token) return;

      const payload = {
        age: userData.Age,
        gender: userData.gender,
        height: userData.height,
        weight: numWeight.toString(),
        goal: userData.goal,
        activityLevel: userData.activityLevel,
      };

      const res = await axios.post(`${API_URL}/user/onboarding`, payload, {
        headers: { Authorization: token },
      });

      if (res.data.status === "ok") {
        setUserData({ ...userData, Weight: numWeight.toString() });
        setIsWeightModalVisible(false);
        Alert.alert("Success", `Weight updated to ${numWeight} kg!`);
      }
    } catch (err) {
      console.error("Failed to update weight:", err);
      Alert.alert("Error", "Could not update weight.");
    }
  };

  if (loading) {
    return (
      <View style={[styles.container, { justifyContent: "center", alignItems: "center" }]}>
        <ActivityIndicator size="large" color="#0F766E" />
      </View>
    );
  }

  // Progression & Level Countdown Logic
  const completedDays = Object.values(completedMap).filter((val) => val === "completed").length;
  const activityLevel = (userData?.activityLevel || "beginner").toLowerCase();

  let targetDays = 120;
  let levelTitle = "Beginner";
  let nextLevelTitle = "Intermediate";
  let countdownText = "";
  let progressPercent = 0;
  let isAdvanced = false;

  if (activityLevel.startsWith("begin")) {
    targetDays = 120;
    levelTitle = "Beginner";
    nextLevelTitle = "Intermediate";
    const daysLeft = Math.max(0, 120 - completedDays);
    countdownText = `${daysLeft} daily workouts remaining to reach Intermediate level!`;
    progressPercent = Math.min(100, (completedDays / 120) * 100);
  } else if (activityLevel.startsWith("intermed")) {
    targetDays = 90;
    levelTitle = "Intermediate";
    nextLevelTitle = "Advanced";
    const daysLeft = Math.max(0, 90 - completedDays);
    countdownText = `${daysLeft} daily workouts remaining to reach Advanced level!`;
    progressPercent = Math.min(100, (completedDays / 90) * 100);
  } else if (activityLevel.startsWith("adv")) {
    levelTitle = "Advanced";
    isAdvanced = true;
    countdownText = "Keep on grinding everyday like you have!!!";
    progressPercent = 100;
  }

  return (
    <View style={{ flex: 1 }}>
      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
            <Feather name="arrow-left" size={28} color="#fff" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>My Profile</Text>
        </View>

        {/* Calendar Strip */}
        <View style={styles.calendarContainer}>
          <Text style={styles.monthTitle}>{monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}</Text>
          <ScrollView 
            horizontal 
            showsHorizontalScrollIndicator={false} 
            ref={scrollViewRef}
            contentContainerStyle={{ paddingHorizontal: 20 }}
          >
            {calendarDays.map((item) => {
              const isSelected = selectedDay === item.day;
              const isCompleted = completedMap[item.dateString] === "completed";
              const isPast = item.dateString < todayString;
              const isMissed = isPast && !item.isWeekend && !isCompleted;

              let boxColor = "#fff";
              let textColor = "#333";
              let dayNameColor = "#888";

              if (isCompleted) {
                  boxColor = "#0F766E"; 
                  textColor = "#fff";
                  dayNameColor = "#e6ffea";
              } else if (isMissed) {
                  boxColor = "#ff5252"; 
                  textColor = "#fff";
                  dayNameColor = "#ffebee";
              } else if (isSelected) {
                  boxColor = "#333"; 
                  textColor = "#fff";
                  dayNameColor = "#ccc";
              }

              return (
                <TouchableOpacity
                  key={item.day}
                  style={[
                      styles.dateBox, 
                      { backgroundColor: boxColor },
                      isSelected && { borderWidth: 2, borderColor: '#14B8A6' }
                  ]}
                  onPress={() => setSelectedDay(item.day)}
                >
                  <Text style={[styles.dayName, { color: dayNameColor }]}>{item.dayName}</Text>
                  <Text style={[styles.dayNumber, { color: textColor }]}>{item.day}</Text>
                </TouchableOpacity>
              )
            })}
          </ScrollView>
        </View>

        {/* Metrics Dashboard */}
        <View style={styles.dashboard}>
          <View style={styles.mainCard}>
            <Feather name="user" size={50} color="#0F766E" style={{ marginBottom: 10 }} />
            <Text style={styles.userName}>{userData?.name || "Fitness User"}</Text>
            <Text style={styles.userEmail}>{userData?.email || "No email available"}</Text>
          </View>

          <View style={styles.metricsGrid}>
            <View style={styles.metricWidget}>
              <Feather name="calendar" size={24} color="#0F766E" />
              <Text style={styles.metricValue}>{userData?.Age || "--"}</Text>
              <Text style={styles.metricLabel}>Age</Text>
            </View>
            
            {/* Clickable Weight Widget */}
            <TouchableOpacity 
              style={styles.metricWidget} 
              onPress={() => {
                setWeightInput(userData?.Weight ? userData.Weight.toString() : "");
                setIsWeightModalVisible(true);
              }}
            >
              <View style={{ position: 'absolute', top: 12, right: 12 }}>
                <Feather name="edit-2" size={13} color="#0F766E" />
              </View>
              <Feather name="bar-chart-2" size={24} color="#0F766E" />
              <Text style={styles.metricValue}>{userData?.Weight || "--"}</Text>
              <Text style={styles.metricLabel}>Weight (kg)</Text>
            </TouchableOpacity>

            <View style={styles.metricWidget}>
              <Feather name="arrow-up" size={24} color="#0F766E" />
              <Text style={styles.metricValue}>{userData?.height || "--"}</Text>
              <Text style={styles.metricLabel}>Height</Text>
            </View>
            <View style={styles.metricWidget}>
              <Feather name="users" size={24} color="#0F766E" />
              <Text style={styles.metricValue} numberOfLines={1}>{userData?.gender || "--"}</Text>
              <Text style={styles.metricLabel}>Gender</Text>
            </View>
          </View>

          {/* Level Progression Progress Bar Card */}
          <View style={styles.levelProgressCard}>
            <View style={styles.levelRow}>
              <Feather name="award" size={28} color="#0F766E" />
              <View style={{ marginLeft: 15, flex: 1 }}>
                <Text style={styles.levelTitleText}>Level: {levelTitle}</Text>
                {!isAdvanced && (
                  <Text style={styles.nextLevelText}>Goal: {nextLevelTitle}</Text>
                )}
              </View>
            </View>

            <View style={styles.progressBarBg}>
              <View style={[styles.progressBarFill, { width: `${progressPercent}%` }]} />
            </View>

            <Text style={styles.countdownText}>{countdownText}</Text>
            <Text style={styles.completedCountText}>
              Total Completed Workouts: {completedDays} / {isAdvanced ? completedDays : targetDays} days
            </Text>
          </View>

          {/* Clickable Fitness Goal Card */}
          <TouchableOpacity style={styles.goalCard} onPress={handleChangeGoal}>
            <View style={styles.goalRow}>
              <Feather name="target" size={26} color="#0F766E" />
              <View style={{ marginLeft: 15, flex: 1, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                <View>
                  <Text style={styles.goalTitle}>Fitness Goal</Text>
                  <Text style={styles.goalValue}>{userData?.goal || "--"}</Text>
                </View>
                <Feather name="edit-2" size={16} color="#0F766E" style={{ marginRight: 5 }} />
              </View>
            </View>
          </TouchableOpacity>

          {/* Static Activity Level Card (Not Changeable) */}
          <View style={styles.goalCard}>
            <View style={styles.goalRow}>
              <Feather name="activity" size={26} color="#0F766E" />
              <View style={{ marginLeft: 15 }}>
                <Text style={styles.goalTitle}>Activity Level</Text>
                <Text style={styles.goalValue}>{userData?.activityLevel || "--"}</Text>
              </View>
            </View>
          </View>

          {/* Dynamic CTA Logout */}
          <TouchableOpacity 
            style={{ backgroundColor: "#ff5252", padding: 16, borderRadius: 25, alignItems: "center", marginTop: 20, marginBottom: 40, shadowColor: "#000", shadowOpacity: 0.1, shadowOffset: { width: 0, height: 4 }, shadowRadius: 10, elevation: 4 }}
            onPress={async () => {
              await AsyncStorage.removeItem("token");
              router.replace("/Auth");
            }}
          >
            <Text style={{ color: "#fff", fontSize: 18, fontWeight: "bold" }}>Sign Out</Text>
          </TouchableOpacity>

        </View>
      </ScrollView>

      {/* Edit Weight Modal */}
      <Modal
        visible={isWeightModalVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setIsWeightModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Update Weight</Text>
            
            <TextInput
              style={styles.modalInput}
              placeholder="Enter weight in kg"
              placeholderTextColor="#9CA3AF"
              keyboardType="numeric"
              value={weightInput}
              onChangeText={setWeightInput}
            />

            <View style={styles.modalButtonsRow}>
              <TouchableOpacity 
                style={[styles.modalButton, styles.cancelBtn]} 
                onPress={() => setIsWeightModalVisible(false)}
              >
                <Text style={styles.cancelBtnText}>Cancel</Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={[styles.modalButton, styles.saveBtn]} 
                onPress={updateWeight}
              >
                <Text style={styles.saveBtnText}>Save</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8FAFC",
  },
  header: {
    backgroundColor: "#0F766E",
    paddingTop: 60,
    paddingBottom: 30,
    paddingHorizontal: 20,
    alignItems: "center",
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
    flexDirection: "row",
    justifyContent: "center",
  },
  backButton: {
    position: "absolute",
    left: 20,
    top: 60,
    zIndex: 10,
  },
  headerTitle: {
    color: "#fff",
    fontSize: 24,
    fontWeight: "bold",
  },
  calendarContainer: {
    marginTop: 20,
    marginBottom: 10,
  },
  monthTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
    marginLeft: 20,
    marginBottom: 15,
  },
  dateBox: {
    backgroundColor: "#fff",
    paddingVertical: 12,
    paddingHorizontal: 15,
    borderRadius: 15,
    marginRight: 10,
    alignItems: "center",
    minWidth: 55,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 5,
    elevation: 2,
  },
  selectedDateBox: {
    backgroundColor: "#0F766E",
  },
  dayName: {
    fontSize: 12,
    color: "#888",
    marginBottom: 5,
  },
  dayNumber: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#333",
  },
  selectedDateText: {
    color: "#fff",
  },
  dashboard: {
    padding: 20,
  },
  mainCard: {
    backgroundColor: "#fff",
    padding: 25,
    borderRadius: 20,
    alignItems: "center",
    marginBottom: 20,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 10,
    elevation: 3,
  },
  userName: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#333",
  },
  userEmail: {
    fontSize: 14,
    color: "#777",
    marginTop: 5,
  },
  metricsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    marginBottom: 20,
  },
  metricWidget: {
    width: "48%",
    backgroundColor: "#fff",
    padding: 20,
    borderRadius: 20,
    alignItems: "center",
    marginBottom: 15,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 10,
    elevation: 3,
  },
  metricValue: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#333",
    marginTop: 10,
    textTransform: "capitalize",
  },
  metricLabel: {
    fontSize: 12,
    color: "#777",
    marginTop: 5,
  },
  goalCard: {
    backgroundColor: "#fff",
    padding: 20,
    borderRadius: 20,
    marginBottom: 15,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 10,
    elevation: 3,
    width: "100%",
  },
  goalRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  goalTitle: {
    fontSize: 14,
    color: "#777",
  },
  goalValue: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
    marginTop: 2,
    textTransform: "capitalize",
  },
  // Level Progression Styles
  levelProgressCard: {
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: 20,
    width: "100%",
    marginBottom: 20,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 10,
    elevation: 3,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  levelRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 15,
  },
  levelTitleText: {
    fontSize: 20,
    fontWeight: "800",
    color: "#0F766E",
  },
  nextLevelText: {
    fontSize: 14,
    color: "#6B7280",
    fontWeight: "600",
  },
  progressBarBg: {
    height: 12,
    backgroundColor: "#E2E8F0",
    borderRadius: 6,
    overflow: "hidden",
    marginBottom: 12,
    width: "100%",
  },
  progressBarFill: {
    height: "100%",
    backgroundColor: "#14B8A6",
    borderRadius: 6,
  },
  countdownText: {
    fontSize: 15,
    fontWeight: "700",
    color: "#374151",
    textAlign: "center",
    marginBottom: 6,
  },
  completedCountText: {
    fontSize: 13,
    color: "#6B7280",
    fontWeight: "600",
    textAlign: "center",
  },
  // Edit Weight Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalContent: {
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: 25,
    width: "80%",
    alignItems: "center",
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 10,
    elevation: 5,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 20,
  },
  modalInput: {
    width: "100%",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 12,
    padding: 12,
    fontSize: 16,
    color: "#111827",
    marginBottom: 20,
    textAlign: "center",
  },
  modalButtonsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    width: "100%",
  },
  modalButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
    marginHorizontal: 5,
  },
  cancelBtn: {
    backgroundColor: "#F3F4F6",
  },
  cancelBtnText: {
    color: "#4B5563",
    fontWeight: "600",
    fontSize: 16,
  },
  saveBtn: {
    backgroundColor: "#0F766E",
  },
  saveBtnText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 16,
  },
});
