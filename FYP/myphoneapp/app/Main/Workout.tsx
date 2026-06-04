import { Feather } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useNavigation } from "@react-navigation/native";
import axios from "axios";
import { Clock, Info, CheckCircle, SkipForward } from "lucide-react-native";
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
import { API_URL } from "../../constants/config";

const { width } = Dimensions.get("window");

const EXERCISE_FALLBACKS: Record<string, string> = {
  chest: "https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?w=800&q=80",
  shoulders: "https://images.unsplash.com/photo-1541534741688-6078c6bfb5c5?w=800&q=80",
  back: "https://images.unsplash.com/photo-1603398938378-e54eab446dde?w=800&q=80",
  biceps: "https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?w=800&q=80",
  triceps: "https://images.unsplash.com/photo-1530822847156-5df684ec5ee1?w=800&q=80",
  legs: "https://images.unsplash.com/photo-1574680096145-d05b474e2155?w=800&q=80",
  calves: "https://images.unsplash.com/photo-1517838277536-f5f99be501cd?w=800&q=80",
  fullbody: "https://images.unsplash.com/photo-1517838277536-f5f99be501cd?w=800&q=80",
};

interface WorkoutImageProps {
  uri: string;
  category?: string;
  style: any;
}

const WorkoutImage: React.FC<WorkoutImageProps> = ({ uri, category = 'fullbody', style }) => {
  const [imageSrc, setImageSrc] = useState<string>(uri);
  const [hasError, setHasError] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);

  // If the uri prop changes, reset state
  useEffect(() => {
    setImageSrc(uri);
    setHasError(false);
    setLoading(true);
  }, [uri]);

  const handleError = () => {
    if (!hasError) {
      setHasError(true);
      const fallbackUrl = EXERCISE_FALLBACKS[category.toLowerCase()] || EXERCISE_FALLBACKS.fullbody;
      setImageSrc(fallbackUrl);
    }
  };

  return (
    <View style={[style, { justifyContent: 'center', alignItems: 'center', backgroundColor: '#e2e8f0', overflow: 'hidden' }]}>
      <Image
        source={{ uri: imageSrc }}
        style={[StyleSheet.absoluteFill, { resizeMode: style?.resizeMode || 'cover' }]}
        onLoadStart={() => setLoading(true)}
        onLoadEnd={() => setLoading(false)}
        onError={handleError}
      />
      {loading && (
        <ActivityIndicator size="small" color="#0F766E" />
      )}
    </View>
  );
};

export default function WorkoutPage() {
  const navigation = useNavigation();
  const [exercises, setExercises] = useState<any[]>([]);
  const [userProfile, setUserProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [isCompleted, setIsCompleted] = useState(false);
  const [marking, setMarking] = useState(false);
  const [fetchInfo, setFetchInfo] = useState<any>(null);
  const [fetchError, setFetchError] = useState<string | null>(null);
  // Focus Mode & Timer State
  const [isWorkingOut, setIsWorkingOut] = useState(false);
  const [currentExerciseIndex, setCurrentExerciseIndex] = useState(0);
  const [currentSet, setCurrentSet] = useState(1);
  const [isResting, setIsResting] = useState(false);
  const [restTimeLeft, setRestTimeLeft] = useState(0);
  const [globalTimeLeft, setGlobalTimeLeft] = useState(45 * 60); // 45 minutes

  const todayIndex = new Date().getDay();
  const isRestDay = todayIndex === 5 || todayIndex === 6;

  const getTodayDateString = () => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  };

  useEffect(() => {
    fetchPersonalizedWorkout();
  }, []);

  const fetchPersonalizedWorkout = async () => {
    setFetchError(null);
    try {
      const token = await AsyncStorage.getItem("token");
      const url = `${API_URL}/user/workouts`;

      const response = await axios.get(url, {
        headers: { Authorization: token ?? "" },
      });

      console.log("[Workout] API response:", {
        status: response.data?.status,
        exerciseCount: response.data?.workouts?.length,
        fetchInfo: response.data?.fetchInfo,
        user: response.data?.user,
      });

      if (response.data?.workouts) {
        setExercises(response.data.workouts);
      }
      if (response.data?.user) {
        setUserProfile(response.data.user);
      }
      if (response.data?.fetchInfo) {
        setFetchInfo(response.data.fetchInfo);
      }
    } catch (error: any) {
      const message = error?.response?.data?.error || error?.message || "Unknown error";
      setFetchError(message);
      console.error("Error fetching personalized workouts:", error);
    } finally {
      setLoading(false);
    }
  };

  // Global Timer Effect
  useEffect(() => {
    let interval: any;
    if (isWorkingOut && !isCompleted && !isFinishedAll) {
      interval = setInterval(() => {
        setGlobalTimeLeft((prev) => (prev > 0 ? prev - 1 : 0));
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isWorkingOut, isCompleted]);

  // Rest Timer Effect
  useEffect(() => {
    let interval: any;
    if (isResting && restTimeLeft > 0) {
      interval = setInterval(() => {
        setRestTimeLeft((prev) => prev - 1);
      }, 1000);
    } else if (isResting && restTimeLeft === 0) {
      setIsResting(false);
    }
    return () => clearInterval(interval);
  }, [isResting, restTimeLeft]);

  if (loading) {
    return (
      <View style={[styles.container, styles.centerItems]}>
        <ActivityIndicator size="large" color="#0F766E" />
        <Text style={{ marginTop: 10, color: "#666" }}>Loading your personalized workout...</Text>
      </View>
    );
  }

  const daysInSplit = 5;
  const chunkSize = Math.max(1, Math.ceil(exercises.length / daysInSplit) || 1);
  const slicedExercises = exercises.slice(
    chunkSize * todayIndex,
    chunkSize * (todayIndex + 1)
  );
  const activeExercise = slicedExercises[currentExerciseIndex];

  const totalSets = activeExercise ? (Array.isArray(activeExercise.sets) ? activeExercise.sets.length : (activeExercise.sets || 1)) : 1;
  const isFinishedAll = currentExerciseIndex === slicedExercises.length - 1 && currentSet > totalSets;

  const handleCompleteSet = () => {
    if (currentSet < totalSets) {
      // Rest between sets (30s)
      setCurrentSet(currentSet + 1);
      setRestTimeLeft(30);
      setIsResting(true);
    } else {
      // Finish exercise
      if (currentExerciseIndex < slicedExercises.length - 1) {
        // Rest between exercises (90s)
        setCurrentExerciseIndex(currentExerciseIndex + 1);
        setCurrentSet(1);
        setRestTimeLeft(90);
        setIsResting(true);
      } else {
        // Workout finished
        setCurrentSet(totalSets + 1); // trigger isFinishedAll
      }
    }
  };

  const skipRest = () => {
    setRestTimeLeft(0);
    setIsResting(false);
  };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const handleCompleteWorkout = async () => {
    setMarking(true);
    try {
      const token = await AsyncStorage.getItem("token");
      await axios.post(`${API_URL}/workout/complete`, {
        date: getTodayDateString(),
        status: "completed"
      }, { headers: { Authorization: token || "" } });
      setIsCompleted(true);
      setTimeout(() => navigation.goBack(), 1000);
    } catch (e) {
      console.error(e);
    } finally {
      setMarking(false);
    }
  };

  const dayNames = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

  const renderFocusMode = () => {
    if (!activeExercise) return null;

    const reps = Array.isArray(activeExercise.sets) ? activeExercise.sets[currentSet - 1] : (activeExercise.reps || 10);

    return (
      <View style={styles.focusContainer}>
        {/* Top Header Row with Back Button */}
        <View style={styles.focusTopBar}>
          <TouchableOpacity onPress={() => setIsWorkingOut(false)} style={styles.focusBackBtn}>
            <Feather name="arrow-left" size={24} color="#fff" />
          </TouchableOpacity>
        </View>

        {/* Global Timer Header */}
        <View style={styles.focusHeader}>
          <Text style={styles.globalTimerText}>{formatTime(globalTimeLeft)}</Text>
          <Text style={styles.focusProgressText}>
            Exercise {currentExerciseIndex + 1} of {slicedExercises.length}
          </Text>
        </View>

        {isFinishedAll ? (
          <View style={styles.finishedContainer}>
            <CheckCircle size={80} color="#2DD4BF" />
            <Text style={styles.finishedTitle}>Workout Complete!</Text>
            <Text style={styles.finishedSubtitle}>You've crushed all exercises today.</Text>
            
            <TouchableOpacity
              style={[styles.completeWorkoutBtn, isCompleted && { backgroundColor: '#ddd' }]}
              disabled={isCompleted || marking}
              onPress={handleCompleteWorkout}
            >
              {marking ? <ActivityIndicator color="#fff" /> : <Text style={styles.backText}>{isCompleted ? "Saved 🎉" : "Complete Workout"}</Text>}
            </TouchableOpacity>
          </View>
        ) : isResting ? (
          <View style={styles.restContainer}>
            <Clock size={80} color="#2DD4BF" />
            <Text style={styles.restTitle}>Rest Time</Text>
            <Text style={styles.restTimerText}>{formatTime(restTimeLeft)}</Text>
            <Text style={styles.restSubtitle}>
              {restTimeLeft > 30 ? "Next Exercise Coming Up" : "Next Set Coming Up"}
            </Text>

            <TouchableOpacity style={styles.skipBtn} onPress={skipRest}>
              <SkipForward size={20} color="#fff" style={{marginRight: 8}}/>
              <Text style={styles.skipBtnText}>Skip Rest</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 100 }}>
            <WorkoutImage 
              uri={activeExercise.image} 
              category={activeExercise.category}
              style={styles.focusImage} 
            />
            <View style={styles.focusContent}>
              <Text style={styles.focusExerciseName}>{activeExercise.exerciseName || "Exercise"}</Text>
              
              <View style={styles.focusMetaRow}>
                <View style={styles.focusBadge}>
                  <Text style={styles.focusBadgeText}>Set {currentSet} of {totalSets}</Text>
                </View>
                <View style={styles.focusBadge}>
                  <Text style={styles.focusBadgeText}>{reps} Reps</Text>
                </View>
              </View>

              <View style={styles.instructionContainer}>
                <Info size={16} color="#2DD4BF" style={{ marginTop: 2, marginRight: 6 }} />
                <Text style={styles.instructions}>{activeExercise.instruction || activeExercise.instructions || "No instructions provided."}</Text>
              </View>

              <TouchableOpacity style={styles.completeSetBtn} onPress={handleCompleteSet}>
                <CheckCircle size={20} color="#fff" style={{marginRight: 8}} />
                <Text style={styles.completeSetText}>Complete Set</Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        )}
      </View>
    );
  };

  return (
    <View style={styles.mainContainer}>
      {isWorkingOut ? (
        renderFocusMode()
      ) : (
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
              {dayNames[todayIndex]} Plan • {userProfile?.activityLevel ? `${userProfile.activityLevel.charAt(0).toUpperCase() + userProfile.activityLevel.slice(1)} Intensity` : 'Beginner Intensity'}
            </Text>
          </View>

          {/* Exercises List */}
          <View style={styles.listContainer}>
            {isRestDay ? (
              <View style={[styles.centerItems, { paddingVertical: 60 }]}>
                <Feather name="sun" size={60} color="#0F766E" style={{ marginBottom: 20 }} />
                <Text style={{ fontSize: 24, fontWeight: 'bold', color: '#333' }}>Rest Day!</Text>
                <Text style={{ marginTop: 10, color: "#666", fontSize: 16, textAlign: 'center', marginHorizontal: 20 }}>
                  Your muscles need time to recover. Enjoy your Friday or Saturday and come back stronger!
                </Text>
              </View>
            ) : slicedExercises.length === 0 ? (
              <View style={styles.centerItems}>
                <Text style={{ marginTop: 20, color: "#666", fontSize: 16 }}>No workouts found for your profile today.</Text>
              </View>
            ) : (
              slicedExercises.map((item, index) => (
                <View key={item._id || item.id || `exercise-${index}`} style={styles.card}>
                  <WorkoutImage 
                    uri={item.image} 
                    category={item.category}
                    style={styles.image} 
                  />
                  <View style={styles.cardContent}>
                    <Text style={styles.exerciseName}>{item.exerciseName || "Exercise"}</Text>

                    <View style={styles.metaContainer}>
                      <View style={styles.badge}>
                        <Text style={styles.badgeText}>
                          {Array.isArray(item.sets) ? item.sets.length : (item.sets || 0)} Sets • {Array.isArray(item.sets) ? item.sets.join('-') : (item.reps || 0)} Reps
                        </Text>
                      </View>
                      <View style={[styles.badge, styles.restBadge]}>
                        <Clock size={14} color="#555" style={{ marginRight: 4 }} />
                        <Text style={styles.badgeText}>{item.rest || "60s"}</Text>
                      </View>
                    </View>

                    <View style={styles.instructionContainer}>
                      <Info size={16} color="#0F766E" style={{ marginTop: 2, marginRight: 6 }} />
                      <Text style={styles.instructions}>{item.instruction || item.instructions || "No instructions provided."}</Text>
                    </View>
                  </View>
                </View>
              ))
            )}
          </View>

          {/* Start Workout Button */}
          {!isRestDay && slicedExercises.length > 0 && (
            <TouchableOpacity
              style={styles.backButton}
              onPress={() => setIsWorkingOut(true)}
            >
              <Text style={styles.backText}>Start Workout</Text>
            </TouchableOpacity>
          )}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  mainContainer: {
    flex: 1,
    backgroundColor: "#f8f9fa",
  },
  container: {
    flex: 1,
  },
  centerItems: {
    justifyContent: "center",
    alignItems: "center",
  },
  header: {
    backgroundColor: "#0F766E",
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
    backgroundColor: "#0F766E",
    marginHorizontal: 40,
    marginBottom: 40,
    paddingVertical: 18,
    borderRadius: 30,
    alignItems: "center",
    shadowColor: "#0F766E",
    shadowOpacity: 0.3,
    shadowOffset: { width: 0, height: 5 },
    shadowRadius: 10,
  },
  backText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
  },

  // Focus Mode Styles
  focusContainer: {
    flex: 1,
    backgroundColor: "#1c1c1e", // dark mode for focus
  },
  focusTopBar: {
    position: "absolute",
    top: 50,
    left: 20,
    zIndex: 10,
  },
  focusBackBtn: {
    padding: 10,
    backgroundColor: "rgba(0,0,0,0.5)",
    borderRadius: 20,
  },
  focusHeader: {
    paddingTop: 60,
    paddingBottom: 20,
    alignItems: "center",
    backgroundColor: "#2c2c2e",
    borderBottomWidth: 1,
    borderBottomColor: "#3a3a3c",
  },
  globalTimerText: {
    fontSize: 36,
    fontWeight: "bold",
    color: "#2DD4BF",
  },
  focusProgressText: {
    fontSize: 14,
    color: "#8e8e93",
    marginTop: 5,
  },
  focusImage: {
    width: "100%",
    height: 420,
    resizeMode: "contain",
    backgroundColor: "#1c1c1e",
  },
  focusContent: {
    padding: 20,
  },
  focusExerciseName: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#fff",
    marginBottom: 15,
  },
  focusMetaRow: {
    flexDirection: "row",
    marginBottom: 20,
  },
  focusBadge: {
    backgroundColor: "#3a3a3c",
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 10,
    marginRight: 10,
  },
  focusBadgeText: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#fff",
  },
  completeSetBtn: {
    backgroundColor: "#0F766E",
    flexDirection: "row",
    paddingVertical: 18,
    borderRadius: 30,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 30,
  },
  completeSetText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
  },

  // Rest Screen Styles
  restContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#1c1c1e",
    paddingHorizontal: 20,
  },
  restTitle: {
    fontSize: 32,
    fontWeight: "bold",
    color: "#fff",
    marginTop: 20,
  },
  restTimerText: {
    fontSize: 80,
    fontWeight: "bold",
    color: "#2DD4BF",
    marginVertical: 20,
  },
  restSubtitle: {
    fontSize: 18,
    color: "#8e8e93",
    marginBottom: 40,
  },
  skipBtn: {
    flexDirection: "row",
    backgroundColor: "#3a3a3c",
    paddingVertical: 15,
    paddingHorizontal: 30,
    borderRadius: 25,
    alignItems: "center",
  },
  skipBtnText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },

  // Finished Screen Styles
  finishedContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#1c1c1e",
    paddingHorizontal: 20,
  },
  finishedTitle: {
    fontSize: 32,
    fontWeight: "bold",
    color: "#fff",
    marginTop: 20,
    textAlign: "center",
  },
  finishedSubtitle: {
    fontSize: 16,
    color: "#8e8e93",
    marginTop: 10,
    marginBottom: 40,
    textAlign: "center",
  },
  completeWorkoutBtn: {
    backgroundColor: "#0F766E",
    paddingVertical: 18,
    paddingHorizontal: 40,
    borderRadius: 30,
    alignItems: "center",
    width: "100%",
  },
  previewPanel: {
    marginHorizontal: 16,
    marginTop: 12,
    padding: 14,
    backgroundColor: "#e8f5e9",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#c8e6c9",
  },
  previewTitle: {
    fontSize: 14,
    fontWeight: "800",
    color: "#2e7d32",
    marginBottom: 8,
  },
  previewLine: {
    fontSize: 12,
    color: "#444",
    marginBottom: 4,
    lineHeight: 18,
  },
  dayPicker: {
    marginTop: 10,
    flexGrow: 0,
  },
  dayChip: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 20,
    backgroundColor: "#fff",
    marginRight: 8,
    borderWidth: 1,
    borderColor: "#c8e6c9",
  },
  dayChipActive: {
    backgroundColor: "#0F766E",
    borderColor: "#0F766E",
  },
  dayChipText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#555",
  },
  dayChipTextActive: {
    color: "#fff",
  },
});
